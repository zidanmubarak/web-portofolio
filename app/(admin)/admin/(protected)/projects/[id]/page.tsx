import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/cms/auth";
import { rowToProjectInput } from "@/lib/cms/project-mapping";
import { getProjectFormOptions } from "@/lib/cms/project-form-options";
import type { CmsProjectRow } from "@/lib/cms/types";
import { ProjectEditor } from "../project-editor";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("projects")
    .select("content_en")
    .eq("id", id)
    .maybeSingle();
  const title = (data?.content_en as { title?: string } | null)?.title;
  return { title: title ? `Edit ${title}` : "Edit project" };
}

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const options = await getProjectFormOptions(supabase);

  return (
    <ProjectEditor
      initial={rowToProjectInput(data as CmsProjectRow)}
      options={options}
    />
  );
}
