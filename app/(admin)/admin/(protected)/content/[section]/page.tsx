import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/cms/auth";
import { defaultSectionData } from "@/lib/cms/section-data";
import { SECTION_SCHEMAS } from "@/lib/cms/section-schemas";
import { isCmsSection } from "@/lib/cms/types";
import { SectionEditor } from "../section-editor";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ section: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { section } = await params;
  if (!isCmsSection(section)) return { title: "Content" };
  return { title: SECTION_SCHEMAS[section].label };
}

export default async function AdminSectionPage({ params }: PageProps) {
  const { section } = await params;
  if (!isCmsSection(section)) notFound();

  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("data_en, data_id, updated_at")
    .eq("section", section)
    .maybeSingle();

  const schema = SECTION_SCHEMAS[section];
  const dataEn = data?.data_en ?? defaultSectionData(section, "en");
  const dataId = data?.data_id ?? defaultSectionData(section, "id");

  return (
    <div>
      <div className="mb-6 border-b border-line pb-5">
        <Link
          href="/admin/content"
          className="link-wipe u-label text-ink-muted hover:text-accent"
        >
          ← All content
        </Link>
        <h1 className="u-display mt-4 text-title text-ink">{schema.label}</h1>
      </div>

      <SectionEditor
        section={section}
        schema={schema}
        initialEn={dataEn}
        initialId={dataId}
        updatedAt={data?.updated_at ?? null}
      />
    </div>
  );
}
