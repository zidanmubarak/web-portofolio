import type { Metadata } from "next";
import { requireAdmin } from "@/lib/cms/auth";
import { emptyProjectInput } from "@/lib/cms/project-schema";
import { getProjectFormOptions } from "@/lib/cms/project-form-options";
import { ProjectEditor } from "../project-editor";

export const metadata: Metadata = { title: "New project" };
export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("projects")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const initial = emptyProjectInput();
  initial.sort_order = ((data?.sort_order as number | undefined) ?? -1) + 1;
  const options = await getProjectFormOptions(supabase);

  return <ProjectEditor initial={initial} options={options} />;
}
