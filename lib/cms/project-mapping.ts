import type { CmsProjectCopy, CmsProjectRow } from "./types";
import type { ProjectInput } from "./project-schema";
import { emptyProjectInput } from "./project-schema";

function copyDefaults(copy: CmsProjectCopy | null) {
  return {
    title: copy?.title ?? "",
    categoryLabel: copy?.categoryLabel ?? "",
    role: copy?.role ?? "",
    team: copy?.team ?? "",
    summary: copy?.summary ?? "",
    resultLine: copy?.resultLine ?? "",
    description: copy?.description ?? "",
    highlights: copy?.highlights ?? [],
    imageAlt: copy?.imageAlt ?? "",
    ...(copy?.figure ? { figure: copy.figure } : {}),
  };
}

export function rowToProjectInput(row: CmsProjectRow): ProjectInput {
  const fallback = emptyProjectInput();
  return {
    ...fallback,
    id: row.id,
    slug: row.slug,
    sort_order: row.sort_order,
    published: row.published,
    selected: row.selected,
    featured: row.featured,
    year: row.year,
    period: row.period ?? "",
    category: row.category,
    stack: row.stack ?? [],
    links: row.links ?? {},
    image: {
      path: row.image?.path,
      width: row.image?.width,
      height: row.image?.height,
      status: row.image?.status ?? "missing",
      aspect: row.image?.aspect ?? "16/10",
      note: row.image?.note,
    },
    content_en: copyDefaults(row.content_en),
    content_id: copyDefaults(row.content_id),
    case_study: row.case_study ?? "",
    sources: row.sources ?? [],
    verification: {
      verified: row.verification?.verified ?? true,
      sources: [...(row.verification?.sources ?? [])],
      ...(row.verification?.note ? { note: row.verification.note } : {}),
    },
  };
}
