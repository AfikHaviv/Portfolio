@AGENTS.md

# Portfolio Site

A professional portfolio (recent projects, about, resume/experience, contact) built as a static Next.js/TypeScript/React app with **no backend**, deployed on Vercel. Scaffolded via `create-next-app` — Next.js 16.2.10, React 19.2.4, Tailwind v4 (CSS-first config), TypeScript 5, Geist Sans/Mono fonts already wired in `app/layout.tsx`.

## Information Architecture

Nav: **Home · About · Projects · Experience · Contact** — 5 static routes, client-side navigated, no dynamic segments.

| Route         | Contains                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| `/`           | Hero (name/title/tagline/CTAs), Featured Projects teaser (`featured: true` subset), Skills teaser strip |
| `/about`      | Full bio + complete Skills & Tools inventory (grouped)                                                  |
| `/projects`   | Grid of all projects (`data/projects.ts`), stack tags, live/repo links                                  |
| `/experience` | Work/education timeline + "Download Resume (PDF)" callout                                               |
| `/contact`    | Email/social links (always-functional baseline) + a mailto-backed contact form                          |

Skills live on `/about` (not a 6th nav item, not `/experience`) — it's the natural "what can I do" continuation of a bio, stays out of the chronological timeline, and is still surfaced contextually elsewhere (per-project stack tags, Home teaser).

## File Organization

Top-level `components/`, `data/`, `lib/` folders at the project root (sibling to `app/`) — matches Next's documented "store project files outside of `app`" pattern; `app/` stays purely for routing.

```
components/
  layout/NavBar.tsx, Footer.tsx
  theme/ThemeToggle.tsx
  motion/FadeIn.tsx                 (IntersectionObserver scroll-reveal, CSS-driven, no new dependency)
  ui/Button.tsx, Badge.tsx, Section.tsx, Card.tsx
  icons/ (hand-rolled inline SVGs: Github, Linkedin, Mail, Menu, Close, Sun, Moon, ArrowUpRight)
  sections/Hero.tsx, FeaturedProjects.tsx, SkillsTeaser.tsx
  projects/ProjectCard.tsx
  experience/TimelineItem.tsx, ResumeCallout.tsx
  contact/ContactLinks.tsx, ContactForm.tsx
data/
  projects.ts     (Project[] + interface: slug, title, description, stack[], liveUrl?, repoUrl?, image?, featured, year?)
  experience.ts   (ExperienceEntry[] + interface: id, type "work"|"education", role, organization, location?, startDate, endDate?, summary, highlights?, stack?)
  skills.ts       (SkillCategory[]: {category, items[]} + featuredSkills[] for the Home teaser)
lib/
  site-config.ts  (single source of truth: name, title, tagline, email, location, social links, resumeUrl, baseUrl)
  theme-script.ts (inline theme-init script string, for beforeInteractive injection)
  cn.ts           (tiny hand-rolled classnames helper — avoids adding `clsx`)
  format.ts       (formatDateRange for timeline entries)
```

No icon library, no Framer Motion, no `clsx` — everything hand-rolled given the small interaction surface. `data/*` is seeded with realistic, clearly-marked placeholder content (3 projects mixing `featured: true/false`, ~4 experience entries, a handful of skill categories) meant to be edited with real content later.

## Styling & Theme Mechanics

`app/globals.css` originally drove dark mode purely off `@media (prefers-color-scheme: dark)` with no manual toggle. It's been (or needs to be) changed to:

1. `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` right after `@import "tailwindcss";` (valid in Tailwind 4.3.2) so `dark:` utilities key off a `data-theme` attribute instead of the OS media query.
2. An `--accent` CSS var (blue-600 `#2563eb` light / blue-400 `#60a5fa` dark), registered in `@theme inline`. Used sparingly: CTA buttons, link hovers, active nav indicator, focus rings — never decorative.
3. `:root[data-theme='dark'] { ... }` replacing the old `prefers-color-scheme` block — OS preference is still respected, just resolved once in JS at first paint instead of via two competing CSS systems.
4. `.reveal`/`.reveal.is-visible` transition classes for `FadeIn`, with a `prefers-reduced-motion: reduce` override that renders instantly.

Dark-mode toggle: `lib/theme-script.ts`'s script runs via `<Script strategy="beforeInteractive">` in `app/layout.tsx` (injected server-side, runs pre-hydration — prevents flash-of-wrong-theme). It reads `localStorage.theme`, falls back to `matchMedia('(prefers-color-scheme: dark)')`, sets `data-theme` on `<html>`. `ThemeToggle.tsx` flips the attribute + localStorage on click.

Fonts: Geist Sans stays the default body font; Geist Mono (already wired) is applied selectively via `font-mono` on `Section` eyebrows, `Badge` tags, and timeline dates for a subtle "engineer" touch — no changes to the font wiring itself.

## Contact Mechanics (no backend)

Two tiers: (1) `ContactLinks.tsx` — a `mailto:` button + GitHub/LinkedIn icons, zero-dependency baseline. (2) `ContactForm.tsx` — styled name/email/message fields whose submit handler builds and navigates to a `mailto:` URL from the filled fields. The swap-in point for a real backend (Formspree/EmailJS endpoint) later is marked with a short inline comment — not built now.

## Metadata/SEO

Root layout: `metadataBase`, title template (`"%s | <Name>"`), description, minimal `openGraph`/`twitter` blocks, sourced from `lib/site-config.ts`. Each route exports its own lightweight `metadata` (title + one-line description). `app/favicon.ico` (default Next triangle) is left as-is with a TODO to replace — not a blocker. OG images, `sitemap.ts`, `robots.ts` are explicitly out of scope for the initial build.

## Build Order

1. Shell/infra: `lib/*`, `components/icons/*`, `components/ui/*`, `FadeIn`, `ThemeToggle`, `NavBar`/`Footer`; rewrite `app/globals.css` and `app/layout.tsx` (metadata + beforeInteractive script + nav/footer wiring).
2. Data layer: `data/projects.ts`, `data/experience.ts`, `data/skills.ts`.
3. Home (`app/page.tsx` rewrite) + `Hero`/`FeaturedProjects`/`SkillsTeaser`.
4. `/projects` route + `ProjectCard`.
5. `/about` route + full Skills & Tools section.
6. `/experience` route + `TimelineItem`/`ResumeCallout` (resume CTA points at `/resume.pdf` — a real PDF needs to be dropped into `public/`; the link is intentionally present but 404s until then).
7. `/contact` route + `ContactLinks`/`ContactForm`.
8. Polish: `app/not-found.tsx`, delete unused default assets (`next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg` from `public/`), accessibility pass (alt text, `aria-label` on icon buttons, focus-visible states), responsive pass. `next.config.ts` stays the default — do **not** set `output: "export"`, since Vercel serves Next.js natively and static export would needlessly disable `next/image` optimization.

## Verification

- `npm run dev` → click through all 5 routes; confirm NavBar active-link state; test mobile hamburger menu; toggle dark/light and hard-refresh in each to confirm no flash; confirm `localStorage.theme` persists; emulate `prefers-color-scheme` in devtools to confirm OS-default behavior when no stored preference exists.
- Emulate `prefers-reduced-motion: reduce` and confirm scroll-reveal renders instantly with no animation.
- Confirm the mailto Contact button and ContactForm both open the mail client with correct address/fields.
- Confirm `/resume.pdf` link is the one known-broken link pending a real file.
- `npm run lint` → zero errors/warnings.
- `npm run build` → exit 0, all routes marked static in the output summary (also validates TypeScript + Tailwind pipeline).
- Optional `npm run start` smoke test before pushing/deploying.
