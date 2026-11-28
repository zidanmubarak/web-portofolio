import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";

export const dynamic = "force-dynamic";

const QUICK_LINKS = [
  { section: "profile", label: "Profile", hint: "Name, bio, location, numbers" },
  { section: "services", label: "Services", hint: "What you do" },
  { section: "experience", label: "Experience", hint: "Roles and labs" },
  { section: "certifications", label: "Credentials", hint: "Awards and certificates" },
  { section: "stack", label: "Tools", hint: "The stack inventory" },
  { section: "links", label: "Links", hint: "Email, GitHub, LinkedIn" },
];

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const [projects, sections] = await Promise.all([
    supabase
      .from("projects")
      .select("id, slug, published, selected, featured, sort_order, content_en, image")
      .order("sort_order", { ascending: true }),
    supabase.from("site_content").select("section, updated_at"),
  ]);

  const projectRows = (projects.data ?? []) as Array<{
    id: string;
    slug: string;
    published: boolean;
    selected: boolean;
    featured: boolean;
    sort_order: number;
    content_en: { title?: string } | null;
    image: { path?: string } | null;
  }>;
  const sectionRows = (sections.data ?? []) as Array<{
    section: string;
    updated_at: string | null;
  }>;
  const published = projectRows.filter((row) => row.published).length;
  const selected = projectRows.filter((row) => row.selected).length;
  const editedSections = new Set(sectionRows.map((row) => row.section));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
            Studio
          </p>
          <h1 className="u-display mt-3 text-[clamp(2.5rem,5vw,4rem)] leading-none text-ink">
            Your content
          </h1>
          <p className="mt-4 max-w-[58ch] text-[14px] leading-relaxed text-ink-muted">
            Pick a section, edit it, save. The public pages revalidate
            themselves; there is no deploy step.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-[44px] items-center border border-accent bg-accent px-5 text-[12px] font-medium uppercase tracking-[0.08em] text-accent-ink hover:bg-accent-hover"
        >
          New project +
        </Link>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {[
          ["Projects", projectRows.length],
          ["Published", published],
          ["In Selected Work", selected],
          ["Sections edited", editedSections.size],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface p-5">
            <dt className="text-[12px] uppercase tracking-[0.08em] text-ink-muted">
              {label}
            </dt>
            <dd className="u-display mt-2 text-[2rem] leading-none text-ink">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 className="text-[15px] font-semibold text-ink">Edit content</h2>
          <Link
            href="/admin/content"
            className="text-[12px] text-ink-muted hover:text-accent"
          >
            See all sections ↗
          </Link>
        </div>
        <div className="mt-3 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.section}
              href={`/admin/content/${item.section}`}
              className="group bg-surface p-5 transition-colors duration-micro hover:bg-surface-elevated"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] font-semibold text-ink group-hover:text-accent">
                  {item.label}
                </span>
                <span className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  {editedSections.has(item.section) ? "DB" : "seed"}
                </span>
              </div>
              <p className="mt-2 text-[13px] text-ink-muted">{item.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 className="text-[15px] font-semibold text-ink">Projects</h2>
          <Link
            href="/admin/projects"
            className="text-[12px] text-ink-muted hover:text-accent"
          >
            Manage all ↗
          </Link>
        </div>

        <div className="mt-2">
          {projectRows.length === 0 ? (
            <p className="mt-4 text-[13px] text-ink-muted">
              No rows yet. Run `npm run seed:cms` or create a project.
            </p>
          ) : (
            projectRows.map((row) => (
              <Link
                key={row.id}
                href={`/admin/projects/${row.id}`}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4 transition-colors duration-micro hover:text-accent"
              >
                <div className="flex items-center gap-3">
                  <span className="u-display w-8 text-[1.25rem] leading-none text-ink-muted">
                    {String(row.sort_order + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <span className="block text-[15px] font-medium text-ink">
                      {row.content_en?.title || row.slug}
                    </span>
                    <span className="mt-1 block text-[12px] text-ink-muted">
                      /{row.slug}
                    </span>
                  </div>
                </div>
                <span className="text-[12px] uppercase tracking-[0.06em] text-ink-muted">
                  {row.published ? "Published" : "Draft"} ·{" "}
                  {row.selected ? "Selected" : "Index only"}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
