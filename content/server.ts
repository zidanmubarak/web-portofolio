import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { isLocale } from "@/lib/i18n";
import type { LocaleCode, SiteContent } from "./types";
import { copy as copyEn } from "./copy.en";
import { copy as copyId } from "./copy.id";
import { getCmsBundle } from "@/lib/cms/remote";

/** Interface labels are design/UI copy, not portfolio records. */
export function copyFor(locale: LocaleCode) {
  return locale === "id" ? copyId : copyEn;
}

/** Locale from the `[lang]` root segment, available to every server component. */
export async function getLocale(): Promise<LocaleCode> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/**
 * Supabase is the only runtime source for portfolio records. The files in
 * `content/` are the seed and the type contract; they are never merged into a
 * public page. A missing section is a deployment error, not a silent fallback.
 */
export async function getSiteContentFor(
  locale: LocaleCode
): Promise<SiteContent> {
  const bundle = await getCmsBundle();

  if (!bundle) {
    throw new Error(
      "Supabase CMS is unavailable. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  const remote = bundle.content[locale];
  if (
    !remote?.profile ||
    !remote.links ||
    !remote.services ||
    !remote.experience ||
    !remote.education ||
    !remote.certifications ||
    !remote.stack ||
    !remote.caseStudies ||
    !remote.sources
  ) {
    throw new Error(
      `Supabase CMS is missing one or more sections for "${locale}". Run the seed script or save the section in Studio.`
    );
  }

  const projects = bundle.projects[locale] ?? [];
  const sourceList =
    remote.sources.sourceList.length > 0
      ? remote.sources.sourceList
      : Object.values(remote.sources.sources);

  return {
    locale,
    copy: copyFor(locale),
    profile: remote.profile,
    links: remote.links,
    services: remote.services,
    projects,
    experience: remote.experience,
    education: remote.education,
    certifications: remote.certifications,
    stack: remote.stack.items,
    stackCategories: remote.stack.categories,
    caseStudies: remote.caseStudies,
    sources: remote.sources.sources,
    sourceList,
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  return getSiteContentFor(await getLocale());
}
