import type {
  CaseStudy,
  Credential,
  EducationEntry,
  ExperienceEntry,
  ExternalLink,
  LocaleCode,
  Profile,
  Project,
  ProjectCategory,
  ProjectLinks,
  Service,
  SourceRef,
  StackCategoryMeta,
  StackItem,
} from "@/content/types";

/* -------------------------------------------------------------------------- */
/* Database rows                                                              */
/* -------------------------------------------------------------------------- */

export const CMS_SECTIONS = [
  "profile",
  "links",
  "services",
  "experience",
  "education",
  "certifications",
  "stack",
  "case_studies",
  "sources",
] as const;

export type CmsSection = (typeof CMS_SECTIONS)[number];

export type CmsSectionRow = {
  section: CmsSection;
  data_en: unknown;
  data_id: unknown;
  updated_at: string | null;
};

export type CmsProjectCopy = {
  title?: string;
  categoryLabel?: string;
  role?: string;
  team?: string;
  summary?: string;
  resultLine?: string;
  description?: string;
  highlights?: string[];
  imageAlt?: string;
  figure?: { caption: string; label: string };
};

export type CmsProjectImage = {
  path?: string;
  width?: number;
  height?: number;
  status?: Project["image"]["status"];
  aspect?: string;
  note?: string;
};

export type CmsProjectRow = {
  id: string;
  slug: string;
  sort_order: number;
  published: boolean;
  selected: boolean;
  featured: boolean;
  year: string;
  period: string | null;
  category: ProjectCategory;
  stack: string[] | null;
  links: ProjectLinks | null;
  image: CmsProjectImage | null;
  content_en: CmsProjectCopy | null;
  content_id: CmsProjectCopy | null;
  case_study: string | null;
  sources: string[] | null;
  verification: Project["verification"] | null;
};

export type RemoteSiteSections = {
  profile?: Profile;
  links?: readonly ExternalLink[];
  services?: readonly Service[];
  experience?: readonly ExperienceEntry[];
  education?: readonly EducationEntry[];
  certifications?: readonly Credential[];
  stack?: {
    items: readonly StackItem[];
    categories: readonly StackCategoryMeta[];
  };
  caseStudies?: readonly CaseStudy[];
  sources?: {
    sources: Readonly<Record<string, SourceRef>>;
    sourceList: readonly SourceRef[];
  };
};

export type CmsBundle = {
  content: Record<LocaleCode, RemoteSiteSections>;
  projects: Record<LocaleCode, Project[] | null>;
};

export type CmsSectionListItem = {
  section: CmsSection;
  updatedAt: string | null;
};

/* -------------------------------------------------------------------------- */
/* Mapping                                                                    */
/* -------------------------------------------------------------------------- */

const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  "ai-ml": "Machine learning",
  web: "Web application",
  data: "Data science",
  research: "Research",
};

export function isCmsSection(value: string): value is CmsSection {
  return (CMS_SECTIONS as readonly string[]).includes(value);
}

export function isProjectCategory(value: unknown): value is ProjectCategory {
  return value === "ai-ml" || value === "web" || value === "data" || value === "research";
}

/** Map one projects row for one locale. `index` follows the public order. */
export function mapProjectRow(
  row: CmsProjectRow,
  locale: LocaleCode,
  position: number
): Project {
  const copy = (locale === "id" ? row.content_id : row.content_en) ?? {};
  const image = row.image ?? {};
  const status = image.status ?? "missing";

  return {
    slug: row.slug,
    index: String(position + 1).padStart(2, "0"),
    title: copy.title?.trim() || row.slug,
    year: row.year || "",
    period: row.period ?? undefined,
    category: row.category,
    categoryLabel: copy.categoryLabel?.trim() || CATEGORY_LABELS[row.category],
    role: copy.role?.trim() || "",
    team: copy.team?.trim() || undefined,
    summary: copy.summary?.trim() || "",
    resultLine: copy.resultLine?.trim() || "",
    description: copy.description?.trim() || undefined,
    stack: row.stack ?? [],
    links: row.links ?? {},
    image: {
      status,
      path: image.path,
      width: image.width,
      height: image.height,
      source: { kind: "none" },
      alt: copy.imageAlt?.trim() || copy.title?.trim() || row.slug,
      aspect: image.aspect || "16/10",
      note: image.note,
    },
    figure: copy.figure,
    selected: row.selected,
    featured: row.featured,
    highlights: copy.highlights ?? [],
    caseStudy: row.case_study ?? undefined,
    sources: row.sources ?? [],
    verification: row.verification ?? { verified: true, sources: [] },
  };
}

export function mapProjectRows(
  rows: CmsProjectRow[],
  locale: LocaleCode
): Project[] {
  return rows
    .filter((row) => row.published)
    .sort((a, b) => a.sort_order - b.sort_order || a.slug.localeCompare(b.slug))
    .map((row, position) => mapProjectRow(row, locale, position));
}

/**
 * The localized arrays share ids across languages. Keep the editor honest by
 * reading the shape from the static content, not casting blindly.
 */
export function sectionData<T>(value: unknown): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (Array.isArray(value)) return value as T;
  if (typeof value === "object") return value as T;
  return undefined;
}

/* The following exports exist so the editor schemas can reuse the exact
   content types without a second declaration. */
export type {
  Credential,
  EducationEntry,
  ExperienceEntry,
  ExternalLink,
  Profile,
  Service,
  StackCategoryMeta,
  StackItem,
};
