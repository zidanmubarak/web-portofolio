"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdmin } from "@/lib/cms/auth";
import { isCmsSection, type CmsSection } from "@/lib/cms/types";

type SaveSectionInput = {
  section: string;
  dataEn: unknown;
  dataId: unknown;
};

type SaveResult = { ok: true } | { ok: false; error: string };

const MAX_BYTES = 500_000;

export async function saveSectionAction(
  input: SaveSectionInput
): Promise<SaveResult> {
  if (!isCmsSection(input.section)) {
    return { ok: false, error: "Unknown content section." };
  }

  if (!shapeMatches(input.section, input.dataEn) || !shapeMatches(input.section, input.dataId)) {
    return { ok: false, error: "The section payload has the wrong shape." };
  }

  const serialised = JSON.stringify({ en: input.dataEn, id: input.dataId });
  if (serialised.length > MAX_BYTES) {
    return { ok: false, error: "This section is too large to save." };
  }

  const { supabase, admin, user, error: contextError } = await getAdmin();
  if (contextError === "config") {
    return { ok: false, error: "Supabase is not configured for this deployment." };
  }
  if (contextError === "auth") {
    return { ok: false, error: "Supabase Auth could not be reached. Try again." };
  }
  if (!admin || !user || !supabase) {
    return { ok: false, error: "Your session is not allowed to write content." };
  }

  const { error } = await supabase.from("site_content").upsert(
    {
      section: input.section,
      data_en: input.dataEn,
      data_id: input.dataId,
      updated_by: user.id,
    },
    { onConflict: "section" }
  );

  if (error) return { ok: false, error: error.message };

  updateTag("site-content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  revalidatePath(`/admin/content/${input.section}`);

  return { ok: true };
}

function shapeMatches(section: CmsSection, value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (section === "profile" || section === "stack" || section === "sources") {
    return typeof value === "object" && !Array.isArray(value);
  }
  return Array.isArray(value);
}
