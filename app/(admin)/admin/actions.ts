"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/cms/auth";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(formData: FormData) {
  const { configured } = supabaseEnv();
  if (!configured) {
    redirect("/admin/login?error=config");
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/admin/login?error=missing");
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/admin/login?error=config");
  }

  let error: { message: string } | null = null;
  try {
    const result = await supabase.auth.signInWithPassword({ email, password });
    error = result.error;
  } catch {
    redirect("/admin/login?error=auth");
  }

  if (error) {
    redirect("/admin/login?error=invalid");
  }

  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logoutAction() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // A missing Preview environment still needs to clear the local redirect.
  }
  redirect("/admin/login");
}

export async function changePasswordAction(formData: FormData) {
  const context = await getAdmin();
  if (context.error) redirect(`/admin/login?error=${context.error}`);
  if (!context.user || !context.supabase) redirect("/admin/login");

  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (password.length < 12) {
    redirect("/admin/account?error=short");
  }
  if (password !== confirmation) {
    redirect("/admin/account?error=mismatch");
  }

  const { error } = await context.supabase.auth.updateUser({ password });
  if (error) {
    redirect("/admin/account?error=update");
  }
  redirect("/admin/account?ok=1");
}
