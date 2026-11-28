import type { SupabaseClient } from "@supabase/supabase-js";
import type { TagOption } from "@/components/admin/tag-input";

export type ProjectFormOptions = {
  stackOptions: TagOption[];
  caseStudyOptions: TagOption[];
};

/** Relationship options fetched once per project editor page. */
export async function getProjectFormOptions(
  supabase: SupabaseClient
): Promise<ProjectFormOptions> {
  const [{ data: stackRow }, { data: caseRow }] = await Promise.all([
    supabase
      .from("site_content")
      .select("data_en")
      .eq("section", "stack")
      .maybeSingle(),
    supabase
      .from("site_content")
      .select("data_en")
      .eq("section", "case_studies")
      .maybeSingle(),
  ]);

  const stackData = stackRow?.data_en as
    | { items?: Array<{ name?: string }> }
    | undefined;
  const caseStudies = caseRow?.data_en as
    | Array<{ slug?: string; title?: string }>
    | undefined;

  return {
    stackOptions: (stackData?.items ?? [])
      .map((item) => item.name?.trim())
      .filter((name): name is string => Boolean(name))
      .map((name) => ({ value: name, label: name })),
    caseStudyOptions: (caseStudies ?? [])
      .map((study) => ({
        value: study.slug?.trim() ?? "",
        label: study.title?.trim() || study.slug || "",
      }))
      .filter((option) => option.value),
  };
}
