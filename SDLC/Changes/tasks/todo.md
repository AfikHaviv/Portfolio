# Task List: Nav/IA cleanup + case-study panel fidelity pass

Spec: `SDLC/Changes/SPEC.md` · Plan: `SDLC/Changes/tasks/plan.md`

---

## Task 1: Nav/IA cleanup ✅

**Description:** Delete the `/about` route, remove its nav entry, and replace the NavBar's plain
"Contact" text link with a pinned-right, accent-filled "Get in touch" button.

**Acceptance criteria:**
- [x] `app/about/page.tsx` is deleted; visiting `/about` renders the 404 page
- [x] `navLinks` in `lib/site-config.ts` no longer includes About or Contact — only Home, Projects,
      Experience remain (both desktop and mobile nav render from this same array, so both update
      automatically)
- [x] `NavBar.tsx` renders `<Button href="/contact" variant="primary">Get in touch</Button>` pinned
      right, visible at all breakpoints (not hidden inside the hamburger menu)

**Verification:**
- [x] `npm run lint` + `npm run test` (`npm run format:check` fails repo-wide on this checkout due
      to a pre-existing CRLF line-ending mismatch, unrelated to this task — confirmed by running it
      against a stashed clean tree, which also fails on untouched files like `README.md`)
- [x] `npm run build` — exits 0, `/about` no longer in the route list, `/`, `/projects`,
      `/experience`, `/contact` still static
- [ ] Manual: `npm run dev`, confirm NavBar on desktop and mobile (resize below `sm`) — no
      About/Contact text links, "Get in touch" button always visible and links to `/contact`

**Dependencies:** None

**Files likely touched:**
- `app/about/page.tsx` (delete)
- `lib/site-config.ts`
- `components/layout/NavBar.tsx`

**Estimated scope:** Small (2-3 files)

---

## Task 2: Expand `stack[]` to the full tech list ✅

**Description:** For all 8 projects in `data/projects.ts`, expand the `stack` array to list every
technology already evidenced in that project's own `summary`, `notes`, or `facts` text (currently
`stack` mostly duplicates the short `tags` array). Source nothing outside the file — no new
research, no invented technologies.

**Acceptance criteria:**
- [x] Every project's `stack` includes each distinct technology named in its `summary`/`notes`/
      `facts` (e.g. Stock Intelligence: TypeScript, Fastify, Next.js, PostgreSQL, Python, FastAPI,
      OpenAI API, SSE — matching the reference screenshot's 8-chip Stack section)
- [x] `tags` (the short grid-card subset) is untouched — only `stack` changes
- [x] No technology appears in `stack` that isn't traceable to existing text in that project's own
      entry (RespiNet got the smallest expansion — Python/Dilated CNN/Mel-Spectrograms — since its
      README-derived text doesn't name a concrete ML framework; flagged for the user rather than
      guessed)

**Verification:**
- [x] Added a regression test (`stack.length > tags.length` for every project) — RED on the old
      data (Stock Intelligence and RespiNet had `stack === tags`), GREEN after the expansion
- [x] `npm run test` (26/26 pass) + `npm run lint` (clean) — `format:check` still skipped
      repo-wide per the pre-existing CRLF issue noted in Task 1
- [x] `npm run build` — exits 0
- [x] Manual: opened the Stock Intelligence panel via chrome-devtools MCP, confirmed all 8 stack
      chips render and match the reference screenshot

**Dependencies:** None

**Files likely touched:**
- `data/projects.ts`

**Estimated scope:** Small (1 file)

---

## Task 3: Accent-colored `Tag` variant ✅

**Description:** Add a colored variant to `components/ui/Tag.tsx` (accent-tinted background/
border/text, distinct from the current neutral-outline default) for use in the case-study panel's
Stack section. The grid cards' tags keep using the existing neutral default — don't change the
component's default appearance.

**Acceptance criteria:**
- [x] `Tag` accepts a variant prop (`variant?: "neutral" | "accent"`, default `"neutral"`) without
      changing either existing call site's rendered output (`ProjectCard`, `ProjectPanel` both
      still render the neutral style, unchanged)
