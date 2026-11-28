import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

type PublicClient = ReturnType<typeof createSupabaseClient>;

let publicClient: PublicClient | null = null;

/**
 * Anonymous, cookie-free client for cached public reads. It never touches the
 * request scope, so `unstable_cache` can keep the result across visitors.
 */
export function createPublicClient(): PublicClient | null {
  const { url, key, configured } = supabaseEnv();
  if (!configured) return null;
  if (!publicClient) {
    publicClient = createSupabaseClient(url!, key!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return publicClient;
}
