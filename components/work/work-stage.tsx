"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  ScrollTrigger,
  prefersReducedMotion,
  useGSAP,
} from "@/lib/motion";
import type { Project } from "@/content";
import { useI18n } from "@/components/i18n/provider";
import { localizedHref } from "@/lib/i18n";
import { ProjectLink } from "./project-link";
import { getResultLine, getWorkImage } from "./work-data";

type WorkStageProps = {
  projects: readonly Project[];
};

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Selected Work - a sticky plate beside a numbered index.
 *
 * The index scrolls in normal document flow, so every project stays linkable,
 * focusable and readable. The plate follows the row at the centre of the
 * viewport and swaps the image with a clip-path wipe. Touch layouts get a
 * full stacked poster per project instead of a sticky plate.
 */
export function WorkStage({ projects }: WorkStageProps) {
  const { locale, copy } = useI18n();
  const root = React.useRef<HTMLDivElement>(null);
  const stageMedia = React.useRef<HTMLDivElement>(null);
  const progress = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const total = projects.length;
  const active = projects[activeIndex] ?? projects[0];

  React.useEffect(() => {
    const node = root.current;
    if (!node) return;
    const rows = Array.from(
      node.querySelectorAll<HTMLElement>("[data-stage-row]")
    );
    if (rows.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const value = Number((entry.target as HTMLElement).dataset.stageRow);
          if (Number.isFinite(value)) setActiveIndex(value);
        }
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 }
    );

    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, [projects.length]);

  useGSAP(
    () => {
      const node = root.current;
      const bar = progress.current;
      const section = node?.closest("[data-section]") as HTMLElement | null;
      if (!node || !bar || !section) return;

      if (prefersReducedMotion()) {
        bar.style.transform = "scaleX(1)";
        return;
      }

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${self.progress})`;
        },
      });

      return () => trigger.kill();
    },
    { scope: root }
  );

  if (!active) return null;

  const activeImage = getWorkImage(active);
  const activeHref = localizedHref(locale, `/work/${active.slug}`);

  return (
    <div ref={root} className="work-stage mt-8 md:mt-10">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-grid">
        {/* The index is the document; the plate is the sticky aside. */}
        <div className="lg:col-span-5">
          <div className="border-t border-line">
            {projects.map((project, index) => {
              const image = getWorkImage(project);
              const isActive = index === activeIndex;
              const href = localizedHref(locale, `/work/${project.slug}`);

              return (
                <article
                  key={project.slug}
                  data-stage-row={index}
                  className="relative border-b border-line"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 top-0 h-full w-px origin-top bg-accent transition-transform duration-500 ease-expo",
                      isActive ? "scale-y-100" : "scale-y-0"
                    )}
                  />

                  <ProjectLink
                    href={href}
                    slug={project.slug}
                    image={image}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    className="group/row block py-6 pl-4 pr-2 md:py-8 lg:flex lg:min-h-[44svh] lg:flex-col lg:justify-center lg:py-10"
                    aria-current={isActive ? "true" : undefined}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={cn(
                          "u-label transition-colors duration-300",
                          isActive ? "text-accent" : "text-ink-muted"
                        )}
                      >
                        {pad(index + 1)}
                      </span>
                      <span className="u-label text-ink-muted">
                        {project.year}
                      </span>
                    </div>

                    <h3
                      className={cn(
                        "u-display mt-4 text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[0.94] tracking-[-0.03em] text-ink transition-transform duration-500 ease-expo",
                        isActive
                          ? "lg:translate-x-2"
                          : "lg:translate-x-0 group-hover/row:lg:translate-x-1"
                      )}
                    >
                      {project.title}
                    </h3>

                    <p className="mt-3 max-w-[44ch] text-small text-ink-muted">
                      {project.summary}
                    </p>

                    <p className="u-label mt-4 text-ink-muted">
                      {getResultLine(project)}
                    </p>

                    <span
                      className={cn(
                        "u-label mt-5 inline-flex text-ink transition-colors duration-300",
                        isActive
                          ? "text-accent"
                          : "group-hover/row:text-accent group-focus-visible/row:text-accent"
                      )}
                    >
                      {project.caseStudy
                        ? copy.work.caseStudyCta
                        : copy.work.viewProject}
                      <span aria-hidden="true" className="ml-2">
                        ↗
                      </span>
                    </span>

                    {/* Mobile/tablet gets its own image: no sticky plate. */}
                    {image ? (
                      <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden border border-line bg-surface-elevated lg:hidden">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          sizes="(min-width: 768px) 80vw, 100vw"
                          className={cn(
                            "h-full w-full",
                            project.slug === "jawi-ocr"
                              ? "bg-paper object-contain"
                              : "object-cover"
                          )}
                        />
                        {image.generated ? (
                          <span className="u-label absolute bottom-0 left-0 bg-surface px-2 py-1 text-ink-muted">
                            {copy.work.generatedVisual}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </ProjectLink>
                </article>
              );
            })}
          </div>
        </div>

        {/* Desktop plate: sticky, generous, one project at a time. */}
        <aside className="hidden lg:col-span-7 lg:block">
          <div className="lg:sticky lg:top-[calc(var(--topbar-h)+32px)]">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <p className="u-label text-ink-muted">
                {copy.work.stageLabel}
                <span aria-hidden="true"> · </span>
                <span className="text-accent">{pad(activeIndex + 1)}</span>
              </p>
              <p className="u-label text-ink-muted">
                {pad(activeIndex + 1)}
                <span aria-hidden="true"> {copy.work.counterSeparator.trim()} </span>
                {pad(total)}
              </p>
            </div>

            <div key={active.slug} className="stage-swap mt-4">
              <div className="flex items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="u-label text-ink-muted">
                    {active.categoryLabel} · {active.year}
                  </p>
                  <h3 className="u-display mt-2 text-[clamp(2.4rem,4.4vw,4.6rem)] leading-[0.9] tracking-[-0.04em] text-ink">
                    {active.title}
                  </h3>
                </div>
                <span
                  aria-hidden="true"
                  className="u-display shrink-0 text-[clamp(4rem,7vw,7rem)] leading-[0.7] tracking-[-0.08em] text-[#6f6b62]"
                >
                  {pad(activeIndex + 1)}
                </span>
              </div>

              <ProjectLink
                href={activeHref}
                slug={active.slug}
                image={activeImage}
                mediaRef={stageMedia}
                className="group/plate mt-4 block"
              >
                <div
                  ref={stageMedia}
                  data-case-source
                  className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-surface-elevated"
                >
                  {projects.map((project, index) => {
                    const image = getWorkImage(project);
                    const isActive = index === activeIndex;
                    if (!image) return null;
                    return (
                      <div
                        key={project.slug}
                        aria-hidden={!isActive}
                        className="absolute inset-0 transition-[clip-path,opacity,transform] duration-[760ms] ease-expo motion-reduce:transition-none"
                        style={{
                          clipPath: isActive
                            ? "inset(0% 0% 0% 0%)"
                            : "inset(0% 0% 100% 0%)",
                          opacity: isActive ? 1 : 0,
                          transform: isActive ? "scale(1)" : "scale(1.04)",
                        }}
                      >
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 56vw"
                          priority={index === 0}
                          className={cn(
                            "h-full w-full transition-transform duration-700 ease-expo group-hover/plate:scale-[1.02]",
                            project.slug === "jawi-ocr"
                              ? "bg-paper object-contain"
                              : "object-cover"
                          )}
                        />
                      </div>
                    );
                  })}

                  <span className="u-label pointer-events-none absolute bottom-0 right-0 bg-surface px-2 py-1 text-ink-muted">
                    Fig. {pad(activeIndex + 1)}
                  </span>
                  {activeImage?.generated ? (
                    <span className="u-label pointer-events-none absolute bottom-0 left-0 bg-surface px-2 py-1 text-ink-muted">
                      {copy.work.generatedVisual}
                    </span>
                  ) : null}
                </div>
              </ProjectLink>

              <div className="mt-3 flex items-start justify-between gap-6">
                <p className="max-w-[40ch] text-small text-ink-muted">
                  {active.summary}
                </p>
                <span className="u-label shrink-0 text-right text-ink">
                  {active.resultLine}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-4 border-t border-line pt-3">
              <p className="u-label shrink-0 text-ink-muted">
                {copy.work.stageHint}
              </p>
              <div
                aria-hidden="true"
                className="h-px flex-1 overflow-hidden bg-line"
              >
                <div
                  ref={progress}
                  className="h-px w-full origin-left bg-accent"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
