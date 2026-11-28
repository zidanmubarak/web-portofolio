import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_SECTIONS, type CmsSectionListItem } from "@/lib/cms/types";
import { SECTION_SCHEMAS } from "@/lib/cms/section-schemas";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("section, updated_at");

  const rows = (data ?? []) as { section: CmsSectionListItem["section"]; updated_at: string | null }[];
  const bySection = new Map(rows.map((row) => [row.section, row.updated_at]));

  return (
    <div>
      <div className="border-b border-line pb-5">
        <p className="u-label text-accent">CMS / content</p>
        <h1 className="u-display mt-3 text-title text-ink">Site content</h1>
        <p className="mt-4 max-w-[70ch] text-small text-ink-muted">
          Every record below is editable in English and Indonesian. Sections
          that have never been saved fall back to the versioned content files;
          saving a section makes the CMS the source of truth for it.
        </p>
      </div>

      <div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-2">
        {CMS_SECTIONS.map((section) => {
          const schema = SECTION_SCHEMAS[section];
          const updatedAt = bySection.get(section);
          return (
            <Link
              key={section}
              href={`/admin/content/${section}`}
              className="group bg-surface p-5 transition-colors duration-micro hover:bg-surface-elevated"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="u-display text-heading text-ink group-hover:text-accent">
                  {schema.label}
                </h2>
                <span className="u-label text-ink-muted">
                  {updatedAt ? "CMS" : "fallback"}
                </span>
              </div>
              <p className="mt-3 max-w-[52ch] text-small text-ink-muted">
                {schema.description}
              </p>
              <p className="u-label mt-4 text-ink-muted">
                {updatedAt
                  ? `Saved ${new Date(updatedAt).toLocaleString("en-GB")}`
                  : "Never saved"}
                <span className="ml-3 text-ink">Edit ↗</span>
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
