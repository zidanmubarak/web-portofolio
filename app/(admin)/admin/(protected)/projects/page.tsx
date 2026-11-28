import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/cms/auth";
import type { CmsProjectCopy } from "@/lib/cms/types";
import { moveProjectAction, setProjectFlagAction } from "./actions";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  slug: string;
  sort_order: number;
  published: boolean;
  selected: boolean;
  featured: boolean;
  content_en: CmsProjectCopy | null;
  image: { path?: string; width?: number; height?: number } | null;
};

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, slug, sort_order, published, selected, featured, content_en, image"
    )
    .order("sort_order", { ascending: true });

  const rows = (data ?? []) as Row[];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
            Studio / projects
          </p>
          <h1 className="u-display mt-3 text-[clamp(2.5rem,5vw,4rem)] leading-none text-ink">
            Selected Work
          </h1>
          <p className="mt-4 max-w-[62ch] text-[14px] leading-relaxed text-ink-muted">
            The order here is the order on the homepage and on /work. A project
            must be published to be visible; selected puts it in Selected Work.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-[44px] items-center border border-accent bg-accent px-5 text-[12px] font-medium uppercase tracking-[0.08em] text-accent-ink hover:bg-accent-hover"
        >
          New project +
        </Link>
      </div>

      {error ? (
        <p className="mt-6 border-l-2 border-accent pl-3 text-[14px] text-ink">
          {error.message}
        </p>
      ) : null}

      <div className="mt-8 space-y-3">
        {rows.map((row) => {
          const image = row.image?.path;
          return (
            <article
              key={row.id}
              className="grid gap-4 border border-line bg-surface p-4 md:grid-cols-[120px_minmax(0,1fr)_auto] md:items-center"
            >
              <Link
                href={`/admin/projects/${row.id}`}
                className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-surface-elevated md:w-[120px]"
              >
                {image ? (
                  <Image
                    src={image}
                    alt=""
                    width={row.image?.width ?? 1200}
                    height={row.image?.height ?? 750}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-[11px] text-ink-muted">
                    No cover
                  </span>
                )}
              </Link>

              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <Link
                    href={`/admin/projects/${row.id}`}
                    className="text-[17px] font-semibold text-ink hover:text-accent"
                  >
                    {row.content_en?.title || row.slug}
                  </Link>
                  <span className="text-[12px] text-ink-muted">
                    /{row.slug}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 max-w-[70ch] text-[13px] text-ink-muted">
                  {row.content_en?.summary || "No summary yet."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <FlagButton
                    id={row.id}
                    field="published"
                    value={row.published}
                    onLabel="Published"
                    offLabel="Draft"
                  />
                  <FlagButton
                    id={row.id}
                    field="selected"
                    value={row.selected}
                    onLabel="In Selected Work"
                    offLabel="Not selected"
                  />
                  <FlagButton
                    id={row.id}
                    field="featured"
                    value={row.featured}
                    onLabel="Featured"
                    offLabel="Standard"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
                <div className="flex gap-1">
                  <form action={moveProjectAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      className="min-h-[32px] border border-line px-2 text-[12px] text-ink-muted hover:text-ink"
                      aria-label={`Move ${row.slug} up`}
                    >
                      ↑
                    </button>
                  </form>
                  <form action={moveProjectAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      className="min-h-[32px] border border-line px-2 text-[12px] text-ink-muted hover:text-ink"
                      aria-label={`Move ${row.slug} down`}
                    >
                      ↓
                    </button>
                  </form>
                </div>
                <div className="flex gap-3">
                  <Link
                    href={`/work/${row.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[12px] text-ink-muted hover:text-ink"
                  >
                    Preview ↗
                  </Link>
                  <Link
                    href={`/admin/projects/${row.id}`}
                    className="text-[12px] font-medium text-ink hover:text-accent"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-[13px] text-ink-muted">
          No projects yet. Create one, or run `npm run seed:cms`.
        </p>
      ) : null}
    </div>
  );
}

function FlagButton({
  id,
  field,
  value,
  onLabel,
  offLabel,
}: {
  id: string;
  field: "published" | "selected" | "featured";
  value: boolean;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <form action={setProjectFlagAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={value ? "0" : "1"} />
      <button
        type="submit"
        className={
          value
            ? "min-h-[30px] border border-accent px-2.5 text-[11px] uppercase tracking-[0.06em] text-accent hover:bg-accent hover:text-accent-ink"
            : "min-h-[30px] border border-line px-2.5 text-[11px] uppercase tracking-[0.06em] text-ink-muted hover:border-line-strong hover:text-ink"
        }
      >
        {value ? onLabel : offLabel}
      </button>
    </form>
  );
}
