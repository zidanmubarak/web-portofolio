import type { LocaleCode } from "@/content/types";
import { content as contentEn } from "@/content/locales/en";
import { content as contentId } from "@/content/locales/id";
import type { CmsSection } from "./types";

/** Current static content, used to prefill an editor and as the fallback. */
export function defaultSectionData(
  section: CmsSection,
  locale: LocaleCode
): unknown {
  const content = locale === "id" ? contentId : contentEn;
  switch (section) {
    case "profile":
      return clone(content.profile);
    case "links":
      return clone(content.links);
    case "services":
      return clone(content.services);
    case "experience":
      return clone(content.experience);
    case "education":
      return clone(content.education);
    case "certifications":
      return clone(content.certifications);
    case "stack":
      return clone({ items: content.stack, categories: content.stackCategories });
    case "case_studies":
      return clone(content.caseStudies);
    case "sources":
      return clone({
        sources: content.sources,
        sourceList: content.sourceList,
      });
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
