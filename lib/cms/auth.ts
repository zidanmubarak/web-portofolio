import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminContext = Awaited<ReturnType<typeof getAdmin>>;

/**
 * One auth + membership lookup per request. RLS on `admin_users` lets the
 * signed-in user read only their own row, so this also proves membership.
 */
export const getAdmin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims?.sub) {
    return { supabase, user: null, admin: false as const };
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
  };
});

export async function requireAdmin() {
  const context = await getAdmin();
  if (!context.user) redirect("/admin/login");
  if (!context.admin) redirect("/admin/login?error=not-admin");
  return context;
}
