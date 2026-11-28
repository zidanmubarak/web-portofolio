import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_SECTIONS } from "@/lib/cms/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const [projects, sections] = await Promise.all([
    supabase
      .from("projects")
      .select("id, slug, published, selected, featured, sort_order")
      .order("sort_order", { ascending: true }),
    supabase.from("site_content").select("section, updated_at"),
  ]);

  const projectRows = projects.data ?? [];
  const sectionRows = sections.data ?? [];
  const published = projectRows.filter((row) => row.published).length;
  const selected = projectRows.filter((row) => row.selected).length;
  const editedSections = new Set(sectionRows.map((row) => row.section));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-5">
        <div>
          <p className="u-label text-accent">CMS / overview</p>
          <h1 className="u-display mt-3 text-title text-ink">Content desk</h1>
        </div>
        <p className="u-label max-w-[36ch] text-ink-muted">
          Changes go live after the public cache is revalidated. No deploy
          needed.
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {[
          ["Projects", projectRows.length],
          ["Published", published],
          ["In Selected Work", selected],
          ["Sections edited", editedSections.size],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface p-5">
            <dt className="u-label text-ink-muted">{label}</dt>
            <dd className="u-display mt-2 text-heading text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <h2 className="u-label text-ink">Projects</h2>
            <Link
              href="/admin/projects"
              className="link-wipe u-label text-ink-muted hover:text-accent"
            >
              Manage all
            </Link>
          </div>

          <div className="mt-2">
            {projectRows.length === 0 ? (
              <p className="mt-4 text-small text-ink-muted">
                No rows yet. Run the seed script to import the six projects that
                currently live in `content/`.
              </p>
            ) : (
              projectRows.map((row) => (
                <Link
                  key={row.id}
                  href={`/admin/projects/${row.id}`}
                  className="flex items-center justify-between gap-4 border-b border-line py-3 transition-colors duration-micro hover:text-accent"
                >
                  <span className="u-label text-ink">{row.slug}</span>
                  <span className="u-label text-ink-muted">
                    {row.published ? "published" : "draft"} ·{" "}
                    {row.selected ? "selected" : "index only"}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <h2 className="u-label text-ink">Site content</h2>
            <Link
              href="/admin/content"
              className="link-wipe u-label text-ink-muted hover:text-accent"
            >
              Edit
            </Link>
          </div>
          <ul className="mt-2">
            {CMS_SECTIONS.map((section) => (
              <li
                key={section}
                className="flex items-center justify-between gap-4 border-b border-line py-3"
              >
                <Link
                  href={`/admin/content/${section}`}
                  className="u-label text-ink transition-colors duration-micro hover:text-accent"
                >
                  {section}
                </Link>
                <span className="u-label text-ink-muted">
                  {editedSections.has(section) ? "CMS" : "static fallback"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
