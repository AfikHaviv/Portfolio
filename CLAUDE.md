@AGENTS.md

# Portfolio Site

A professional portfolio (projects, experience/education/skills, contact) built as a Next.js/TypeScript/React app, deployed on Vercel. Scaffolded via `create-next-app` — Next.js 16.2.10, React 19.2.4, Tailwind v4 (CSS-first config), TypeScript 5. Visual system is "Industry" — a wireframe/technical-drawing aesthetic (steel-blue accent, Barlow/Barlow Condensed fonts, hairline-bordered "blueprint" cards with corner registration marks) specified in full in [DESIGN.md](DESIGN.md); treat that file as the source of truth for visual details, this file for structure/mechanics. The contact form has a real backend (a single Vercel serverless API route, Resend-backed) — everything else is static.

## Information Architecture

Nav: **Home · Projects · Experience · Contact** — 4 static routes, client-side navigated, no dynamic segments. `Home`/`Projects`/`Experience` render as text links in `NavBar`; `Contact` is surfaced as a persistent "Get in touch" primary button rather than a plain nav link (see `lib/site-config.ts`'s `navLinks`, which only lists the first three).

| Route         | Contains                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| `/`           | Hero (name/title/tagline/CTAs). Featured Projects teaser and a Skills teaser strip are planned but not yet built — `app/page.tsx` currently renders only `Hero` |
| `/projects`   | Grid of all projects (`data/projects.ts`), stack tags, GitHub links, and a click-to-expand case-study panel  |
| `/experience` | Work/military/education timeline, a "Record" stats block, Skills & Tools (grouped), and a "Download Resume (PDF)" callout |
| `/contact`    | Email/social links (always-functional baseline) + a form that submits to a real backend                     |

There is no `/about` route (removed — see commit `eba99b0`). Skills live on `/experience`, not a dedicated about page or a 6th nav item — with `/about` gone, `/experience` is the natural single "here's my background" destination, and skills are still surfaced contextually elsewhere too (per-project stack tags).

## File Organization

Top-level `components/`, `data/`, `lib/` folders at the project root (sibling to `app/`) — matches Next's documented "store project files outside of `app`" pattern; `app/` stays purely for routing.

```
components/
  layout/NavBar.tsx, Footer.tsx
  ui/Button.tsx, Tag.tsx, Section.tsx
  icons/ (hand-rolled inline SVGs: Github, Linkedin, Mail, Menu, Close)
  sections/Hero.tsx                 (FeaturedProjects.tsx, SkillsTeaser.tsx — planned, not yet built)
  projects/ProjectCard.tsx, ProjectGrid.tsx, ProjectPanel.tsx
  experience/TimelineItem.tsx, RecordTable.tsx, SkillCategoryCard.tsx, SkillsGrid.tsx, ResumeCallout.tsx
  contact/ContactLinks.tsx, ContactForm.tsx
data/
  projects.ts     (Project[] + interface: id, year, name, blurb, tags[], stack[], repo, summary, notes[], facts: {k, v}[])
  experience.ts   (ExperienceEntry[] + interface: id, type "work"|"education"|"military", role, organization, startDate, endDate?, highlights[])
  skills.ts       (SkillCategory[]: {category, items[]} — no featuredSkills[] until a Home teaser consumes one)
lib/
  site-config.ts  (single source of truth: name, title, tagline, email, contactEmail, location, social links, resumeUrl, baseUrl; also exports navLinks[])
  cn.ts           (tiny hand-rolled classnames helper — avoids adding `clsx`)
  format.ts       (formatDateRange for timeline entries)
```

No icon library, no Framer Motion, no `clsx`, no dark-mode-toggle library — everything hand-rolled given the small interaction surface. `data/projects.ts` and `data/experience.ts`/`data/skills.ts` hold real content (not placeholders) sourced from the actual project set and résumé.

There's a fifth top-level route folder, `app/api/contact/route.ts` — the one server-side piece in an otherwise static app (see Contact Mechanics below).

## Styling & Theme Mechanics

Fully governed by the "Industry" system in [DESIGN.md](DESIGN.md) — read that file for tokens, the `.blueprint` motif, component classes, and responsive breakpoints. Key points relevant to implementation:

- Fonts are Barlow (body) + Barlow Condensed (headings), pulled via `next/font/google` in `app/layout.tsx` as `--font-body`/`--font-heading` — not Geist.
- The accent is a single steel-blue (`--color-accent` `#5980a6`, with `--color-accent-strong`/`--color-accent-hover` variants), registered in `@theme inline` in `app/globals.css`.
- Dark mode is **OS-preference only** (`@media (prefers-color-scheme: dark)` in `globals.css`, swapping `--background`/`--foreground`/accent variants) — there is no manual toggle, no `data-theme` attribute, no `ThemeToggle` component, and no `localStorage`-persisted preference. If a manual toggle is wanted later, it's new scope, not a revival of prior work.
- There is no generic scroll-reveal system (`FadeIn`/`.reveal` was never built). The only motion is `.sheet-in` (a `globals.css` keyframe: opacity + translateY, 0.28s, disabled under `prefers-reduced-motion: reduce`), used for the projects case-study panel and for grid segments that shift around it.

## Contact Mechanics

Two tiers: (1) `ContactLinks.tsx` — a `mailto:` button + GitHub/LinkedIn icons, always-functional zero-dependency baseline. (2) `ContactForm.tsx` — styled subject/email/message fields (plus a hidden honeypot field) that `fetch`s `POST /api/contact`. That route (`app/api/contact/route.ts`) validates the payload server-side and sends the message via Resend to `siteConfig.contactEmail` (a dedicated inbox, kept separate from the public `siteConfig.email`), replying-to the visitor's address. Requires a `RESEND_API_KEY` environment variable in deployment.

## Metadata/SEO

Root layout: `metadataBase`, title template (`"%s | <Name>"`), description, minimal `openGraph`/`twitter` blocks, sourced from `lib/site-config.ts`. Each route exports its own lightweight `metadata` (title + one-line description). `app/favicon.ico` (default Next triangle) is left as-is with a TODO to replace — not a blocker. OG images, `sitemap.ts`, `robots.ts` are explicitly out of scope.

## Build Order

Status as of the current branch — steps are no longer strictly sequential since `/about` was cut and Skills moved to `/experience`:

1. ✅ Shell/infra: `lib/cn.ts`, `lib/site-config.ts`, `components/icons/*`, `components/ui/*`, `NavBar`/`Footer`, `app/globals.css`, `app/layout.tsx`. (`ThemeToggle` and `FadeIn` were dropped from scope — see Styling & Theme Mechanics.)
2. ✅ `data/projects.ts`. 🚧 `data/experience.ts`, `data/skills.ts`, `lib/format.ts` — in progress on this branch.
3. ✅ Home (`app/page.tsx`) — `Hero` only so far; `FeaturedProjects`/`SkillsTeaser` not yet built.
4. ✅ `/projects` route + `ProjectCard`/`ProjectGrid`/`ProjectPanel` (case-study accordion).
5. ❌ `/about` — cut entirely (commit `eba99b0`); do not resurrect without an explicit decision to do so.
6. 🚧 `/experience` route + `TimelineItem`/`RecordTable`/`SkillCategoryCard`/`SkillsGrid`/`ResumeCallout` — in progress on this branch. Resume CTA points at `/resume.pdf`; wiring up a real PDF at `public/resume.pdf` is part of this step, not a follow-up.
7. ✅ `/contact` route + `ContactLinks`/`ContactForm` + `app/api/contact/route.ts` (Resend-backed, real backend — not the mailto-only stub originally scoped).
8. 🚧 Polish: `app/not-found.tsx` exists. Default Next assets (`next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg`) are still present in `public/` and still need deleting. `next.config.ts` stays the default — do **not** set `output: "export"`, since Vercel serves Next.js natively and static export would needlessly disable `next/image` optimization and break the `/api/contact` route.

## Verification

- `npm run dev` → click through all 4 routes; confirm NavBar active-link state; test the mobile hamburger menu; emulate `prefers-color-scheme` in devtools to confirm dark/light both render correctly (no toggle to test — OS preference only).
- Emulate `prefers-reduced-motion: reduce` and confirm the projects case-study panel's `.sheet-in` entrance renders instantly with no animation.
- Confirm the mailto Contact button opens the mail client with the correct address, and that `ContactForm` successfully posts to `/api/contact` (requires `RESEND_API_KEY` to be set to fully verify the send; without it, confirm the request/response flow and error state at least).
- Confirm `/resume.pdf` resolves once `public/resume.pdf` is in place (see Build Order step 6) rather than 404ing.
- `npm run lint` → zero errors/warnings.
- `npm run format:check` and `npm run test` (Vitest) should also pass — `npm run verify` runs all three.
- `npm run build` → exit 0, all routes marked static in the output summary except `/api/contact` (server route) — also validates TypeScript + Tailwind pipeline.
- Optional `npm run start` smoke test before pushing/deploying.
