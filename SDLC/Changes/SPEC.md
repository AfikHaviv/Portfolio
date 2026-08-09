# Spec: Nav/IA cleanup + case-study panel fidelity pass

## Objective

Four bundled changes to the existing "Industry"-styled portfolio, closing the gap between what's
live and what [DESIGN.md](../../DESIGN.md) (plus a reference screenshot of the intended case-study
panel) describes:

1. **Drop `/about`.** It's currently a "coming soon" placeholder with no real content — remove the
   route and its nav entry outright. Nothing moves to Home; Home's existing Hero already covers
   name/title/tagline.
2. **NavBar's "Contact" text link becomes a "Get in touch" primary button**, pinned right, accent-
   filled — matching DESIGN.md §3.1's nav spec. Hero's own "Get in Touch" button is untouched.
3. **Project `summary` copy will be replaced with user-supplied text, per project, during
   implementation.** Not resolved now — see [Open Questions](#open-questions).
4. **Case-study panel + project card get a full fidelity pass** against DESIGN.md §3.4 and the
   reference screenshot. The current implementation diverges from both the spec text and the
   screenshot in more ways than originally called out (see [Panel Deltas](#4-case-study-panel--card-fidelity)) —
   this pass closes all of them, not just the ones explicitly listed in the request.

**User**: visitors evaluating Afik's work. **Success**: nav is leaner and matches the documented
design language; the case-study panel actually looks like the design it was speced against, not an
approximation of it.

## Already decided (do not re-litigate)

Carried over from `SDLC/Projects/SPEC.md` (still valid) plus this session's resolutions:

- IA is now **4 routes**: `/`, `/projects`, `/experience`, `/contact` (was 5 — `/about` is cut by
  this spec).
- "Industry" visual system stays live: `--color-accent` `#5980a6`, Barlow/Barlow Condensed,
  `.blueprint` hairline + corner-crosshair motif, square corners, `.blueprint`/`.tag` classes
  directly (no `Card`/`Badge`).
- Dark mode: OS-only (`prefers-color-scheme`), no manual toggle — unchanged, untouched by this spec.
- Contact form keeps its real Resend-backed submit (`app/api/contact/route.ts`) — the `/contact`
  route/page itself is **not** touched by this spec, only the NavBar's link to it.
- "Get in touch" button change is **NavBar only** (user confirmed) — Hero's existing secondary
  "Get in Touch" button is not restyled in this pass.
- About removal is **route deletion only** (user confirmed) — no bio content gets added to Home in
  this pass.
- Project `summary` text: current wording (README-derived) stays as a placeholder until the user
  supplies real per-project copy during implementation (user confirmed) — see Open Questions.

## 4. Case-study panel & card fidelity

Diffing the reference screenshot + DESIGN.md §3.4 against the current `ProjectPanel`/`ProjectCard`/
`ProjectGrid`/`globals.css`, the gap is bigger than the four items named in the original request.
Listing all of it here so nothing gets missed mid-implementation:

| # | What DESIGN.md / the screenshot shows | What's live today | Fix |
|---|---|---|---|
| a | Panel is **two-column**: left = title/summary/notes/GitHub button, right = Stack/Register | `ProjectPanel` renders everything in one single column (title → summary → Notes → button → Stack → Register, all stacked) | Rebuild as an actual two-column split (`[data-split]`-style, 1 col at ≤620px per DESIGN.md §7) |
| b | Panel sits **below the grid, full width**, grid stays at its normal column count | `ProjectGrid` renders it as a `520px` sidebar next to the grid via `flex-row`, and shrinks the grid to `grid-cols-2` when something's selected | Move panel below the grid; grid keeps its normal responsive column count regardless of selection |
| c | Header row: project title (large) + **"SHEET 0X OF 0Y"** + visible **"CLOSE ×"** label, full-width divider below | No header row at all — just an icon-only close button (top-right, sr-only "Close ×" text) floating over the title | Add the header row; needs `num`/`total` passed into `ProjectPanel` |
| d | Notes are numbered **rows** — bold accent "01/02/03" badge in a left column, text in a right column, hairline divider between rows | `<ol className="list-decimal">` — browser-default numeral markers, no row dividers | Rebuild as bordered rows with accent number badges |
| e | "Open on GitHub" is accent-filled (primary) | `variant="secondary"` (outline only, no fill) | Switch to `variant="primary"` |
| f | Stack chips are accent-tinted (colored bg/border/text) | Plain `Tag` (neutral outline) — same component used for the grid cards' tags | Add a colored `Tag` variant, used only in the panel's Stack section (grid-card tags stay neutral, matching the screenshot) |
| g | Register facts read like a mini table — divider lines between rows | `dl`/grid with no row dividers | Add hairline dividers between fact rows |
| h | Each card has a bottom label: **"OPEN CASE STUDY →"** normally, **"SHEET OPEN →"** when that card is the open one | No such label exists on `ProjectCard` | Add it, driven by the `selected` prop already passed in |
| i | Selected card gets an accent-tinted **background fill**, not just a border color change | `.blueprint.is-selected` only changes `border-color` | Add a subtle accent background tint alongside the border |
| j | Stack list is the **full** tech list per project | `stack` currently duplicates the short `tags` array for most projects (e.g. Stock Intelligence: 3 items, vs. 8 shown in the reference screenshot) | Expand `stack` per project, sourced only from that project's *existing* `summary`/`notes`/`facts` text already in `data/projects.ts` — no new technologies invented |

Row **j** is a pure data-accuracy fix (mechanically derivable from text already in the file) and
needs no further sign-off. Rows **a–i** are structural/visual and are the actual "redesign" work.

## Content model changes

`data/projects.ts` — no interface changes, two data-only edits:

- `stack[]`: expand for all 8 projects per row **j** above.
- `summary`: **left as-is for now.** Gets replaced project-by-project with user-supplied text
  during implementation (see Open Questions) — `blurb`, `notes`, and `facts` wording is explicitly
  untouched.

`lib/site-config.ts`:

- `navLinks`: drop the `{ href: "/about", label: "About" }` and `{ href: "/contact", label:
  "Contact" }` entries — remaining entries: Home, Projects, Experience.
- No new config needed for the "Get in touch" button — it's a one-off `<Button href="/contact"
  variant="primary">Get in touch</Button>`, same pattern already used elsewhere (e.g. `Hero.tsx`),
  rendered directly in `NavBar.tsx` pinned right, always visible (not folded into the hamburger
  menu) — matches DESIGN.md's "pinned right, persists outside the collapsing nav links" treatment.

## Tech Stack

Unchanged — Next.js 16.2.10 (App Router), React 19.2.4, TypeScript 5, Tailwind v4, no new
dependencies (no icon library, no animation library).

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
app/
  about/page.tsx                    — delete
components/
  layout/
    NavBar.tsx                      — edit: drop About/Contact from link list, add pinned-right
                                       "Get in touch" primary Button
  projects/
    ProjectCard.tsx                 — edit: add "OPEN CASE STUDY →" / "SHEET OPEN →" label
    ProjectPanel.tsx                — rewrite: two-column layout, header row (title/SHEET X OF Y/
                                       CLOSE ×), notes-as-rows, primary GitHub button, colored stack
                                       tags, divider'd Register rows
    ProjectGrid.tsx                 — edit: panel moves below grid (not beside it); grid no longer
                                       changes column count on selection
  ui/
    Tag.tsx                         — edit: add a colored/accent variant for panel Stack chips
app/
  projects/page.test.tsx            — edit: update layout assertions (grid-cols no longer shifts),
                                       add coverage for header row, card label, notes rows
data/
  projects.ts                       — edit: expand `stack[]` per project; `summary` edited later
                                       per-project once the user supplies copy
lib/
  site-config.ts                    — edit: trim `navLinks`
app/globals.css                     — edit: `.is-selected` background tint, notes-row divider
                                       styling, accent tag variant tokens if needed
```

## Code Style

Follow existing conventions exactly (see `components/projects/ProjectCard.tsx`,
`components/ui/Button.tsx` as reference):

- Named function exports, not default exports (default reserved for `page.tsx`).
- Tailwind utility classes inline in JSX; `cn()` (`lib/cn.ts`) for conditional class merging.
- `font-heading` on headings/labels/eyebrows; `text-foreground/80`, `text-accent-strong` opacity
  conventions already used throughout.
- No comments explaining *what* code does; only for non-obvious *why* (there's already good
  precedent for this in `ProjectPanel.tsx`'s existing focus-management comment — keep that bar).

## Testing Strategy

Vitest + `@testing-library/react` + `jsdom`, colocated `*.test.tsx`. For this pass:

- `app/projects/page.test.tsx`: the existing "shows 4 columns unselected and shifts to 2 when
  selected" test is now **wrong** per fix (b) — replace with an assertion that the grid's column
  count is unaffected by selection, and that the panel renders as a sibling *after* the grid in DOM
  order.
- New coverage: header row shows `"SHEET 0{n} OF 0{total}"` and a visible "Close ×" label (not just
  an icon); notes render as rows (not an `<ol>`/`<li>` decimal list); the GitHub link uses the
  primary button styling; card shows "Open case study" copy when unselected and "Sheet open" copy
  when selected (exact strings TBD at implementation, case-insensitive `getByText`/regex match
  preferred over exact casing to stay resilient).
- No new test framework, no snapshot tests — role/text-based queries matching existing style.

## Boundaries

- **Always**: run `npm run verify` before considering a task done; keep panel/card
  keyboard- and screen-reader-accessible (existing `role="button"`/`aria-expanded`/`focus-visible`
  patterns preserved through the rewrite); keep `data/projects.ts` as the single source of truth
  for project copy.
- **Ask first**: the exact `summary` text for each of the 8 projects — per the user's explicit
  instruction, this must be requested from them when that task comes up, not generated or inferred;
  adding any new npm dependency; changing the `Project`/`ProjectFact` interface shape.
- **Never**: touch `/experience`, `/contact` (route/page itself — only its NavBar link changes),
  or Hero's existing CTA styling; add bio/skills content to Home in this pass; invent `stack` items
  not already evidenced in a project's own `summary`/`notes`/`facts` text; reintroduce the dark-mode
  toggle; remove failing tests without approval.

## Success Criteria

- `/about` no longer exists (404s), and no nav renders an "About" link.
- NavBar shows a pinned-right, accent-filled "Get in touch" button linking to `/contact`; "Contact"
  no longer appears as a plain text nav link.
- `data/projects.ts`'s `stack[]` reflects each project's full tech list (matches what's already
  documented in that project's own `summary`/`notes`/`facts`).
- The case-study panel: two-column layout, sits full-width below the grid, has a header row with
  title + "SHEET 0X OF 0Y" + visible "Close ×", notes render as accent-numbered rows (not a decimal
  list), "Open on GitHub" is accent-filled, Stack chips are colored, Register rows have dividers.
- Each project card shows "Open case study →" normally and a distinct "open" state label when its
  panel is expanded; the selected card has an accent-tinted background, not just a border change.
- `npm run verify` passes; `npm run build` exits 0 with all remaining routes marked static.

## Open Questions

1. **Per-project `summary` text** — user will supply exact copy for each of the 8 projects when
   implementation reaches that task. Until then, current README-derived `summary` strings stay as
   placeholders. This blocks final content (not layout/structure) of the panel's left column.
2. **Exact card label strings** — "Open case study →" / "Sheet open →" are read off the reference
   screenshot; confirm exact casing/wording against the screenshot at implementation time if it
   matters for visual polish (functionally the tests will use case-insensitive matching either way).
3. **`num`/`total` plumbing** — `ProjectPanel` needs `num` (1-based index) and `total`
   (`projects.length`) to render "SHEET 0X OF 0Y"; `ProjectGrid` already computes `num` for cards
   the same way, so this is a mechanical prop addition, not a design decision.
