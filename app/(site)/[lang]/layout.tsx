import "../../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { display, mono } from "@/lib/fonts";
import { SmoothScrollProvider } from "@/lib/motion/smooth-scroll";
import { Shell } from "@/components/shell/shell";
import { Loader } from "@/components/loader/loader";
import { LoaderGate } from "@/components/loader/loader-gate";
import { I18nProvider } from "@/components/i18n/provider";
import { getSiteContentFor } from "@/content/server";
import { defaultLocale, isLocale, locales } from "@/lib/i18n";

/**
 * Shared fonts are declared in `lib/fonts.ts` so the Studio root layout and the
 * public site use the same variables without loading them twice.
 */

/** Canonical origin; env wins so previews never claim the production URL. */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zidanmubarak.vercel.app"
).replace(/\/+$/, "");

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: Omit<LayoutProps, "children">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { copy, profile } = await getSiteContentFor(lang);
  const home = lang === defaultLocale ? "/" : `/${lang}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: copy.meta.title,
      template: copy.meta.titleTemplate,
    },
    description: copy.meta.description,
    keywords: [...copy.meta.keywords],
    authors: [{ name: profile.name, url: siteUrl }],
    creator: profile.name,
    publisher: profile.name,
    applicationName: copy.meta.title,
    category: "technology",
    alternates: {
      canonical: home,
      languages: {
        en: "/",
        id: "/id",
        "x-default": "/",
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url: home,
      siteName: profile.name,
      locale: lang === "id" ? "id_ID" : "en_US",
      alternateLocale: lang === "id" ? ["en_US"] : ["id_ID"],
      title: copy.meta.title,
      description: copy.meta.description,
    },
    twitter: {
      card: "summary_large_image",
      title: copy.meta.title,
      description: copy.meta.description,
    },
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0a",
  colorScheme: "dark",
};

export default async function RootLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const content = await getSiteContentFor(lang);
  const { profile, links, copy, education, sources } = content;

  const sameAs = links
    .filter((link) => link.id !== "email" && link.href.startsWith("http"))
    .map((link) => link.href);

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.preferredName,
    url: siteUrl,
    image: `${siteUrl}/images/portrait/portrait-poster.webp`,
    jobTitle: profile.role,
    email: `mailto:${profile.email}`,
    description: copy.meta.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressRegion: profile.location.region,
      addressCountry: profile.location.countryCode,
    },
    knowsAbout:
      lang === "id"
        ? [
            "Machine learning",
            "Computer vision",
            "Vision-language model",
            "Optical character recognition",
            "Next.js",
            "TypeScript",
          ]
        : [
            "Machine learning",
            "Computer vision",
            "Vision-language models",
            "Optical character recognition",
            "Next.js",
            "TypeScript",
          ],
    sameAs,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: education[0]?.institution ?? "UIN Ar-Raniry",
    },
  };

  return (
    <html
      lang={lang}
      data-loader="pending"
      className={`${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body id="top">
        <I18nProvider
          value={{
            locale: lang,
            copy,
            profile,
            links,
            sources,
          }}
        >
          <LoaderGate />
          <script
            type="application/ld+json"
            // Static, content-derived JSON-LD; no user input reaches this string.
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
          />
          <Loader drawDuration={1.45} minDuration={1.35} maxDuration={4} />
          <SmoothScrollProvider>
            <Shell>{children}</Shell>
          </SmoothScrollProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