- [x] The new `"accent"` variant renders with accent-tinted background, border, and text — used
      Tailwind's existing opacity-modifier utilities (`bg-accent/10`, `border-accent/40`,
      `text-accent-strong`) against the already-registered `--color-accent` token; no new CSS

**Verification:**
- [x] New `components/ui/Tag.test.tsx`: RED on `variant="accent"` (prop didn't exist, className
      unchanged), GREEN after adding the variant map; default-variant test guards existing call
      sites stay unchanged
- [x] `npm run test` (28/28) + `npm run lint` (clean) — `format:check` still skipped repo-wide,
      pre-existing CRLF issue from Task 1
- [x] `npm run build` — exits 0
- [ ] Manual: not applicable yet — no page renders `variant="accent"` until Task 7 wires it into
      `ProjectPanel`'s Stack section

**Dependencies:** None

**Files likely touched:**
- `components/ui/Tag.tsx`

**Estimated scope:** XS (1 file)

---

## Task 4: `ProjectCard` open-state label + selected background tint ✅

**Description:** Add a bottom label to each `ProjectCard` — "Open case study →" when unselected,
a distinct "open" label (e.g. "Sheet open →") when it's the currently-selected/expanded card —
driven by the existing `selected` prop. Also give `.blueprint.is-selected` an accent-tinted
background fill in addition to its current border-color change, matching the reference screenshot.

**Acceptance criteria:**
- [x] Unselected cards show "Open case study →"
- [x] The selected card shows "Sheet open →" instead
- [x] `.blueprint.is-selected` (in `app/globals.css`) adds a subtle accent background tint alongside
      the existing border-color change

**Verification:**
- [x] New test in `app/projects/page.test.tsx`: RED (label didn't exist) → GREEN
- [x] `npm run test` (29/29) + `npm run lint` (clean) + `npm run build` (exit 0)
- [x] Manual via chrome-devtools MCP (now configured): confirmed visually in dark mode — selected
      card shows "SHEET OPEN →", subtle tinted background, and accent border

**Bug hit and fixed along the way:** the first CSS attempt, `background: color-mix(in srgb,
var(--color-accent) 8%, var(--color-background))`, silently resolved to fully transparent —
`getComputedStyle` showed the declaration missing from the parsed rule entirely (only
`border-color` survived). Turbopack's CSS pipeline (Lightning CSS) appears to drop a `color-mix()`
declaration that mixes two `var()`-referenced colors together, even though both variables resolve
to valid colors individually. Confirmed by comparing against the file's other working `color-mix()`
(the `--divider` token), which mixes a literal hex color against the literal `transparent` keyword,
not two variables. Fixed by mixing against `transparent` instead of `var(--color-background)` —
visually equivalent here since the card has nothing behind it but the page background anyway.

**Dependencies:** None

**Files likely touched:**
- `components/projects/ProjectCard.tsx`
- `app/globals.css`
- `app/projects/page.test.tsx`

**Estimated scope:** Small (2-3 files)

---

## Task 5: `ProjectGrid` — panel below grid, stable column count, `num`/`total` plumbing ✅

**Description:** Restructure `ProjectGrid` so the case-study panel renders as a full-width block
below the grid (not a 520px sidebar beside it via `flex-row`), and the grid's column count no
longer changes when a project is selected. Thread `num` (1-based index) and `total`
(`projects.length`) into `ProjectPanel` as new props — `ProjectGrid` already computes `num` for
cards the same way, so this is additive, not new logic.

**Acceptance criteria:**
- [x] Selecting a project no longer changes the grid's column count (no more `grid-cols-4` →
      `grid-cols-2` shift)
- [x] The panel renders as a sibling after the grid in DOM order, full width, when a project is
      selected
