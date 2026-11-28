"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdmin } from "@/lib/cms/auth";
import { projectInputSchema } from "@/lib/cms/project-schema";
import type { CmsProjectRow } from "@/lib/cms/types";

type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

function failure(error: string): ActionResult {
  return { ok: false, error };
}

export async function saveProjectAction(input: unknown): Promise<ActionResult> {
  const { supabase, admin, error: contextError } = await getAdmin();
  if (contextError === "config") {
    return failure("Supabase is not configured for this deployment.");
  }
  if (contextError === "auth") {
    return failure("Supabase Auth could not be reached. Try again.");
  }
  if (!admin || !supabase) {
    return failure("Your session is not allowed to write content.");
  }

  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return failure(
      parsed.error.issues[0]?.message ?? "The project payload is invalid."
    );
  }

  const { id, ...data } = parsed.data;
  const payload = {
    ...data,
    period: data.period?.trim() || null,
    case_study: data.case_study?.trim() || null,
    links: Object.fromEntries(
      Object.entries(data.links).filter(([, value]) => Boolean(value))
    ),
  };

  const query = id
    ? supabase.from("projects").update(payload).eq("id", id).select("id").single()
    : supabase.from("projects").insert(payload).select("id").single();

  const { data: row, error } = await query;

  if (error) {
    return failure(
      error.code === "23505"
        ? "That slug is already used by another project."
        : error.message
    );
  }

  updateTag("site-content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${row?.id ?? id ?? "new"}`);

  return { ok: true, id: row?.id };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  const { supabase, admin, error: contextError } = await getAdmin();
  if (contextError === "config") {
    return failure("Supabase is not configured for this deployment.");
  }
  if (contextError === "auth") {
    return failure("Supabase Auth could not be reached. Try again.");
  }
  if (!admin || !supabase) {
    return failure("Your session is not allowed to write content.");
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return failure(error.message);

  updateTag("site-content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/projects");
  return { ok: true };
}

function flagField(value: string): "published" | "selected" | "featured" | null {
  return value === "published" || value === "selected" || value === "featured"
    ? value
    : null;
}

export async function setProjectFlagAction(formData: FormData) {
  const { supabase, admin, error: contextError } = await getAdmin();
  if (contextError || !admin || !supabase) return;

  const id = String(formData.get("id") ?? "");
  const field = flagField(String(formData.get("field") ?? ""));
  const value = String(formData.get("value") ?? "") === "1";
  if (!id || !field) return;

  await supabase.from("projects").update({ [field]: value }).eq("id", id);
  updateTag("site-content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
}

export async function moveProjectAction(formData: FormData) {
  const { supabase, admin, error: contextError } = await getAdmin();
  if (contextError || !admin || !supabase) return;

  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!id || (direction !== "up" && direction !== "down")) return;

  const { data: rows } = await supabase
    .from("projects")
    .select("id, sort_order")
    .order("sort_order", { ascending: true });

  const list = (rows ?? []) as Pick<CmsProjectRow, "id" | "sort_order">[];
  const index = list.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= list.length) return;

  const current = list[index];
  const neighbour = list[swapWith];
  if (!current || !neighbour) return;

  await Promise.all([
    supabase
      .from("projects")
      .update({ sort_order: neighbour.sort_order })
      .eq("id", current.id),
    supabase
      .from("projects")
      .update({ sort_order: current.sort_order })
      .eq("id", neighbour.id),
  ]);

  updateTag("site-content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/projects");
}
