# Task List: Projects Section (Industry redesign)

Plan: [SDLC/Projects/tasks/plan.md](plan.md) · Spec: [SDLC/Projects/SPEC.md](../SPEC.md)

## Task 1: Project data structure ✅

**Description:** Create `data/projects.ts` with the `Project`/`ProjectFact` interfaces and all 8
entries populated with mechanical fields only — `id`, `year`, `name`, `blurb`, `tags`, `stack`,
`repo` (all already known from DESIGN.md; AWS Order Management's repo corrected to
`https://github.com/AfikHaviv/AWS_Order_Managment`). `summary` can be a short placeholder derived
from `blurb`; `notes`/`facts` are left as empty arrays — no README fetching in this task.

**Acceptance criteria:**
- [x] All 8 projects present with correct `id`, `year`, `name`, `blurb`, `tags`, `stack`, `repo`
- [x] `notes: []` and `facts: []` for every entry (filled in by Tasks 2–5)
- [x] No `num` field on the interface — display numbering is computed later from array index

**Verification:**
- [x] `npm run lint` clean on `data/projects.ts`
- [x] All 8 `repo` URLs manually confirmed reachable (`curl -I`, all returned 200)
- [x] Manual: user reviews the 8 entries before Task 2 starts

**Dependencies:** None

**Files likely touched:**
- `data/projects.ts` (new)

**Estimated scope:** Small (1 file)

---

## Task 2: Content — Stock Intelligence, AWS Order Management (01–02) ✅

**Description:** Fetch the READMEs for `Stock_Intelligence` and `AWS_Order_Managment`, and fill in
each project's `summary`, `notes` (~3 bullets), and `facts` (2–4 key/value pairs where the README
states concrete numbers) in `data/projects.ts`. Match DESIGN.md §4's "technical drawing set" copy
voice — don't lift README prose verbatim.

**Acceptance criteria:**
- [x] Both entries have a real `summary` (2–4 sentences) and README-sourced `notes`/`facts`
- [x] If either README couldn't be fetched, it's called out explicitly rather than filled with
      invented content — n/a, both fetched cleanly (`main` branch, 200)

**Verification:**
- [x] `npm run lint` clean
- [ ] Manual: user reviews these 2 entries before Task 3 starts

**Dependencies:** Task 1

**Files likely touched:**
- `data/projects.ts` (edit)

**Estimated scope:** Small (1 file, 2 projects)

---

## Task 3: Content — RespiNet, DermaSense (03–04) ✅

**Description:** Same as Task 2, for `RespiNet` and `DermaSense`. Both are ML projects, so expect
`facts` to come easily (validation accuracy, sensitivity, F1, etc.) — still pull only numbers the
README actually states.

**Acceptance criteria:**
- [x] Both entries have a real `summary` and README-sourced `notes`/`facts`
- [x] Any fetch failure is flagged, not papered over — n/a, both fetched cleanly (`main`, 200)

**Verification:**
- [x] `npm run lint` clean
- [ ] Manual: user reviews these 2 entries before Task 4 starts

**Dependencies:** Task 1

**Files likely touched:**
- `data/projects.ts` (edit)

**Estimated scope:** Small (1 file, 2 projects)

---

## Task 4: Content — Steam Game RAG Search, AsyncServerSide (05–06) ✅

**Description:** Same as Task 2, for `Steam_Game_RAG_Search` and `AsyncServerSide`.

**Acceptance criteria:**
- [x] Both entries have a real `summary` and README-sourced `notes`/`facts`
- [x] Any fetch failure is flagged, not papered over — AsyncServerSide has **no README anywhere
      in the repo** (confirmed via GitHub contents API on root + all 4 service folders); content
      sourced from `package.json` + service source files instead, flagged in a code comment

**Verification:**
- [x] `npm run lint` clean
- [ ] Manual: user reviews these 2 entries before Task 5 starts

**Dependencies:** Task 1

**Files likely touched:**
- `data/projects.ts` (edit)

**Estimated scope:** Small (1 file, 2 projects)

---

## Task 5: Content — AsyncServerSide, Algorithms Visualizer, Connect Four (06–08) ✅

**Description:** Same as Task 2, for `Algorithms_Visualization` and `Connect-Four`, plus a redo of
`AsyncServerSide` (06) — its README didn't exist at Task 4 time (content there was sourced from
`package.json`/route files instead, flagged in a code comment); a real README has since been added
to the repo, so this task supersedes that entry with README-sourced content. Neither
Algorithms Visualizer nor Connect Four is likely to have strong quantifiable stats — `facts` may
reasonably land at 2–3 entries instead of 4; don't stretch for numbers that aren't there.

**Acceptance criteria:**
- [x] All three entries have a real `summary` and README-sourced `notes`; `facts` reflects whatever
      the README actually supports, even if sparse
- [x] AsyncServerSide's source-derived code comment is removed now that it's README-sourced
- [x] Any fetch failure is flagged, not papered over — n/a, all three fetched cleanly (`main`, 200)

**Verification:**
- [x] `npm run lint` clean
- [ ] Manual: user reviews these 3 entries — this closes out the Content checkpoint (all 8 done)