- [x] `ProjectPanel` receives `num` and `total` props (typed in `ProjectPanelProps`, not yet
      destructured/rendered — that's Task 6)

**Verification:**
- [x] Replaced the old "shifts to 2 columns" test with two new ones: column count stays
      `grid-cols-4` across selection, and the panel's DOM position follows the grid
      (`compareDocumentPosition`) — both RED against the old sidebar code, GREEN after
- [x] `npm run test` (30/30) + `npm run lint` (clean) + `npm run build` (exit 0)
- [x] Manual via chrome-devtools MCP at 1400px viewport (the width where the old sidebar bug
      actually lived, >1080px): grid stays 4 columns with a project selected, panel renders
      full-width below the entire grid, not beside it

**Also touched:** `ProjectPanel`'s width class (`w-[520px] shrink-0 ... max-[1080px]:w-full` →
plain `w-full`) — the "full width" behavior is explicit in this task's acceptance criteria, and the
old sidebar-width styling lived in `ProjectPanel.tsx` itself, not `ProjectGrid.tsx`. Also updated a
now-stale comment in `ProjectPanel.tsx` that described the old DOM-order-vs-visual-position mismatch
(no longer true — DOM order and visual order now match).

**Dependencies:** None (but should land before Task 6)

**Files likely touched:**
- `components/projects/ProjectGrid.tsx`
- `components/projects/ProjectPanel.tsx` (prop signature only — accept `num`/`total`, not yet
  rendered)
- `app/projects/page.test.tsx`

**Estimated scope:** Small (2-3 files)

---

## Task 6: `ProjectPanel` — two-column layout + header row ✅

