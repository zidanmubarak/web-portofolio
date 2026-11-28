import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

type BrowserClient = ReturnType<typeof createBrowserClient>;

let browserClient: BrowserClient | null = null;

/** Singleton browser client used by the Studio forms and image uploader. */
export function createClient(): BrowserClient {
  const { url, key } = supabaseEnv();
  if (!url || !key) {
    throw new Error("Supabase is not configured for this deployment.");
  }
  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }
  return browserClient;
}