**Dependencies:** Task 1

**Files likely touched:**
- `data/projects.ts` (edit)

**Estimated scope:** Small (1 file, 2 projects)

---

## Task 6: Static project grid ✅

**Description:** Build the non-accordion grid: a reusable `Tag` chip, a `ProjectCard` grid cell
(name/blurb/tags, `.blueprint`-styled, keyboard-focusable, numbered from array index), and a
`ProjectGrid` that renders one card per `data/projects.ts` entry in a responsive 3→2→1 column
layout. Wire it into `app/projects/page.tsx`, replacing the current placeholder. Only needs Task
1's mechanical fields — can be built before or in parallel with Tasks 2–5.

**Acceptance criteria:**
- [x] `/projects` renders all 8 real project cards (no more placeholder copy)
- [x] Grid is 3 columns → 2 at `max-width: 900px` → 1 at `max-width: 620px`
- [x] Each card is keyboard-focusable (`tabIndex=0`, `role="button"`) with a visible
      `focus-visible` ring, matching the existing `Button` focus-ring convention
- [x] No console errors/warnings in dev

**Verification:**
- [x] `npm run test` — new `app/projects/page.test.tsx` passes
- [x] `npm run lint` clean
- [x] Manual: real headless-Chromium render at 1280/899/700/619/428px (not just class
      inspection) — caught and fixed a Tailwind `max-[Npx]:` cascade-order issue in the process

**Dependencies:** Task 1

**Files likely touched:**
- `components/ui/Tag.tsx` (new)
- `components/projects/ProjectCard.tsx` (new)
- `components/projects/ProjectGrid.tsx` (new)
- `app/projects/page.tsx` (edit)
- `app/projects/page.test.tsx` (new)

**Estimated scope:** Medium (5 files)

---

## Task 7: Case-study panel ✅

**Description:** Add the click-to-expand case-study panel on top of the static grid: a
`ProjectPanel` component (two-column `.blueprint` split — summary/notes/repo-button left,
stack tags + facts `<dl>` right), single-select accordion state lifted into `ProjectGrid`
(select / swap / collapse-on-reselect / explicit Close), and the `sheet-in` entrance keyframe with
a `prefers-reduced-motion` guard in `app/globals.css`.

**Acceptance criteria:**
- [x] Clicking (or Enter/Space on) a focused card opens its panel below the grid
- [x] Selecting a different card swaps the panel content; selecting the same card again, or its
      "Close ×", collapses the panel
- [x] Panel entrance uses the `sheet-in` keyframe (opacity + translateY, ~0.28s) per DESIGN.md §3.4
- [x] `prefers-reduced-motion: reduce` renders the panel instantly, no animation
- [x] Selected card exposes `aria-expanded="true"`; panel region is reachable by keyboard
      (Tab order includes "Open on GitHub" and "Close ×") — required moving focus into the panel
      on open, since it renders after the whole grid (see notes below)
- [x] Panel collapses to 1 column at `max-width: 620px`

**Verification:**
- [x] `npm run test` — interaction tests cover open → swap → close → reopen (22/22 pass)
- [x] `npm run lint` clean
- [x] Manual: real headless-Chromium script (not just class/DOM inspection) — keyboard-only
      run-through, `prefers-reduced-motion: reduce` emulation, and 400px mobile width all verified

**Dependencies:** Task 6, Tasks 2–5

**Files likely touched:**
- `components/projects/ProjectPanel.tsx` (new)
- `components/projects/ProjectGrid.tsx` (edit — add selection state)
- `components/projects/ProjectCard.tsx` (edit — `selected`/`aria-expanded` prop)
- `app/globals.css` (edit — `sheet-in` keyframe + reduced-motion guard + `.is-selected` border)
- `app/projects/page.test.tsx` (edit — add interaction/keyboard tests)

**Bugs caught by manual verification (not the automated suite):**
1. Selected-card border stayed divider-gray instead of accent — Tailwind's `border-accent`
   utility lost to `.blueprint`'s unlayered CSS rule in `globals.css` (unlayered styles always
   beat `@layer utilities`, regardless of source order). Fixed with a dedicated `.is-selected`
   rule in `globals.css` instead of a utility class.
2. Keyboard users landed 6+ Tabs away from "Open on GitHub"/"Close ×" when an early card's panel
   was open, since the panel renders after the entire grid in DOM order. Fixed by moving focus
   into the panel (`tabIndex={-1}` + `.focus()` in a `useEffect`) whenever it opens or swaps.

**Estimated scope:** Medium (4 files)

---

## Task 8: Build + final review checkpoint

**Description:** Full verification pass against SPEC.md's Success Criteria — no new code expected,
just running the gates and fixing anything they surface.

**Acceptance criteria:**
- [ ] Every SPEC.md Success Criterion is met
- [ ] `/projects` is marked static in the `next build` output summary

**Verification:**
- [ ] `npm run verify` (format:check && lint && test) passes
- [ ] `npm run build` exits 0
- [ ] Manual: `npm run start` smoke test of `/projects`

**Dependencies:** Task 7

**Files likely touched:** None expected (fixes only, scoped to whatever the gates surface)

**Estimated scope:** XS
