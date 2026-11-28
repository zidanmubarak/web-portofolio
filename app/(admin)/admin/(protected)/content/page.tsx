import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import {
  CMS_SECTIONS,
  type CmsSectionListItem,
} from "@/lib/cms/types";
import { SECTION_SCHEMAS } from "@/lib/cms/section-schemas";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("section, updated_at");

  const rows = (data ?? []) as Array<{
    section: CmsSectionListItem["section"];
    updated_at: string | null;
  }>;
  const bySection = new Map(rows.map((row) => [row.section, row.updated_at]));

  return (
    <div>
      <div className="border-b border-line pb-6">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
          Studio / content
        </p>
        <h1 className="u-display mt-3 text-[clamp(2.5rem,5vw,4rem)] leading-none text-ink">
          Site content
        </h1>
        <p className="mt-4 max-w-[66ch] text-[14px] leading-relaxed text-ink-muted">
          Choose a section. Basic sections have visual forms; case studies and
          the source registry stay in Advanced JSON. Every save updates the
          public site without a deploy.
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
                <h2 className="text-[18px] font-semibold text-ink group-hover:text-accent">
                  {schema.label}
                </h2>
                <span className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  {"advancedOnly" in schema && schema.advancedOnly
                    ? "Advanced JSON"
                    : "Visual form"}
                </span>
              </div>
              <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-ink-muted">
                {schema.description}
              </p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                {updatedAt
                  ? `Last saved ${new Date(updatedAt).toLocaleString("en-GB")}`
                  : "Not saved yet"}
                <span className="ml-3 text-ink">Open ↗</span>
              </p>
            </Link>
          );
        })}
      </div>

      <details className="mt-8 border border-line bg-surface p-5">
        <summary className="cursor-pointer text-[14px] font-medium text-ink">
          What are “ID” and “Source ids”?
        </summary>
        <div className="mt-3 max-w-[72ch] space-y-3 text-[13px] leading-relaxed text-ink-muted">
          <p>
            <strong className="text-ink">ID</strong> is an internal, stable key.
            Relations such as Services → Proof and Tools → Evidence point at an
            ID. It is not shown on the public site. New items get one
            automatically, so you normally never need to touch it.
          </p>
          <p>
            <strong className="text-ink">Source ids</strong> point at the
            Sources registry: the CV, GitHub repository, Hugging Face card or
            credential that proves a fact. This is audit data for you, not
            public copy. It is hidden under Advanced JSON and is never rendered
            on the site.
          </p>
        </div>
      </details>
    </div>
  );
}
