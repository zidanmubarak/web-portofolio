import Link from "next/link";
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
  image: { path?: string } | null;
};

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("projects")
    .select("id, slug, sort_order, published, selected, featured, content_en, image")
    .order("sort_order", { ascending: true });

  const rows = (data ?? []) as Row[];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-5">
        <div>
          <p className="u-label text-accent">CMS / projects</p>
          <h1 className="u-display mt-3 text-title text-ink">Selected work</h1>
        </div>
        <Link
          href="/admin/projects/new"
          className="u-label inline-flex min-h-[44px] items-center border border-accent bg-accent px-4 py-2 text-accent-ink transition-colors duration-micro hover:bg-accent-hover"
        >
          New project +
        </Link>
      </div>

      {error ? (
        <p className="mt-6 border-l-2 border-accent pl-3 text-small text-ink">
          {error.message}
        </p>
      ) : null}

      <p className="mt-6 max-w-[70ch] text-small text-ink-muted">
        Order controls both the homepage stage and the /work index. `Selected`
        controls whether a project appears in Selected Work; `Published`
        controls whether it is visible publicly at all.
      </p>

      <div className="mt-8 overflow-x-auto border border-line">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              {["Order", "Project", "State", "Flags", "Edit"].map((label) => (
                <th key={label} className="u-label px-3 py-3 text-ink-muted">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-b-0">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <span className="u-label w-8 text-ink-muted">
                      {row.sort_order}
                    </span>
                    <form action={moveProjectAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button
                        type="submit"
                        className="u-label min-h-[28px] border border-line px-2 text-ink-muted hover:text-ink"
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
                        className="u-label min-h-[28px] border border-line px-2 text-ink-muted hover:text-ink"
                        aria-label={`Move ${row.slug} down`}
                      >
                        ↓
                      </button>
                    </form>
                  </div>
                </td>

                <td className="px-3 py-3">
                  <Link
                    href={`/admin/projects/${row.id}`}
                    className="text-small text-ink hover:text-accent"
                  >
                    {row.content_en?.title || row.slug}
                  </Link>
                  <p className="u-label mt-1 text-ink-muted">/{row.slug}</p>
                </td>

                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <FlagButton
                      id={row.id}
                      field="published"
                      value={row.published}
                      onLabel="Published"
                      offLabel="Draft"
                    />
                  </div>
                </td>

                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <FlagButton
                      id={row.id}
                      field="selected"
                      value={row.selected}
                      onLabel="Selected"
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
                </td>

                <td className="px-3 py-3">
                  <Link
                    href={`/admin/projects/${row.id}`}
                    className="link-wipe u-label text-ink-muted hover:text-accent"
                  >
                    Edit ↗
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-small text-ink-muted">
          No projects yet. Create one here, or run{" "}
          <code className="text-ink">npm run seed:cms</code> to import the six
          static projects.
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
            ? "u-label min-h-[28px] border border-accent px-2 text-accent hover:bg-accent hover:text-accent-ink"
            : "u-label min-h-[28px] border border-line px-2 text-ink-muted hover:border-line-strong hover:text-ink"
        }
      >
        {value ? onLabel : offLabel}
      </button>
    </form>
  );
}
