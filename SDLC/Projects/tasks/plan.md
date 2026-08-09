# Implementation Plan: Projects Section (Industry redesign)

Source spec: [SDLC/Projects/SPEC.md](../SPEC.md)

## Overview

Replace the "coming soon" `/projects` placeholder with a data-backed grid of 8 real projects and
a click-to-expand case-study panel, styled in the already-partially-implemented "Industry" design
system. Work proceeds bottom-up: data structure first, then content (in small reviewable batches),
then UI (static grid, then the interactive panel on top of it).

## Corrections found during planning (vs. SPEC.md)

Read-only investigation of the current codebase, plus a review pass on the original task
breakdown, surfaced three spec/plan adjustments — noting them here rather than silently deviating:

1. **No `.reveal`/`prefers-reduced-motion` pattern exists to copy.** SPEC.md's panel-animation
   section says to match "the existing `.reveal` pattern in `app/globals.css`" — that pattern (and
   `components/motion/FadeIn.tsx`) doesn't exist in the current tree. It was evidently dropped in
   the Industry redesign along with `ThemeToggle`. The panel task adds the `sheet-in` keyframe and
   its `prefers-reduced-motion` guard from scratch, CSS-only, no new dependency.
2. **No `.tag` or `.table` CSS classes exist** (`app/globals.css` currently defines only color
   tokens and `.blueprint`). DESIGN.md's component table describes these as part of the source
   "Industry" stylesheet, but the redesign commit only ported tokens/fonts/`.blueprint` — buttons
   and other components are styled with inline Tailwind utilities instead (see `Button.tsx`). This
   plan follows that established pattern: tags and the facts table are built with Tailwind
   utilities in new components, not new global CSS classes. Resolves SPEC.md's open question #3.
3. **`num` is derived, not stored.** The original `Project` interface stored `num: "01".."08"` —
   pure array-index display data that could drift from actual position if entries are reordered.
   SPEC.md's Content Model has been updated to drop it; `num` is now computed from index at render
   time (`String(index + 1).padStart(2, "0")`).

## Task 1 restructure (post-review)

The original single "build the data layer" task bundled two very different kinds of work: fast,
low-risk mechanical fields (id/year/name/blurb/tags/stack/repo — all already known from DESIGN.md)
and open-ended README research + summarization for 8 unrelated repos. Bundling them meant no
per-project checkpoint — a bad summary for one project would've been buried in an 8-entry diff, and
README-derived copy risked drifting from DESIGN.md's established "technical drawing set" voice
without an incremental review catching it early.

Split into:
- **Task 1** builds only the structure: interfaces + all 8 entries populated with mechanical
  fields, `notes`/`facts` left as empty arrays. No network calls.
- **Tasks 2–5** fill in `notes`/`facts` for 2 projects at a time (4 batches), each independently
  reviewable before moving to the next pair.

This also unlocks parallelization: the static grid (originally Task 2, now Task 6) only reads
mechanical fields, so it can be built any time after Task 1 — it does not need to wait for Tasks
2–5. The tradeoff is more review round-trips (4 content checkpoints instead of 1); accepted as
worth it for catching a bad summary or a strained/fabricated "fact" before it's committed.

## Architecture Decisions

