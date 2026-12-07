import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

let client: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  const { url, key } = getSupabasePublicConfig();
  if (!client) client = createBrowserClient(url, key);
  return client;
}
