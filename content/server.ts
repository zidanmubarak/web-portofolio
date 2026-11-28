import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { isLocale } from "@/lib/i18n";
import type { LocaleCode, Profile, SiteContent } from "./types";
import { content as contentEn } from "./locales/en";
import { content as contentId } from "./locales/id";
import { getCmsBundle } from "@/lib/cms/remote";

export function contentFor(locale: LocaleCode): SiteContent {
  return locale === "id" ? contentId : contentEn;
}

/** Locale from the `[lang]` root segment, available to every server component. */
export async function getLocale(): Promise<LocaleCode> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/**
 * Merge the Supabase CMS over the versioned static content.
 *
 * The static files stay in the repo as (a) the initial seed, (b) the fallback
 * when Supabase is unreachable, and (c) the source of UI copy and case studies.
 * Content records from the CMS replace whole sections, so the editor is the
 * source of truth once a section has been saved.
 */
export async function getSiteContentFor(
  locale: LocaleCode
): Promise<SiteContent> {
  const base = contentFor(locale);
  const bundle = await getCmsBundle();
  if (!bundle) return base;

  const remote = bundle.content[locale] ?? {};

  try {
    const projects =
      bundle.projects[locale] !== null
        ? bundle.projects[locale]!
        : base.projects;

    return {
      ...base,
      profile: remote.profile
        ? mergeProfile(base.profile, remote.profile)
        : base.profile,
      links: remote.links ?? base.links,
      services: remote.services ?? base.services,
      experience: remote.experience ?? base.experience,
      education: remote.education ?? base.education,
      certifications: remote.certifications ?? base.certifications,
      stack: remote.stack?.items ?? base.stack,
      stackCategories: remote.stack?.categories ?? base.stackCategories,
      projects,
    };
  } catch {
    // A malformed CMS row must never take the public site down.
    return base;
  }
}

export async function getSiteContent(): Promise<SiteContent> {
  return getSiteContentFor(await getLocale());
}

function mergeProfile(base: Profile, remote: Profile): Profile {
  return {
    ...base,
    ...remote,
    headline:
      Array.isArray(remote.headline) && remote.headline.length > 0
        ? remote.headline
        : base.headline,
    about:
      Array.isArray(remote.about) && remote.about.length > 0
        ? remote.about
        : base.about,
    location: {
      ...base.location,
      ...(remote.location ?? {}),
      coordinates: {
        ...base.location.coordinates,
        ...(remote.location?.coordinates ?? {}),
      },
    },
    availability: {
      ...base.availability,
      ...(remote.availability ?? {}),
    },
    languages:
      Array.isArray(remote.languages) && remote.languages.length > 0
        ? remote.languages
        : base.languages,
    metrics:
      Array.isArray(remote.metrics) && remote.metrics.length > 0
        ? remote.metrics
        : base.metrics,
    sources:
      Array.isArray(remote.sources) && remote.sources.length > 0
        ? remote.sources
        : base.sources,
  };
}
