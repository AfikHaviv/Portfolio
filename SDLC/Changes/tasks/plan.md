# Implementation Plan: Nav/IA cleanup + case-study panel fidelity pass

## Overview

Four changes from `SDLC/Changes/SPEC.md`, broken into two independent clusters plus one
sequential chain. Cluster A (nav/IA cleanup, stack-data accuracy, card label + selected-state
styling) has no internal dependencies and can be done in any order, even in parallel. Cluster B
(the case-study panel rewrite) is a strict dependency chain — the grid must stop treating the panel
as a sidebar before the panel itself can be rebuilt as a two-column full-width block, and the
notes/stack/register polish builds on that same skeleton. A ninth item — sourcing the real
per-project `summary` copy — is content, not code, and is explicitly gated on the user per the
spec's "Ask first" boundary; it's listed last and stays blocked until they provide it.

## Architecture Decisions

- **Grid-before-panel ordering.** `ProjectGrid`'s layout change (panel moves below the grid,
  full-width, grid stops shrinking to `grid-cols-2`) lands *before* `ProjectPanel`'s internal
  rewrite, because the two-column split inside the panel only makes sense once the panel has a
  full-width container to split. Building the panel's two-column internals against the old 520px
  sidebar width would mean redoing the layout math twice.
- **Panel rewrite split into two tasks, not one.** "Rewrite `ProjectPanel`" fails the ≤3-bullet
  acceptance-criteria test from `planning-and-task-breakdown` — it's five distinct visual concerns
  (header row, two-column split, notes rows, button color, tag color, register dividers). Splitting
  into "skeleton" (two-column layout + header row) and "content polish" (notes/button/tags/dividers)
  keeps each task independently verifiable and keeps `git diff`s reviewable.
- **`.is-selected` background tint ships with the card task, not a separate CSS task.** It's a
  one-selector CSS change consumed by exactly one component (`ProjectCard`) — no reason to split it
  from the task that adds the card's open-state label, since both are "make the card reflect
  selection state correctly."
- **No task touches `data/projects.ts`'s `summary` field.** Per the spec's confirmed boundary, that
  content comes from the user per-project, requested when Task 9 comes up — not before.

## Task List

### Phase 1: Independent cleanup (parallelizable, any order)

- [x] Task 1: Nav/IA cleanup — drop `/about`, trim `navLinks`, add "Get in touch" button
- [x] Task 2: Expand `stack[]` to the full tech list for all 8 projects
- [x] Task 3: Add an accent-colored `Tag` variant
- [x] Task 4: `ProjectCard` open-state label + selected-state background tint

### Checkpoint: Phase 1 ✅
- [x] `npm run test` + `npm run lint` pass (`npm run format:check` skipped repo-wide — pre-existing
      CRLF issue, unrelated to this work, noted in Task 1)
- [x] `/about` 404s, NavBar has no "About"/"Contact" text links, shows a filled "Get in touch" button
- [x] Every project's `stack` array is longer than its `tags` array (enforced by a new regression
      test in `data/projects.test.ts`)
- [x] Cards show "Open case study →" / "Sheet open →" when selected, and the selected card has a
      visibly tinted background, not just a border change

### Phase 2: Case-study panel rewrite (sequential — each task builds on the last)

- [x] Task 5: `ProjectGrid` — panel moves below the grid; grid column count no longer shifts on
      selection; `num`/`total` threaded into `ProjectPanel`
- [x] Task 6: `ProjectPanel` — two-column layout + header row (title / "SHEET 0X OF 0Y" / visible
      "Close ×" / divider)
- [x] Task 7: `ProjectPanel` — notes-as-rows, primary GitHub button, accent stack tags, Register
      row dividers

### Checkpoint: Phase 2 ✅
- [x] `npm run test` + `npm run lint` pass
- [x] `npm run build` exits 0, all remaining routes (`/`, `/projects`, `/experience`, `/contact`)
      marked static
- [x] Manual check via chrome-devtools MCP: opened panels at 1400px (two-column) and 600px
      (collapses to one column), confirmed against the reference screenshot
- [x] Reviewed with human before Task 9

### Phase 3: Content ✅

- [x] Task 9: Sourced and applied the real card copy for each of the 8 projects — turned out to be
      `blurb` (pre-click card text), not `summary` (post-click panel text) as originally assumed;
      see Task 9 in `todo.md` for the correction

### Unplanned additions (requested mid-flow, outside the original 9 tasks)

- Grouped NavBar's nav links next to the "Get in touch" button and widened the nav container
  (`max-w-3xl` → `max-w-4xl`).
- Smooth scroll-down-to-panel on open / scroll-up-to-card on close, respecting
  `prefers-reduced-motion`. Caught and fixed two real bugs along the way: a `color-mix()` value
  Turbopack's CSS pipeline silently dropped, and a sticky-header collision that made the panel's
  Close button unclickable after the scroll landed.
- Removed a duplicate close icon (X icon + a redundant "×" in the visible text) introduced by
  Task 6.
- Reverted the grid from 4 columns back to 3 per row (matches DESIGN.md's original spec), with
  bigger card padding and larger title/blurb/number text to match.
- Reworked how the panel opens at the wide (3-column) breakpoint: instead of always appending
  full-width below the whole grid, the grid now splits around the selected card — projects before
  it keep their own grid above, the selected card goes compact and sits beside its panel (same row,
  1/3 + 2/3 split), and projects after it form their own grid below. Below the 3-column breakpoint,
  it falls back to the original full-width-below-the-grid behavior (confirmed no room for a
  side-by-side split there). New `useState`/`useEffect` + `window.matchMedia` in `ProjectGrid` to
  detect the breakpoint in JS (needed because the two layouts require genuinely different DOM
  structure, not just different CSS) — added a matching `matchMedia` stub to `vitest.setup.ts`
  (jsdom doesn't implement it, same gap as `scrollIntoView` earlier), defaulting to "narrow" so
  the whole existing test suite kept passing unchanged, with the new split behavior covered by a
  separate test block that overrides the stub.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Rewriting `ProjectGrid`'s layout breaks the existing "grid-cols shifts on selection" test in a way that masks a real regression rather than an intentional behavior change | Medium | Task 5's acceptance criteria explicitly names the old assertion as wrong-per-spec and requires replacing it, not deleting it silently — the new assertion must still prove the grid renders at the right column count |
| Two-task split of the panel rewrite (Task 6 → 7) leaves the panel in a visibly half-finished state between commits if `/build` stops mid-plan | Low | Each task's acceptance criteria describes a coherent, non-broken intermediate state (Task 6 alone: correct shell + header, old single-column content still inside it); no task should leave `npm run verify` failing |
| Expanding `stack[]` (Task 2) drifts into inventing technologies not actually used, if done carelessly | Medium | Boundary explicitly restricts sourcing to each project's own existing `summary`/`notes`/`facts` text already in the file — no external research, no new facts |
| Task 9 (summary content) blocks final visual sign-off on the panel's left column indefinitely if not surfaced clearly | Low | Called out as its own Phase 3, explicitly gated — Phase 1 and 2 checkpoints don't depend on it |

## Open Questions

Carried from `SDLC/Changes/SPEC.md`:
- Exact card label copy ("Open case study →" / "Sheet open →") — read off the reference screenshot,
  confirm at Task 4 implementation time if pixel-exact wording matters.
- Per-project `summary` text — Task 9, blocked on the user.
