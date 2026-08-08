# Spec: Projects Section (Industry redesign)

## Objective

Replace the "coming soon" `/projects` placeholder with the real thing: a data-backed grid of
Afik's 8 real projects, styled in the already-partially-implemented "Industry" design system
(see [DESIGN.md](DESIGN.md)), with a click-to-expand case-study panel per project — matching
`Portfolio.dc.html`'s Projects section (DESIGN.md §3.4) rather than the simpler static-grid plan
originally sketched in [CLAUDE.md](CLAUDE.md).

**User**: visitors to the portfolio (recruiters, hiring managers, collaborators) evaluating Afik's
work. **Success** = they can scan all 8 projects at a glance, then drill into any one for a real
case study (what it does, how it was built, what the numbers were) without leaving the page.

This spec covers **the Projects section only** — `/about`, `/experience`, the Home page teasers,
the "Record" stats section, and the resume PDF are explicitly out of scope for this pass (see
[Boundaries](#boundaries)).

## Already decided (do not re-litigate)

These were resolved by commit `8d865db` and earlier work; treat them as fixed inputs, not open
questions:

- 5-route IA (`/`, `/about`, `/projects`, `/experience`, `/contact`), client-navigated — not the
  mockup's single-page layout.
- "Industry" visual system is live: `--color-accent` `#5980a6`, Barlow/Barlow Condensed fonts, the
  `.blueprint` hairline-border + corner-crosshair motif (`app/globals.css`), square corners
  everywhere, no `Card`/`Badge` components (the redesign uses `.blueprint` + `.tag` classes
  directly instead).
- Dark mode is OS-only (`prefers-color-scheme`), no manual toggle — `ThemeToggle` /
  `theme-script.ts` were removed, not to be reintroduced here.
- Contact form keeps its real Resend-backed submit (`app/api/contact/route.ts`); unrelated to this
  spec.

## Content model

`data/projects.ts` — new file, `Project` interface + 8 real entries, per DESIGN.md §6:

```ts
export interface ProjectFact {
  k: string;
  v: string;
}

export interface Project {
  id: string;
  year: number;
  name: string;
  blurb: string; // one-line, shown on the grid cell
  tags: string[]; // short chips on the grid cell (subset of stack, or category tags)
  stack: string[]; // full tech list, shown in the expanded panel
  repo: string; // full GitHub URL
  summary: string; // 2-4 sentence expansion of blurb, shown in the panel
  notes: string[]; // 3ish bullets, sourced from the repo README (see Content Sourcing)
  facts: ProjectFact[]; // 2-4 key/value stat pairs where the README supports them
}
```

`num` (the "01"–"08" sheet numbering) is intentionally not stored — it's derived from the array's
index at render time, so it can't drift out of sync if entries are ever reordered.

### The 8 projects (name / year / repo — source of truth for exact copy)

| # | Name | Year | Repo |
|---|---|---|---|
| 01 | Stock Intelligence | 2026 | `https://github.com/AfikHaviv/Stock_Intelligence` |
| 02 | AWS Order Management | 2026 | `https://github.com/AfikHaviv/AWS_Order_Managment` |
| 03 | RespiNet | 2026 | `https://github.com/AfikHaviv/RespiNet` |
| 04 | DermaSense | 2026 | `https://github.com/AfikHaviv/DermaSense` |
| 05 | Steam Game RAG Search | 2026 | `https://github.com/AfikHaviv/Steam_Game_RAG_Search` |
| 06 | AsyncServerSide | 2025 | `https://github.com/AfikHaviv/AsyncServerSide` |
| 07 | Algorithms Visualizer | 2025 | `https://github.com/AfikHaviv/Algorithms_Visualization` |
| 08 | Connect Four | 2025 | `https://github.com/AfikHaviv/Connect-Four` |

(#02's repo was a placeholder in DESIGN.md — corrected above per user input.)

Blurbs, tags, and stack lists: lift from DESIGN.md §6's summary table as a starting point, refine
against each README during content sourcing.

### Content sourcing (notes[] / facts[])

DESIGN.md's source (`Portfolio.dc.html`, a Claude Design project) has the full `notes`/`facts` for
each project, but that file isn't in this repo and isn't reliably fetchable (design-tool URL,
likely session-gated). Per user direction: **for each of the 8 repos above, fetch the README and
summarize it into ~3 notes bullets**; pull `facts` (accuracy %, test counts, service counts, etc.)
from the README wherever it states concrete numbers, otherwise leave `facts` shorter (2 entries)
rather than inventing figures. This is a content-generation task, not hardcoded — do it once while
building `data/projects.ts` and hand-review the output against each README before committing.

## Page composition (`/projects`)

Per DESIGN.md §3.4:

1. Section eyebrow "02 · The drawing set" (via existing `Section` component).
2. Responsive grid of `.blueprint` project cells: 3 columns → 2 at `max-width: 900px` → 1 at
   `max-width: 620px`. Each cell: `num`, `name`, `blurb`, `tags`. Whole cell is clickable
   (`role="button"`, `tabIndex=0`, `Enter`/`Space` support) and toggles selection.
3. Below the grid: a **single-select accordion case-study panel**. Selecting a project shows its
   panel; selecting a different project swaps it; selecting the same project again (or its own
   "Close ×") collapses it. Entrance animation: `sheet-in` keyframe (opacity + translateY, 0.28s;
   respect `prefers-reduced-motion` — instant if set, matching the existing `.reveal` pattern in
   `app/globals.css`).
4. Panel layout: two-column `.blueprint` split (stacks to 1 column at `max-width: 620px`) —
   - Left: title, `summary`, numbered `notes` list, "Open on GitHub →" button (`Button` component,
     `href={repo}`, opens in new tab per `Button`'s existing external-link handling).
   - Right: `stack` as `.tag-outline` chips, `facts` as a labeled key/value table (styled like
     DESIGN.md's "Register" table — reuse the `.table` class already defined for the Industry
     system if present, else a simple `dl`/definition-list styled with `.blueprint` conventions).

## Tech Stack

Unchanged — Next.js 16.2.10 (App Router), React 19.2.4, TypeScript 5, Tailwind v4 (CSS-first
`@theme inline` config), no new dependencies (no icon library, no animation library — reuse the
existing hand-rolled `.reveal`/keyframe pattern for `sheet-in`).

## Commands

```
Dev:            npm run dev
Build:          npm run build
Lint:           npm run lint
Format check:   npm run format:check
Format write:   npm run format
Test (once):    npm run test
Test (watch):   npm run test:watch
Full gate:      npm run verify      (format:check && lint && test)
```

## Project Structure

```
data/
  projects.ts                       — new: Project/ProjectFact interfaces + 8 entries
components/
  projects/
    ProjectGrid.tsx                 — new: renders the responsive .blueprint cell grid, owns
                                       selected-project state
    ProjectCard.tsx                 — new: single grid cell (num/name/blurb/tags, click+kbd select)
    ProjectPanel.tsx                — new: the expanded case-study panel (summary/notes/facts/stack)
app/
  projects/
    page.tsx                        — rewrite: replace placeholder Section with ProjectGrid,
                                       sourced from data/projects.ts
    page.test.tsx                   — new: render test, matching existing page.test.tsx conventions
```

## Code Style

Follow existing conventions exactly — see `components/sections/Hero.tsx` and
`components/ui/Button.tsx` as reference:

- Named function exports for components (`export function ProjectCard(...)`), not default exports
  (default export reserved for `page.tsx`).
- Tailwind utility classes inline in JSX; `cn()` (`lib/cn.ts`) for conditional class merging —
  don't add `clsx`.
- `font-heading` on headings/labels, plain body font elsewhere, `text-accent-strong` /
  `text-foreground/80` opacity conventions already used in `Hero.tsx`.
- Client interactivity (selection state, keyboard handlers) needs a `"use client"` directive —
  `ProjectGrid.tsx` will need one; keep `page.tsx` itself a server component that just imports data
  and renders `ProjectGrid`.
- No comments explaining *what* code does; only for non-obvious *why* (e.g. why `facts` may have
  fewer than 4 entries for some projects).

## Testing Strategy

Vitest + `@testing-library/react` + `jsdom`, colocated `*.test.tsx` files (see `app/page.test.tsx`,
`app/contact/page.test.tsx`). For this feature:

- `app/projects/page.test.tsx`: renders all 8 project names (`getByRole("button", { name: /.../ })`
  or similar per final markup), confirms grid renders from `data/projects.ts` length.
- Interaction test: clicking a project cell reveals its panel (`summary` text becomes visible);
  clicking again (or Close) hides it; clicking a second project swaps the panel content.
- Keyboard test: `Enter`/`Space` on a focused cell toggles the panel same as click.
- No new test framework, no snapshot tests (none exist elsewhere in the repo) — stick to
  role/text-based queries matching existing style.

## Boundaries

- **Always**: run `npm run verify` before considering a task done; keep grid/panel keyboard- and
  screen-reader-accessible (`role="button"`, `aria-expanded` on the toggled cell, visible
  `focus-visible` ring per existing `Button` pattern); keep `data/projects.ts` as the single source
  of truth (no hardcoded project copy in components).
- **Ask first**: adding any new npm dependency (icon library, animation library, etc.) — the
  existing pattern is hand-rolled SVGs (`components/icons/`) and CSS keyframes; changing the
  `Project` interface shape once other routes start depending on it; any change to already-decided
  items in [Already decided](#already-decided-do-not-re-litigate).
- **Never**: touch `/about`, `/experience`, `/contact`, or Home (`app/page.tsx`) routes in this
  pass; reintroduce the dark-mode toggle; fabricate `facts` numbers not supported by a project's
  README; commit secrets (`RESEND_API_KEY` etc. — n/a here but stated for completeness).

## Success Criteria

- `data/projects.ts` exists with 8 accurate entries (correct repo URLs, README-sourced notes/facts).
- `/projects` shows the real grid (no more "coming soon" copy) and matches the Industry
  `.blueprint` visual language already used elsewhere in the app.
- Clicking/keyboard-activating any project cell opens its case-study panel with correct content;
  re-selecting collapses it; selecting another swaps it.
- Responsive: 3 → 2 → 1 column grid at the documented breakpoints; panel collapses to 1 column at
  620px.
- `prefers-reduced-motion: reduce` renders the panel instantly, no `sheet-in` animation.
- `npm run verify` passes (format, lint, tests) and `npm run build` exits 0 with `/projects` marked
  static in the output summary.

## Open Questions

1. **Home page wiring**: `app/page.tsx` currently renders only `Hero` — no `FeaturedProjects`
   teaser exists yet, and `data/projects.ts` won't have a `featured` flag populated/used until that
   teaser is built. Out of scope here, but flagged since a future pass will depend on this file.
2. **Resume PDF**: user confirmed a real PDF will be provided, but the resume link doesn't appear
   in the Projects section (nav "Resume ↓" link and Experience page do) — deferred to whichever
   spec covers `/experience` or the nav.
3. **`.table` class**: DESIGN.md references a themed `.table` class for the "Register" stats
   table, inherited from the original Industry stylesheet. Need to confirm during implementation
   whether an equivalent already exists in `app/globals.css` or needs to be added for the panel's
   facts table.
