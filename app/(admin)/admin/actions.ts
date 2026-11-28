"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/admin/login?error=missing");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect("/admin/login?error=invalid");
  }

  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function changePasswordAction(formData: FormData) {
  const context = await getAdmin();
  if (!context.user) redirect("/admin/login");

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