**Description:** Rebuild `ProjectPanel`'s outer structure: a header row (project title, "SHEET
0X OF 0Y" using the `num`/`total` props from Task 5, a visible "Close ×" label — not just an
icon-only button with sr-only text) with a full-width divider below it, then a two-column split
underneath (left: summary + notes + GitHub button; right: stack + register), collapsing to one
column at ≤620px per DESIGN.md §7. This task only moves existing content into the new shell — it
does not yet restyle the notes/button/tags/register internals (that's Task 7).

**Acceptance criteria:**
- [x] Header row shows title, "Sheet {num} of {total}" text (renders as "SHEET 01 OF 08" via the
      existing `uppercase` CSS convention already used for Notes/Stack/Register), and a visible
      "Close ×" label (kept the existing `aria-label="Close project details"` unchanged — the
      visible text is additive, not a replacement)
- [x] A full-width divider (`border-t`) separates the header row from the two-column content below
- [x] Content splits into two columns (left: summary/notes/button; right: stack/register) via
      `grid-cols-2 max-[620px]:grid-cols-1`

**Verification:**
- [x] Two new tests in `app/projects/page.test.tsx`: sheet-number/close-label test (asserts the
      close label element does `not.toHaveClass("sr-only")`, since jsdom has no layout engine to
      detect visual hiding any other way) and a two-column className test, matching this file's
      existing pattern of asserting Tailwind grid classes for responsive behavior — both RED
      (text/columns didn't exist) → GREEN
- [x] `npm run test` (35/35) + `npm run lint` (clean) + `npm run build` (exit 0)
- [x] Manual via chrome-devtools MCP at 1400px (two-column) and 600px (collapses to one column,
      confirmed via full-page screenshots) — matches the reference screenshot's layout; focus-on-open
      behavior untouched by this task, still wired via the same `useEffect`

**Dependencies:** Task 5 (needs `num`/`total` props to exist)

**Files likely touched:**
- `components/projects/ProjectPanel.tsx`
- `app/projects/page.test.tsx`

**Estimated scope:** Medium (1-2 files, but structurally significant)

---

## Task 7: `ProjectPanel` — notes rows, primary button, accent tags, register dividers ✅

**Description:** Within the two-column shell from Task 6, replace the remaining pieces that don't
match the reference screenshot: notes render as bordered rows with a bold accent "01"/"02"/"03"
badge (not an `<ol>` decimal list), "Open on GitHub" switches from `variant="secondary"` to
`variant="primary"`, Stack chips use the new `Tag variant="accent"` from Task 3, and Register facts
get hairline dividers between rows.

**Acceptance criteria:**
- [x] Notes render as rows with an accent-colored numeric badge per note, hairline divider between
      rows (`border-b` per row, not `divide-y` — the reference screenshot shows a divider after the
      *last* note too, before the GitHub button, which `divide-y` alone wouldn't produce), no
      `<ol>`/decimal-marker list
- [x] "Open on GitHub" is accent-filled (`variant="primary"`)
- [x] Stack chips use `Tag variant="accent"`
- [x] Register fact rows have a visible divider between each row (`dt`/`dd` pairs wrapped in a
      bordered `div` each, inside the `dl` — valid per HTML5's grouping-content rules for `dl`)

**Verification:**
- [x] Three new tests in `app/projects/page.test.tsx`: notes not in an `<ol>`; GitHub link uses
      `toHaveClass("bg-accent")`; stack tag uses `toHaveClass("bg-accent/10")`
- [x] `npm run test` (38/38) + `npm run lint` (clean) + `npm run build` (exit 0)
- [x] Manual via chrome-devtools MCP at 1400px: opened Stock Intelligence panel, visually matches
      the reference screenshot — numbered note rows with dividers, filled accent button, colored
      stack chips, dividered register rows

**Bug caught while writing the tests:** the first version of the "primary button" test used
`.className.toContain("bg-accent")`, which passed even against the *old* `secondary` variant —
`secondary`'s own classes include `hover:bg-accent/10`, which contains `"bg-accent"` as a
substring. That's a false-positive RED, not a real one. Fixed by switching to Testing Library's
`toHaveClass()`, which matches whole class tokens instead of doing a raw substring search — caught
before it could hide a real regression later.

**Also touched:** removed the now-unused `Fragment` import (the Register facts no longer need it
now that each `dt`/`dd` pair is wrapped in a `div` instead of a `Fragment`).

**Dependencies:** Task 6 (same file, builds on its shell), Task 3 (accent `Tag` variant)

**Files likely touched:**
- `components/projects/ProjectPanel.tsx`
- `app/projects/page.test.tsx`

**Estimated scope:** Small-Medium (2-3 files)

---

## Checkpoint: After Tasks 1-7

- [ ] `npm run verify` passes (format, lint, test)
- [ ] `npm run build` exits 0; `/`, `/projects`, `/experience`, `/contact` all marked static;
      `/about` no longer exists as a route
- [ ] Full manual pass in the browser: NavBar (desktop + mobile), all 8 project cards and panels,
      light + OS-dark mode, `prefers-reduced-motion: reduce`
- [ ] Review with human before Task 9

---

## Task 9: Source real card copy per project ✅ (reframed: `blurb`, not `summary`)

**Description:** Per the spec's confirmed boundary, this content must come from the user, not be
generated or inferred. When the user actually supplied copy, they clarified the field: it's the
**pre-click card text** (`blurb`, shown on the grid cell before a panel is opened) that needed
their exact wording — not the **post-click panel text** (`summary`, shown once a case study is
open), which stays as the existing README-derived copy from Task 2. This corrects an assumption
baked into the original task description below (kept for history, not accuracy).

**Acceptance criteria:**
- [x] User supplied exact `blurb` text for all 8 projects; applied verbatim to `data/projects.ts`
- [x] `summary`, `notes`, `facts`, `stack`, and `tags` wording all untouched
- [x] No other field changed as a side effect

**Verification:**
- [x] `npm run test` (38/38, unchanged) — all card/blurb assertions read `project.blurb`
      dynamically from the data file, so no test edits were needed
- [x] `npm run lint` (clean) + `npm run build` (exit 0)
- [x] Manual via chrome-devtools MCP: confirmed all 8 cards render the new text

**One correction made, flagged rather than silently applied:** Connect Four's supplied text had
"Multyiplayer" (extra "yi") — corrected to "Multiplayer" as an obvious typo, called out to the user
rather than either shipping the typo verbatim or silently rewriting their wording.

**Also cleaned up:** removed a stale header comment above the `projects` array claiming `summary`
placeholders equal `blurb` and pointing at `SDLC/Projects/tasks/todo.md` — both already untrue
before this task (summary was already distinct from blurb) and directly contradicted by this edit.

**Dependencies:** Tasks 6-7 (panel structure should exist so the user can see summary text in
context if they want to preview it before finalizing)

**Files likely touched:**
- `data/projects.ts`

**Estimated scope:** XS (1 file, content-only) — was blocked until the user provided the text
