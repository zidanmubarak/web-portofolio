import Link from "next/link";
import { Section } from "@/components/ui/section";
import { WorkStage } from "@/components/work/work-stage";
import { selectedProjects } from "@/content";
import { getSiteContent } from "@/content/server";
import { localizedHref } from "@/lib/i18n";

/**
 * 03 - Selected Work. The stage keeps one project plate in view while the
 * numbered index scrolls past it; mobile gets a stacked poster per project.
 */
export async function Work() {
  const { locale, copy, projects } = await getSiteContent();
  const selected = selectedProjects(projects);

  return (
    <Section
      id="work"
      index="03"
      label={copy.work.label}
      meta={
        <span className="flex flex-wrap items-baseline justify-end gap-x-5 gap-y-1">
          <span className="text-ink-muted">
            {selected.length} {copy.work.projectsLabel}
          </span>
          <Link
            href={localizedHref(locale, "/work")}
            className="link-wipe text-ink hover:text-accent"
          >
            {copy.work.viewAll}
            <span aria-hidden="true">↗</span>
          </Link>
        </span>
      }
      className="overflow-clip"
      bodyClassName="mt-8 md:mt-12"
      labelledBy="work-heading"
    >
      <h2
        id="work-heading"
        className="u-display max-w-[15ch] text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.88] tracking-[-0.04em] text-ink"
      >
        {copy.work.heading.map((line, index) => (
          <span key={line} className={index === 1 ? "block text-ink-muted" : "block"}>
            {line}
          </span>
        ))}
      </h2>

      <p className="mt-5 max-w-[52ch] text-lead text-ink-muted">
        {copy.work.intro}
      </p>

      <WorkStage projects={selected} />
    </Section>
  );
}
