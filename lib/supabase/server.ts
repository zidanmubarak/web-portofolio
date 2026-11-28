import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/**
 * Request-scoped server client. Reads the Supabase auth cookie so Studio
 * server actions run as the signed-in admin and RLS applies to every write.
 */
export async function createClient() {
  const { url, key } = supabaseEnv();
  if (!url || !key) {
    throw new Error("Supabase is not configured for this deployment.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component. The proxy refreshes the session.
        }
      },
    },
  });
}
