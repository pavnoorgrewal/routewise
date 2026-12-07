import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const { url, key } = getSupabasePublicConfig();
  const destination = new URL("/", request.url);
  const code = new URL(request.url).searchParams.get("code");
  if (!code) {
    destination.searchParams.set("auth_error", "Sign-in could not be completed.");
    return NextResponse.redirect(destination);
  }

  let response = NextResponse.redirect(destination);
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.searchParams.set("auth_error", "Sign-in could not be completed.");
    return NextResponse.redirect(destination);
  }
  return response;
}
