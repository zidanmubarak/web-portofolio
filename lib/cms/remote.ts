import { unstable_cache } from "next/cache";
import type { LocaleCode, SiteContent } from "@/content/types";
import { createPublicClient } from "@/lib/supabase/public";
import {
  isCmsSection,
  mapProjectRows,
  sectionData,
  type CmsBundle,
  type CmsProjectRow,
  type CmsSection,
  type CmsSectionRow,
  type RemoteSiteSections,
} from "./types";

const CACHE_TAG = "site-content";

function emptySections(): RemoteSiteSections {
  return {};
}

/**
 * One cached round-trip for every public page. The data is anonymous, so it
 * can live in Next's data cache; Studio mutations invalidate `site-content`.
 */
const loadCmsBundle = unstable_cache(
  async (): Promise<CmsBundle | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const [sectionsResult, projectsResult] = await Promise.all([
      supabase
        .from("site_content")
        .select("section, data_en, data_id, updated_at"),
      supabase.from("projects").select("*").order("sort_order", {
        ascending: true,
      }),
    ]);

    if (sectionsResult.error && projectsResult.error) {
      return null;
    }

    const content: Record<LocaleCode, RemoteSiteSections> = {
      en: emptySections(),
      id: emptySections(),
    };

    for (const row of (sectionsResult.data ?? []) as CmsSectionRow[]) {
      if (!isCmsSection(row.section)) continue;
      for (const locale of ["en", "id"] as const) {
        const data = sectionData<unknown>(row[`data_${locale}`]);
        if (data === undefined) continue;
        assignSection(content[locale], row.section, data);
      }
    }

    const rows = (projectsResult.data ?? []) as CmsProjectRow[];
    const hasProjects = rows.length > 0;

    return {
      content,
      projects: {
        en: hasProjects ? mapProjectRows(rows, "en") : null,
        id: hasProjects ? mapProjectRows(rows, "id") : null,
      },
    };
  },
  ["portfolio-cms-bundle-v1"],
  { tags: [CACHE_TAG], revalidate: 3600 }
);

export async function getCmsBundle(): Promise<CmsBundle | null> {
  try {
    return await loadCmsBundle();
  } catch {
    // A missing env var, paused project or network blip must never take the
    // public site down; the static content is the fallback.
    return null;
  }
}

function assignSection(
  target: RemoteSiteSections,
  section: CmsSection,
  data: unknown
) {
  switch (section) {
    case "profile":
      if (isRecord(data)) target.profile = data as unknown as SiteContent["profile"];
      break;
    case "links":
      if (Array.isArray(data)) target.links = data as unknown as SiteContent["links"];
      break;
    case "services":
      if (Array.isArray(data)) {
        target.services = data as unknown as SiteContent["services"];
      }
      break;
    case "experience":
      if (Array.isArray(data)) {
        target.experience = data as unknown as SiteContent["experience"];
      }
      break;
    case "education":
      if (Array.isArray(data)) {
        target.education = data as unknown as SiteContent["education"];
      }
      break;
    case "certifications":
      if (Array.isArray(data)) {
        target.certifications = data as unknown as SiteContent["certifications"];
      }
      break;
    case "stack":
      if (
        isRecord(data) &&
        Array.isArray(data.items) &&
        Array.isArray(data.categories)
      ) {
        target.stack = data as unknown as NonNullable<RemoteSiteSections["stack"]>;
      }
      break;
    case "case_studies":
      if (Array.isArray(data)) {
        target.caseStudies = data as unknown as NonNullable<
          RemoteSiteSections["caseStudies"]
        >;
      }
      break;
    case "sources":
      if (
        isRecord(data) &&
        isRecord(data.sources) &&
        Array.isArray(data.sourceList)
      ) {
        target.sources = data as unknown as NonNullable<
          RemoteSiteSections["sources"]
        >;
      }
      break;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
