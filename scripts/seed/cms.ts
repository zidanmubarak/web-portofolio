/**
 * One-off import of the versioned content into Supabase.
 *
 * Usage:
 *   npm run seed:cms            # inserts missing rows, never overwrites
 *   SEED_FORCE=1 npm run seed:cms  # overwrites rows with the code version
 *
 * The script signs in with the Studio admin account, so RLS is exercised the
 * same way the browser does. Credentials stay in `.env.local`; they are not
 * needed by Vercel.
 */
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { content as en } from "../../content/locales/en";
import { content as id } from "../../content/locales/id";
import type { Project, ProjectImageStatus } from "../../content/types";

/** Minimal .env.local reader so the script has no extra dependency. */
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;
    const name = trimmed.slice(0, separator).trim();
    const value = trimmed
      .slice(separator + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!process.env[name]) process.env[name] = value;
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
const force = process.env.SEED_FORCE === "1";

if (!url || !key) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
}
if (!email || !password) {
  throw new Error(
    "Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.local before seeding."
  );
}

const seedEmail: string = email;
const seedPassword: string = password;

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const LEGACY_IMAGES: Record<
  string,
  { path: string; width: number; height: number }
> = {
  siwah: { path: "/projects/siwah/terminal-preview.svg", width: 1200, height: 700 },
  "jawi-ocr": {
    path: "/projects/jawi-ocr/results-chart.webp",
    width: 2400,
    height: 1500,
  },
  "pacu-pintar": {
    path: "/projects/pacu-pintar/card.webp",
    width: 2000,
    height: 1250,
  },
  "memory-vault": {
    path: "/projects/memory-vault/card.webp",
    width: 2000,
    height: 1250,
  },
  nusantarago: {
    path: "/projects/nusantarago/card.webp",
    width: 2000,
    height: 1250,
  },
  "guest-book": {
    path: "/projects/guest-book/card.webp",
    width: 2000,
    height: 1250,
  },
  "climate-agriculture": {
    path: "/projects/climate-agriculture/card.webp",
    width: 2000,
    height: 1250,
  },
};

function projectCopy(project: Project) {
  return {
    title: project.title,
    categoryLabel: project.categoryLabel,
    role: project.role,
    team: project.team ?? "",
    summary: project.summary,
    resultLine: project.resultLine,
    description: project.description ?? "",
    highlights: [...project.highlights],
    imageAlt: project.image.alt,
    ...(project.figure ? { figure: project.figure } : {}),
  };
}

function projectRow(project: Project, position: number) {
  const image = LEGACY_IMAGES[project.slug];
  const localized = id.projects.find((entry) => entry.slug === project.slug);

  return {
    slug: project.slug,
    sort_order: position,
    published: true,
    selected: project.selected,
    featured: project.featured,
    year: project.year,
    period: project.period ?? null,
    category: project.category,
    stack: [...project.stack],
    links: project.links,
    image: {
      path: project.image.path ?? image?.path,
      width: project.image.width ?? image?.width,
      height: project.image.height ?? image?.height,
      status: project.image.status as ProjectImageStatus,
      aspect: project.image.aspect,
      note: project.image.note,
    },
    content_en: projectCopy(project),
    content_id: projectCopy(localized ?? project),
    case_study: project.caseStudy ?? null,
    sources: [...project.sources],
    verification: project.verification,
  };
}

async function main() {
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: seedEmail,
    password: seedPassword,
  });
  if (authError) throw new Error(`Sign-in failed: ${authError.message}`);

  const sections = [
    { section: "profile", data_en: en.profile, data_id: id.profile },
    { section: "links", data_en: en.links, data_id: id.links },
    { section: "services", data_en: en.services, data_id: id.services },
    { section: "experience", data_en: en.experience, data_id: id.experience },
    { section: "education", data_en: en.education, data_id: id.education },
    {
      section: "certifications",
      data_en: en.certifications,
      data_id: id.certifications,
    },
    {
      section: "stack",
      data_en: { items: en.stack, categories: en.stackCategories },
      data_id: { items: id.stack, categories: id.stackCategories },
    },
    {
      section: "case_studies",
      data_en: en.caseStudies,
      data_id: id.caseStudies,
    },
    {
      section: "sources",
      data_en: { sources: en.sources, sourceList: en.sourceList },
      data_id: { sources: id.sources, sourceList: id.sourceList },
    },
  ];

  const sectionQuery = force
    ? supabase.from("site_content").upsert(sections, { onConflict: "section" })
    : supabase
        .from("site_content")
        .upsert(sections, { onConflict: "section", ignoreDuplicates: true });
  const { error: sectionError } = await sectionQuery;
  if (sectionError) throw sectionError;

  const rows = en.projects.map((project, position) => projectRow(project, position));
  const projectQuery = force
    ? supabase.from("projects").upsert(rows, { onConflict: "slug" })
    : supabase
        .from("projects")
        .upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
  const { error: projectError } = await projectQuery;
  if (projectError) throw projectError;

  const selected = en.projects.filter((project) => project.selected).length;
  console.log(
    `Seeded ${sections.length} sections and ${rows.length} projects (${selected} selected)${
      force ? " with overwrite" : ""
    }.`
  );
  console.log("Sign out is implicit; this client never persisted the session.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
