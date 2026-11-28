"use client";

import * as React from "react";
import { Section } from "@/components/ui/section";
import { TextLink } from "@/components/ui/text-link";
import { useI18n } from "@/components/i18n/provider";
import { scrubWords, useGSAP } from "@/lib/motion";

/**
 * About - 01 (design-direction.md §4.3).
 *
 * Motion-map #3: the statement's word opacity is scrubbed by scroll, so the
 * reading pace follows the page instead of a one-shot fade. Prose stays still.
 * The right rail is driven by profile data, not duplicate copy strings.
 */
export function About() {
  const { copy, profile, sources, locale } = useI18n();
  const root = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const statement = root.current?.querySelector("[data-about-statement]");
      if (!statement) return;
      return scrubWords(statement, {
        start: "top 82%",
        end: "bottom 58%",
      });
    },
    { scope: root }
  );

  return (
    <Section
      id="about"
      index="01"
      label={copy.about.label}
      meta={copy.about.meta}
      labelledBy="about-heading"
    >
      <div ref={root} className="u-grid gap-y-12">
        <div className="col-span-4 lg:col-span-9">
          <h2
            id="about-heading"
            data-about-statement
            className="max-w-[22ch] text-[clamp(2.5rem,5.1vw,5.75rem)] font-medium leading-[0.96] tracking-[-0.03em]"
          >
            {copy.about.statement}
          </h2>

          <p className="mt-8 max-w-[62ch] text-lead text-ink md:mt-12">
            {profile.oneLiner}
          </p>

          <div className="mt-8 max-w-[62ch] gap-6 text-[1.0625rem] leading-[1.6] md:mt-10 md:text-[1.125rem]">
            {profile.about.map((paragraph, index) => (
              <p
                key={`${paragraph.slice(0, 32)}-${index}`}
                className={index > 0 ? "mt-6 text-ink-muted" : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="col-span-4 lg:col-span-3 lg:col-start-10 lg:pt-2">
          <dl className="border-t border-line">
            <Fact term={copy.about.basedLabel}>
              {profile.location.city}, {profile.location.countryCode}
            </Fact>
            <Fact term={copy.about.roleLabel}>{profile.role}</Fact>
            <Fact term={copy.about.availabilityLabel}>
              {profile.availability.label}
            </Fact>
            <Fact term={copy.about.languagesLabel}>
              {profile.languages
                .map((language) => `${language.language} · ${language.level}`)
                .join(" / ")}
            </Fact>
          </dl>

          <div className="mt-8 border-t border-line pt-4">
            <p className="u-label text-ink-muted">{copy.about.numbersLabel}</p>
            <ul className="mt-3 space-y-3">
              {profile.metrics.map((metric) => (
                <li
                  key={metric.id}
                  className="flex items-baseline justify-between gap-3 border-b border-line pb-3"
                >
                  <span className="text-heading text-ink">
                    {formatMetric(metric, locale)}
                  </span>
                  <span className="max-w-[18ch] text-right text-[12px] leading-snug text-ink-muted">
                    {metric.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {sources.cv.url ? (
            <p className="mt-6">
              <TextLink
                href={sources.cv.url}
                external
                externalLabel={copy.nav.externalLink}
                mark="↗"
                className="u-label text-ink-muted hover:text-ink"
              >
                {copy.about.cvLabel}
              </TextLink>
            </p>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

function Fact({
  term,
  children,
}: {
  term: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-3 lg:flex-col lg:items-start lg:gap-1 lg:py-4">
      <dt className="u-label text-ink-muted">{term}</dt>
      <dd className="text-small">{children}</dd>
    </div>
  );
}

function formatMetric(
  metric: {
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
  },
  locale: "en" | "id"
) {
  const formatted = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: metric.decimals ?? 0,
    maximumFractionDigits: metric.decimals ?? 0,
  }).format(metric.value);

  return `${metric.prefix ?? ""}${formatted}${metric.suffix ?? ""}`;
}
