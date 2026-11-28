"use client";

import * as React from "react";
import { useI18n } from "@/components/i18n/provider";
import {
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
  useSmoothScroll,
} from "@/lib/motion";

/**
 * Footer - the closing plate (design-direction.md §4.9, revised).
 *
 * The footer is a typographic signature now: the full name at poster scale,
 * no duplicate social links, no location and no drawn signature. Links and
 * contact details already appear earlier on the page.
 */
export function Footer() {
  const { copy, profile } = useI18n();
  const root = React.useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const [first, ...rest] = profile.name.split(" ");

  useGSAP(
    () => {
      if (!root.current || prefersReducedMotion()) return;
      const name = root.current.querySelector<HTMLElement>(
        "[data-footer-name]"
      );
      if (!name) return;

      const tween = gsap.fromTo(
        name,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.9,
          ease: EASE.expo,
          scrollTrigger: { trigger: name, start: "top 96%", once: true },
        }
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: root }
  );

  return (
    <footer
      ref={root}
      id="footer"
      aria-labelledby="footer-heading"
      className="relative overflow-hidden border-t border-line bg-surface-sunken pb-8 pt-16 md:pt-24"
    >
      <div className="u-container">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
          <p className="u-label text-ink-muted">{copy.footer.colophon}</p>
          <p className="u-label text-ink-muted">{profile.role}</p>
        </div>

        <h2
          id="footer-heading"
          data-footer-name
          className="u-display mt-8 text-[clamp(3rem,13.2vw,12rem)] leading-[0.82] tracking-[-0.06em] text-ink md:mt-12"
        >
          <span className="block">{first}</span>
          <span className="block text-ink-muted">
            {rest.join(" ")}
            <span className="text-accent">.</span>
          </span>
        </h2>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-5 md:mt-16 md:flex-row md:items-center md:justify-between">
          <p className="u-label text-ink-muted">
            © 2026 {profile.name}
          </p>
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              scrollTo("#top");
            }}
            className="link-wipe u-label text-ink"
          >
            {copy.footer.backToTop} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