- **New `components/ui/Tag.tsx`.** Used in two places (`ProjectCard`'s short tag list and
  `ProjectPanel`'s full stack list) — reused enough to justify a small shared component rather than
  duplicating the chip markup, consistent with the existing `Button`/`Section` component pattern.
- **`ProjectGrid` owns selection state.** A single `selectedId: string | null` (React `useState`)
  is the source of truth for the accordion. `ProjectCard` is presentational (`selected`,
  `onSelect` props); `ProjectPanel` is presentational (`project`, `onClose` props).
- **Facts table as a styled `<dl>`**, not a new `.table` global class (correction #2) — smaller
  footprint, matches the Tailwind-first component styling already used elsewhere.
- **No new npm dependency** for the `sheet-in` entrance animation — a CSS `@keyframes` block plus a
  `prefers-reduced-motion` override in `app/globals.css`, matching how `.blueprint` is already
  hand-rolled there.
- **`num` computed from array index**, not stored (correction #3).
- **Tests stay page-level**, matching the existing convention (`app/page.test.tsx`,
  `app/contact/page.test.tsx` — no `components/**/*.test.tsx` files exist in this repo).
  `app/projects/page.test.tsx` exercises `ProjectGrid`/`ProjectCard`/`ProjectPanel` through the
  rendered page rather than via isolated component tests.

## Dependency Graph

```
data/projects.ts — Task 1: Project/ProjectFact interfaces + 8 entries
(mechanical fields only: id/year/name/blurb/tags/stack/repo; notes/facts start as [])
    │
    ├── Tasks 2–5: fill notes[]/facts[], 2 projects per task
    │       (01–02, 03–04, 05–06, 07–08 — independently reviewable, no UI dependency)
    │
    └── components/ui/Tag.tsx
            │
            └── components/projects/ProjectCard.tsx
                    (grid cell: name/blurb/tags; num computed from array index)
                    │
                    └── components/projects/ProjectGrid.tsx — Task 6
                            ("use client", owns selectedId, static grid only)
                            │
                            ├── components/projects/ProjectPanel.tsx — Task 7
                            │       (needs summary/notes/facts → depends on Tasks 2–5 too)
                            │
                            └── app/projects/page.tsx → app/projects/page.test.tsx

app/globals.css: `sheet-in` keyframe + `prefers-reduced-motion` guard — also Task 7
```

Task 6 (static grid) depends only on Task 1. Task 7 (panel) depends on Task 6 **and** Tasks 2–5.

## Task List

### Phase 1: Foundation

- [x] **Task 1: Project data structure** — interfaces + 8 mechanical entries, no content research

### Checkpoint: Foundation

- [x] `data/projects.ts` type-checks (`npm run lint` clean)
- [x] All 8 `repo` URLs verified reachable
- [x] User has reviewed the mechanical fields before content or UI work begins

### Phase 2: Content (2 projects per task)

- [x] **Task 2:** Content — Stock Intelligence, AWS Order Management (01–02)
- [x] **Task 3:** Content — RespiNet, DermaSense (03–04)
- [x] **Task 4:** Content — Steam Game RAG Search (05); AsyncServerSide (06) was drafted here from
      source (no README existed yet) and later redone in Task 5 once a real README was added
- [x] **Task 5:** Content — AsyncServerSide redo (06), Algorithms Visualizer, Connect Four (07–08)

### Checkpoint: Content

- [x] All 8 entries have real, README-sourced `notes`/`facts`; each batch was reviewed before the
      next started
- [x] Any project whose README couldn't be fetched was flagged, not silently placeholder-filled
      (AsyncServerSide in Task 4 — sourced from `package.json`/route files instead, later
      superseded once its README existed)

### Phase 3: UI

- [x] **Task 6: Static project grid** — `Tag`, `ProjectCard`, `ProjectGrid` (non-accordion),
      wire into `app/projects/page.tsx`, base render tests. *(Built right after Task 1, in
      parallel with the Content phase, as anticipated below.)*
- [x] **Task 7: Case-study panel** — `ProjectPanel`, accordion state in `ProjectGrid`, `sheet-in`
      keyframe + reduced-motion guard, expanded interaction/keyboard tests. Verification caught
      two real bugs beyond what the automated suite could see: an unlayered-CSS-vs-Tailwind-layer
      cascade issue hiding the selected-card accent border, and a keyboard-reachability issue
      (panel is 6+ Tabs away from an early card without moving focus into it on open). Both fixed.

### Checkpoint: Core Feature

- [x] `npm run dev` manual pass: 3→2→1 column grid at 900px/620px, panel column collapse at 620px
- [x] Emulate `prefers-reduced-motion: reduce` — panel appears instantly, no `sheet-in` animation
- [x] Keyboard-only pass: Tab to a cell, Enter/Space opens the panel, Tab reaches "Open on GitHub"
      and "Close ×", panel closes and focus doesn't get lost
- [x] `npm run test` + `npm run lint` pass (format:check has pre-existing repo-wide CRLF/LF drift
      unrelated to this feature — see Task 6's notes; `npm run verify` will surface it again in
      Task 8)

### Phase 4: Verification

- [ ] **Task 8: Build + final review checkpoint** — `npm run build` (confirm `/projects` marked
      static), re-check every SPEC.md Success Criterion, human review

### Checkpoint: Complete

- [ ] All SPEC.md Success Criteria met
- [ ] Ready for review / commit

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| A repo's README fetch fails (renamed, private, sparse, or default branch isn't `main`) | Med — blocks accurate `notes`/`facts` for that entry | Fetch via `raw.githubusercontent.com/<owner>/<repo>/<branch>/README.md`, trying `main` then `master`; if both fail, draft notes from DESIGN.md's existing blurb/tags as a clearly-flagged placeholder and call it out in that batch's summary rather than silently guessing |
| Some READMEs don't state concrete numbers (non-ML projects like Connect Four, Algorithms Visualizer) | Low | `facts` is allowed to be 2 entries instead of 4 per SPEC.md — never fabricate a stat |
| README-derived copy drifts from DESIGN.md's "technical drawing set" voice | Low–Med | Now caught per-batch (2 projects at a time) instead of across all 8 at once — smaller surface to review and correct before it compounds |
| `sheet-in` animation built without prior art (correction #1) risks inconsistent motion feel vs. rest of the app | Low | Keep it simple: opacity + translateY, ~0.28s, matching the *documented* mockup timing in DESIGN.md §3.4 exactly, so there's an external reference even without local prior art |
| Single-select accordion state bugs (stale panel content on rapid swap clicks) | Low | Covered explicitly by Task 7's interaction tests: open → swap → close → reopen sequence |

## Open Questions

None blocking. Each content task (2–5) should be reviewed before the next starts, per the Content
checkpoint — this is where a bad summary or a strained "fact" is cheapest to catch.
