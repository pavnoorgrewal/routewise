// The publishable key is intended for browser use. Environment variables can
// override this project when running a separate Routewise deployment.
const defaultUrl = "https://swtgcrtidmtbrtrdikmv.supabase.co";
const defaultPublishableKey = "sb_publishable_tK0VXfCWZlHKeoW35dfjWg_hCHEahCT";

export function getSupabasePublicConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || defaultUrl,
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || defaultPublishableKey,
  };
}
