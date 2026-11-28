import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/cms/auth";
import { defaultSectionData } from "@/lib/cms/section-data";
import { SECTION_SCHEMAS } from "@/lib/cms/section-schemas";
import { isCmsSection } from "@/lib/cms/types";
import type { TagOption } from "@/components/admin/tag-input";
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
  const [{ data }, { data: allSections }, { data: projectRows }] =
    await Promise.all([
      supabase
        .from("site_content")
        .select("data_en, data_id, updated_at")
        .eq("section", section)
        .maybeSingle(),
      supabase.from("site_content").select("section, data_en"),
      supabase.from("projects").select("slug, content_en").order("sort_order"),
    ]);

  const schema = SECTION_SCHEMAS[section];
  const dataEn = data?.data_en ?? defaultSectionData(section, "en");
  const dataId = data?.data_id ?? defaultSectionData(section, "id");
  const suggestions = buildSuggestions(allSections ?? [], projectRows ?? []);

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
        suggestions={suggestions}
      />
    </div>
  );
}

type Row = { section: string; data_en: unknown };
type ProjectRow = { slug: string; content_en: { title?: string } | null };

/**
 * Relationship fields (proof, evidence, tags) are suggestions, not a closed
 * enum: the owner can still type a new value, but the common case is one click.
 */
function buildSuggestions(
  sections: Row[],
  projects: ProjectRow[]
): Record<string, TagOption[]> {
  const bySection = new Map(sections.map((row) => [row.section, row.data_en]));
  const experience = asArray(bySection.get("experience"));
  const certifications = asArray(bySection.get("certifications"));
  const stack = asRecord(bySection.get("stack"));
  const stackItems = asArray(stack?.items);

  const projectOptions = projects.map((project) => ({
    value: project.slug,
    label: project.content_en?.title || project.slug,
  }));

  const experienceOptions = experience
    .map((entry) => asRecord(entry))
    .filter(Boolean)
    .map((entry) => ({
      value: String(entry?.id ?? ""),
      label: String(entry?.role ?? entry?.organisation ?? entry?.id ?? ""),
    }))
    .filter((option) => option.value);

  const tagMap = new Map<string, string>();
  for (const entry of experience) {
    const record = asRecord(entry);
    for (const tag of asArray(record?.tags)) {
      if (typeof tag === "string" && tag) tagMap.set(tag, tag);
    }
  }
  for (const entry of certifications) {
    const record = asRecord(entry);
    for (const skill of asArray(record?.skills)) {
      if (typeof skill === "string" && skill) tagMap.set(skill, skill);
    }
  }
  for (const item of stackItems) {
    const record = asRecord(item);
    if (typeof record?.name === "string" && record.name) {
      tagMap.set(record.name, record.name);
    }
  }

  const tags = Array.from(tagMap, ([value, label]) => ({ value, label }));

  return {
    proof: [...projectOptions, ...experienceOptions],
    evidence: [...projectOptions, ...experienceOptions],
    tags,
    skills: tags,
  };
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
