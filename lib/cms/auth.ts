import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

export type AdminContext = {
  supabase: ServerClient | null;
  user: { id: string; email: string } | null;
  admin: boolean;
  /** Distinguishes a deployment that cannot reach Auth from a signed-out user. */
  error: "config" | "auth" | null;
};

export type ReadyAdminContext = AdminContext & {
  supabase: ServerClient;
  user: { id: string; email: string };
  admin: true;
};

/**
 * One auth + membership lookup per request. RLS on `admin_users` lets the
 * signed-in user read only their own row, so this also proves membership.
 *
 * A missing Preview environment or an Auth network failure must not fall
 * through to Vercel's generic 500 page; the caller renders a setup message.
 */
export const getAdmin = cache(async (): Promise<AdminContext> => {
  const { configured } = supabaseEnv();

  if (!configured) {
    console.error(
      "[studio] Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to this Vercel environment."
    );
    return { supabase: null, user: null, admin: false, error: "config" };
  }

  let supabase: ServerClient;
  try {
    supabase = await createClient();
  } catch (error) {
    console.error("[studio] Could not create the Supabase server client.", error);
    return { supabase: null, user: null, admin: false, error: "config" };
  }

  let claims: { sub?: string; email?: string } | undefined;
  try {
    const { data } = await supabase.auth.getClaims();
    claims = data?.claims;
  } catch (error) {
    console.error("[studio] Supabase Auth request failed.", error);
    return { supabase, user: null, admin: false, error: "auth" };
  }

  if (!claims?.sub) {
    return { supabase, user: null, admin: false, error: null };
  }

  const { data: row } = await supabase
    .from("admin_users")
    .select("user_id, email")
    .eq("user_id", claims.sub)
    .maybeSingle();

  const email =
    (typeof claims.email === "string" && claims.email) ||
    (row?.email as string | undefined) ||
    "";

  return {
    supabase,
    user: { id: claims.sub, email },
    admin: Boolean(row),
    error: null,
  };
});

export async function requireAdmin(): Promise<ReadyAdminContext> {
  const context = await getAdmin();
  if (context.error) redirect(`/admin/login?error=${context.error}`);
  if (!context.user) redirect("/admin/login");
  if (!context.admin) redirect("/admin/login?error=not-admin");
  return context as ReadyAdminContext;
}
