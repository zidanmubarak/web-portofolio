# Zidan Mubarak · portfolio v2

Personal portfolio of **Zidan Mubarak** (AI/ML engineer, Banda Aceh). Rebuilt from
scratch as an editorial, dark-first site: a signature loader, a portrait rendered
as an RGB subpixel grid on paper, a sticky Selected Work plate, and seven project
pages. Next.js App Router, TypeScript, Tailwind 3, GSAP + Lenis, Supabase CMS.

- **Live:** https://zidanmubarak.vercel.app
- **Design language:** “RUBRIC” - `#0B0B0A` ground, `#E7E1D5` paper plate, one
  rubric-red accent (`#FF4A2E`), Archivo + Martian Mono.
- **Content languages:** English (primary, `/`) and Indonesian (`/id`). All editorial copy lives in `content/`, with the Indonesian mirror in `content/id/` and the language switch in the top bar and INDEX overlay.

## Quick start

```bash
npm ci
npm run dev            # http://localhost:3000
npm run build && npm start
npm run typecheck      # tsc --noEmit
npm run lint           # eslint . (flat config)
```

Node 20.9+ is required.

### Running more than one checkout at a time

Next.js locks its build directory, so each parallel checkout can pick its own:

```bash
# POSIX
NEXT_DIST_DIR=".next-a" npx next dev -p 3101
# PowerShell
$env:NEXT_DIST_DIR=".next-a"; npx next dev -p 3101
```

`NEXT_DIST_DIR` is read by `next.config.js`; without it the default `.next` is used.

## Structure

```
app/
  (site)/[lang]/        locale segment: `id` (rewritten to clean URLs) and `en`
  (site)/[lang]/layout.tsx  fonts, metadata, JSON-LD, loader gate, shell, i18n provider
  (site)/[lang]/page.tsx    Hero → About → Services → Work → Record → Tools → Contact → Footer
  (admin)/admin/        private Studio (noindex): login, overview, projects, content
  globals.css           RUBRIC tokens + utilities (Tailwind layer)
  (site)/[lang]/opengraph-image.tsx  share card per language (next/og)
  (site)/[lang]/twitter-image.tsx    re-export of the same card
  icon.svg, apple-icon.png
  sitemap.ts, robots.ts
  (site)/[lang]/work/   /work index and /work/[slug] project pages (7 slugs, dynamicParams)
  api/contact/route.ts  contact form endpoint (validation, rate limit, honeypot)
  (site)/[lang]/dev/    component benches; every route calls notFound() in production
proxy.ts                locale rewrite + Supabase session refresh for `/admin`
components/
  loader/               signature loader + pre-paint gate
  signature/            vector signature and draw timeline
  subpixel/             WebGL2 RGB-subpixel portrait with poster fallback
  shell/                top bar, INDEX overlay, scroll meter, route sweep
  sections/             one file per homepage section (+ subfolders)
  work/                 sticky index/stage, index page, case-study blocks, transition
  admin/                Studio form primitives and schema editor
  ui/                   Section, Button, TextLink, Odometer, Accordion, Field, Reveal
lib/
  cms/                  typed CMS mapping, section schemas, auth and server actions
  supabase/             browser, request-scoped and cookie-free clients
  motion/               GSAP registration, Lenis provider, reveal utilities, tokens
content/                typed static fallback and the initial CMS seed (English + Indonesian)
public/                 optimized WebP images, signature.svg, icons
assets/fonts/           static TTF instances used only to render the OG card
scripts/                offline pipelines (photo cutout, signature vectorization, QA)
scripts/seed/cms.ts     one-off Supabase seed from the versioned content
```

## Content and facts

`content/` is the versioned seed and the type contract: profile, links,
projects, experience, education, certifications, stack, case studies and the
source registry. Copy is typed by `content/types.ts`. Numbers on the page come
only from `profile.metrics` or a case study; anything unverified is recorded in
the vault instead of invented.

**Supabase is the only runtime source.** `content/server.ts` reads the nine
`site_content` sections and the `projects` table; it does not merge static data.
A missing section fails the build/request with a clear message, so the owner
fixes the row in Studio instead of silently serving stale copy. The files in
`content/` are used by `npm run seed:cms` and by the Studio forms as defaults.

## Studio (CMS)

- URL: `/admin` (never localised, `noindex`).
- Auth: Supabase Auth email/password; writes are authorised by the
  `public.admin_users` allowlist and Row Level Security.
- Projects: create/edit/delete, bilingual copy, cover upload to the public
  `media` bucket, publish/selected/featured flags and ordering.
- Content: visual forms for profile, links, services, experience, education,
  certifications and stack; Advanced JSON for the case-study blocks and the
  provenance registry. Relation fields such as Proof, Evidence, Tags and Skills
  are chip inputs fed by existing projects, roles and tags, so the common case
  is one click.
- The Profile visual form hides internal IDs and source IDs. Those fields remain
  in the DB under Advanced JSON; they are audit/relationship metadata, not public
  copy. New items receive an ID automatically.
- Every save calls `updateTag("site-content")` and revalidates the layout, so
  public pages refresh without a deploy.
- Account: change the generated password at `/admin/account`.

The first admin account was created during setup. Replace its password before
sharing the Studio URL.

### Seed

```bash
npm run seed:cms             # insert missing rows; never overwrites
SEED_FORCE=1 npm run seed:cms  # overwrite rows with the versioned content
```

`SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` live in `.env.local` only. The seed
signs in as the admin so the same RLS policies the browser uses are exercised.

## Motion

- GSAP + ScrollTrigger driven by one Lenis ticker (`lib/motion/smooth-scroll.tsx`).
- Only `transform`, `opacity` and `clip-path` are animated (plus `stroke-dashoffset`
  for the signature and a one-frame height snap in the accordion).
- Every section has its own scroll pattern; see the vault `motion-map.md`.
- `prefers-reduced-motion: reduce` skips the loader, Lenis, scrubbing and
  odometers; the Selected Work plate stays readable with transitions disabled.
  All content is rendered in its final state.
- Loader budget: signature 1.45 s, exit ~0.7 s; it proceeds after a short grace
  period if a heavy readiness task (shader compile) is slow. Repeat visits within
  a session skip it via `sessionStorage`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the SMTP values for the contact
form, plus the Supabase project URL and publishable key. Nothing else is
required; missing SMTP configuration makes the endpoint return a generic 503
instead of leaking setup details. Missing Supabase variables simply keep the
static content fallback.

| Variable | Purpose |
|---|---|
| `EMAIL_HOST` `EMAIL_PORT` `EMAIL_SECURE` `EMAIL_USER` `EMAIL_PASS` `EMAIL_RECEIVER` | contact form SMTP |
| `NEXT_PUBLIC_SITE_URL` | canonical origin for metadata, sitemap, robots, OG URLs |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key; safe for the browser because RLS protects writes |
| `SEED_ADMIN_EMAIL` `SEED_ADMIN_PASSWORD` | local-only seed credentials; never add to Vercel |

## Deploy (Vercel)

1. Import the repo, framework preset **Next.js** (no custom build command needed).
2. Set the environment variables above in the project settings. Add the two
   `NEXT_PUBLIC_SUPABASE_*` values **before the build**: the public pages read
   the CMS during prerendering, and there is no static fallback.
3. Run `npm run seed:cms` once against the production Supabase project (or seed
   via the Studio after deploying).
4. Builds are static-first: project pages use `generateStaticParams` plus
   `dynamicParams = true`, so a project created in Studio renders on demand.
5. Images are pre-optimized WebP or Supabase Storage URLs and served with
   `images.unoptimized: true`, so the deploy stays inside the Vercel free tier
   (no image transformation quota).
6. `NEXT_PUBLIC_SITE_URL` must point at the production domain; previews may set
   their own origin.
7. The Studio lives at `/admin`; `/robots.txt` disallows it and the page carries
   `noindex` metadata.

## Component benches (development only)

| Route | What it shows |
|---|---|
| `/dev/style` | tokens, type scale, grid, UI primitives, motion patterns |
| `/dev/subpixel` | portrait parameters and the intro scrubber |
| `/dev/signature` | stroke table, loader scrubber, source overlay |

All three call `notFound()` when `NODE_ENV === "production"`; verified to return
404 under `next start`.

## Offline pipelines

Each folder under `scripts/` owns its manifest and ignores its own
`venv`/`node_modules`:

- `scripts/photo/` - cutout and half-body crop (rembg) for the subpixel portrait.
- `scripts/signature/` - skeletonisation and Bézier fitting for the signature.
- `scripts/og/` - how the static TTF instances in `assets/fonts/` were generated.
- `scripts/ref/` - reference-site capture used during design research.

Source photographs and the original signature are **not** in `public/` or the
build; only derived, EXIF-free assets are published.
