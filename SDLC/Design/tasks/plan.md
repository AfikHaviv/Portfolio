# Implementation Plan: Project case-study as a modal popup

Source: user request on the `Design` branch — replace the current inline/split
case-study panel with a popup that appears on top of the page, over a blurred
background, dismissible via an outside click or the "Close ×" control.

## Overview

Today, clicking a project card expands `ProjectPanel` **inline** below (or, above
780px, beside) the grid — `ProjectGrid` reflows the whole layout to make room
(`isWideLayout` split, a `compact` card variant, before/after slicing). We're
replacing that with a **centered modal dialog**: the grid never reflows, the
panel instead renders as a fixed overlay above a blurred/dimmed backdrop, and
closes via the existing Close button, a new click-outside-the-dialog handler,
or Escape. This is a pure interaction/presentation change — no project data,
copy, or content model changes.

## Read-only investigation findings

- `ProjectGrid.tsx` currently owns two responsibilities that are about to
  split apart: (1) `selectedId` state / open-close logic (**stays**), and (2)
  `isWideLayout` responsive-split layout logic — `WIDE_QUERY` matchMedia,
  before/after project slicing, compact-card rendering (**goes away
  entirely** — a modal doesn't need the grid to make room for it).
- `ProjectPanel.tsx` is currently `role="region"` with `scrollIntoView`-based
  "bring the panel/card into view" behavior. A modal is always in the
  viewport by construction, so that scroll choreography is replaced by
  focus management (move focus in on open, return it to the trigger card on
  close) — the more correct pattern for a real dialog per WAI-ARIA APG.
- `app/projects/page.test.tsx` has ~20 tests. Roughly a third of them
  (`describe("wide-layout split...")`, 3 tests, and
  `describe("open/close scroll behavior")`, 3 tests) test behavior this
  change deletes outright and must be removed/replaced, not left red.
- DESIGN.md documents `.dialog-backdrop` + `.dialog` CSS classes from the
  original Industry design-system stylesheet as **"not used"** anywhere yet.
  Reusing those names for the new backdrop/dialog CSS keeps this change
  aligned with the design system's existing (if previously unbuilt) vocabulary
  instead of inventing new naming.
- The app already has one precedent for a fixed-position, portal-free overlay
  pattern to build on for consistency: NavBar's translucent
  `bg-background/90 backdrop-blur` sticky header (`z-40`). The new modal
  should sit above it (`z-50`) and reuse the same blur idiom for the backdrop.
- Every project card already carries a stable DOM id (`id={\`project-${project.id}\`}`),
  currently used by `ProjectGrid`'s `scrollToCard` helper. That id can be
  reused for focus restoration (`document.getElementById(...)?.focus()`)
  instead — no new ref-tracking plumbing needed between `ProjectGrid` and
  `ProjectCard`.

## Architecture decisions

- **Portal, not in-place fixed positioning.** `ProjectPanel` renders through
  `createPortal(..., document.body)` so it visually escapes the grid, the
  page's scroll container, and any stacking-context surprises, and reliably
  layers above the sticky `NavBar`. Portals need a client-only mount guard
  (a `useState`+`useEffect` "mounted" flag) since `document` doesn't exist
  during SSR — standard, no new dependency (`react-dom`'s `createPortal` is
  already available).
- **Outside-click detection via `event.target === event.currentTarget` on the
  backdrop**, not a document-level "click outside the ref" listener. Simpler,
  no extra effect/cleanup, and avoids the classic footgun of needing
  `stopPropagation()` on the dialog card (which can interfere with anything
  else listening at the document level later).
- **Focus restoration reuses the existing `project-${id}` element id** instead
  of adding a ref-map between `ProjectGrid` and `ProjectCard`. `scrollToCard`
  (scroll-based) is deleted; a `focusCard(id)` helper (focus-based) replaces
  it at both call sites (`handleClose`, and the "click the same card again to
  collapse" branch of `handleSelect`).
- **A minimal hand-rolled Tab focus-trap**, not a new dependency (no
  `focus-trap-react`/Radix/Headless UI). ~15-20 lines: on `Tab`/`Shift+Tab`
  inside the dialog, query focusable descendants and wrap at the boundary.
  Consistent with the codebase's existing "hand-roll small interactive
  behavior" convention (see `lib/cn.ts`'s doc comment, the hand-rolled mobile
  nav collapse, etc.).
- **Body scroll lock while open** (`document.body.style.overflow = "hidden"`,
  restored on close/unmount) — necessary now that the dismiss model is
  outside-click/Escape rather than "scroll away," and standard for this
  pattern.
- **Backdrop tint via `color-mix(in srgb, var(--color-foreground) 45%, transparent)`**,
  not a hardcoded black — matches how `--divider` is already computed and
  stays theme-correct across the OS light/dark toggle with zero extra work.
- **Respect `prefers-reduced-motion` and `prefers-reduced-transparency`**,
  matching the pattern already established elsewhere in this codebase (see
  `.sheet-in`'s reduced-motion guard, NavBar's mobile-menu collapse): reduced
  motion drops the scale/slide entrance to a plain opacity cross-fade;
  reduced transparency raises the backdrop's opacity and drops the blur.
- **Keep the panel's existing two-column content layout** (`grid-cols-2` /
  `max-[620px]:grid-cols-1` for summary+notes vs. stack+facts) unchanged
  inside the new dialog card — only the outer wrapper (region → dialog,
  inline → portal+backdrop+centered) changes, minimizing unrelated diff.
- **Filename stays `ProjectPanel.tsx`.** Renaming to e.g. `ProjectModal.tsx`
  would ripple through imports for a cosmetic gain; flagged as an open
  question below in case the user disagrees.
- **`aria-expanded` on the trigger card is left as-is**, even though
  `aria-haspopup="dialog"` is arguably more semantically correct for "this
  button opens a dialog." Changing it would touch ~10 existing test
  assertions for an a11y nuance the user didn't ask about — flagged as an
  open question rather than bundled into this change silently.

## Dependency graph

```
Task 1: Strip wide-layout split logic (ProjectGrid, ProjectCard)
    │   — pure removal; panel still renders inline, unchanged, after this task
    │
    └── Task 2: Convert ProjectPanel into a portal-rendered modal dialog
            (backdrop blur/dim, centered card, role="dialog", materialize-in
            animation, reduced-motion/reduced-transparency CSS)
            │
            └── Task 3: Dismiss interactions — outside-click, Escape,
                    focus trap, focus restore, body scroll lock
                    │
                    └── Task 4: Verification checkpoint (manual + automated)
```

Sequenced this way (rather than doing the removal and the modal conversion in
one diff) so each step is independently low-risk and reviewable: Task 1 is a
mechanical deletion with an obvious "did I break anything" check; Task 2 is
the highest-risk step (new rendering model) and lands on an already-clean,
already-green baseline; Task 3 adds the remaining interaction surface the
user explicitly asked for (outside-click) plus the accessibility behavior a
real modal needs to not regress keyboard/focus UX.

## Task List

### Phase 1: Foundation

- [x] **Task 1: Remove the wide-layout split-panel logic**
  - Delete `isWideLayout` state, the `WIDE_QUERY` matchMedia effect, and the
    entire before/after-slicing render branch from `ProjectGrid.tsx` — the
    grid always renders its single, un-split `grid-cols-3` branch regardless
    of selection.
  - Delete the `compact` prop and its conditional rendering branch from
    `ProjectCard.tsx`.
  - Delete `describe("wide-layout split (card moves next to the panel)")`
    (3 tests) from `app/projects/page.test.tsx` — that behavior no longer
    exists.
  - Leave `scrollToCard`/`scrollIntoView` behavior untouched for now (still
    correct: the panel still renders inline directly below the grid at the
    end of this task — Task 2 is what turns it into a modal).

  **Acceptance criteria:**
  - [ ] The grid renders 3→2→1 columns purely from viewport width, with no
        layout change tied to `selectedId` at any width.
  - [ ] `ProjectCardProps` no longer has a `compact` field.
  - [ ] No reference to `isWideLayout`, `WIDE_QUERY`, or `compact` remains in
        either file.

  **Verification:**
  - [x] `npx vitest run app/projects/page.test.tsx` — 19/19 pass (also
        removed the now-unused `beforeEach` import).
  - [x] `npm run lint` clean; full suite 68/68; `npm run build` succeeds.

  **Dependencies:** None.

  **Files likely touched:**
  - `components/projects/ProjectGrid.tsx`
  - `components/projects/ProjectCard.tsx`
  - `app/projects/page.test.tsx`

  **Estimated scope:** Small (3 files, pure deletion).

### Checkpoint: Foundation

- [ ] Full test suite green, lint clean.
- [ ] Manual spot-check: opening/closing a project still works exactly as
      before this task (inline panel, no visual regression) — confirms the
      deletion was truly behavior-neutral before the riskier rewrite starts.

### Phase 2: Core feature

- [x] **Task 2: Convert `ProjectPanel` into a portal-rendered modal dialog**
  - Add a client-only "mounted" guard; render everything below through
    `createPortal(..., document.body)`.
  - Wrap the existing panel markup in a `.dialog-backdrop` (`fixed inset-0
    z-50`, `backdrop-filter: blur(8px)`, `color-mix`-based dim tint per the
    Architecture Decisions, flex-centers its child) containing a `.dialog`
    card (existing panel content, `role="dialog"`, `aria-modal="true"`,
    `aria-labelledby` pointing at the project-name `h3`'s `id`, `max-h-[85vh]
    overflow-y-auto`, responsive `max-w-*` on desktop / near-full-width with
    margin on mobile).
  - Add materialize-in CSS to `app/globals.css`: backdrop opacity fade,
    dialog card scale+opacity (or reuse the existing `sheet-in` translateY
    treatment) — both gated by `prefers-reduced-motion` (opacity-only) and
    `prefers-reduced-transparency` (raise backdrop opacity, drop blur).
  - Remove `scroll-mt-24` and the `panelRef.current?.scrollIntoView(...)`
    call (redundant once the dialog is always in-viewport by construction);
    keep the existing `panelRef.current?.focus({ preventScroll: true })`
    on-open focus move.
  - Update every existing test that queries `getByRole("region", { name:
    ... })` for the panel to `getByRole("dialog", { name: ... })`.
  - Remove/replace the DOM-position test ("renders the panel as a sibling
    after the grid, not beside it") — no longer meaningful once the panel is
    portaled to `document.body`; replace with an assertion that the dialog
    is not a descendant of the grid container.
  - Remove the "scrolls the panel into view when it opens" test (dead the
    moment the `scrollIntoView`-on-open call is deleted).

  **Acceptance criteria:**
  - [ ] Clicking a card shows its details centered on screen, over a visibly
        blurred and dimmed page background.
  - [ ] The rest of the page (grid, nav, footer) is visually blurred but
        still faintly visible behind the dialog, in both OS light and dark
        themes.
  - [ ] Close-× still closes it; selecting a different card still swaps the
        open dialog's content; re-clicking the same (now-open) card's
        trigger still closes it.
  - [ ] Under `prefers-reduced-motion: reduce`, the dialog appears/disappears
        as a plain cross-fade with no scale/slide.

  **Verification:**
  - [x] `npx vitest run app/projects/page.test.tsx` — 20/20 pass (2 tests
        replaced/removed, 3 new ones added: focus-on-open, backdrop class,
        `aria-modal`).
  - [x] `npm run lint` clean; full suite 69/69; `npm run build` succeeds,
        `/projects` still marked static.
  - [ ] Manual: `npm run dev`, open a project, confirm blur renders in both
        light/dark and that the dialog scrolls internally on a short
        viewport — **not done this session** (a second local dev server
        instance conflicted with the one already running on port 3000, and
        no screenshot tool was connected). Recommended before Task 3.

  **Implementation note (found during this task, not anticipated in
  planning):** the client-only mount guard (`useState`+`useEffect`) needed
  for the portal creates a timing trap for the existing focus-on-open
  effect — a plain `useEffect(() => panelRef.current?.focus(...), [])` is
  tied to the component's own mount, which happens one render *before* the
  portal (and thus `panelRef.current`) actually exists, so it would fire
  once, too early, and never again. Fixed by using a **callback ref**
  instead of `useRef` + a second effect: it fires exactly when the dialog
  node is attached, on whichever render that happens, while still leaving
  `panelRef.current` populated for Task 3's outside-click/focus-trap logic.
  Caught by a new test (`moves focus into the dialog when it opens`) added
  as part of this task rather than left as a latent bug.

  **Dependencies:** Task 1.

  **Files likely touched:**
  - `components/projects/ProjectPanel.tsx`
  - `app/globals.css`
  - `app/projects/page.test.tsx`

  **Estimated scope:** Medium (3 files, new rendering model).

### Checkpoint: Core feature

- [ ] Popup + blurred-background behavior (the primary ask) is fully working
      end to end via the Close-× path.
- [ ] `npm run test` + `npm run lint` pass.
- [ ] Human review before adding the remaining dismiss interactions.

### Phase 3: Dismiss interactions

- [x] **Task 3: Outside-click, Escape, focus trap, focus restore, scroll lock**
  - Backdrop `onClick`: call `onClose` only when `event.target ===
    event.currentTarget` (click landed on the scrim itself).
  - `window` `keydown` listener while the dialog is mounted: `Escape` calls
    `onClose`; cleaned up on unmount.
  - Minimal Tab focus-trap: on `Tab`/`Shift+Tab` within the dialog, query
    focusable descendants and wrap focus at the first/last element instead
    of letting it escape into the blurred background.
  - Body scroll lock: set `document.body.style.overflow = "hidden"` while a
    project is selected; restore the previous value on close/unmount.
  - In `ProjectGrid.tsx`: delete `scrollToCard`; add a small `focusCard(id)`
    helper (`document.getElementById(\`project-${id}\`)?.focus()`) and call
    it from both `handleClose` and the toggle-closed branch of
    `handleSelect`, replacing the old `scrollToCard` calls.
  - Rewrite the remaining two "open/close scroll behavior" tests
    (`scrolls back to the card when closed via Close`, `...when collapsed by
    re-clicking`) as focus-restoration assertions (`expect(card
    ).toHaveFocus()`), dropping the `scrollIntoView` spy.
  - New tests: backdrop click closes the dialog; a click inside the dialog
    (e.g. on the summary paragraph) does not close it; `Escape` closes it;
    focus lands on the trigger card after each of the three close paths;
    `Tab` from the last focusable element wraps to the first (and
    `Shift+Tab` from the first wraps to the last); `document.body.style
    .overflow` is `"hidden"` while open and cleared after close.

  **Acceptance criteria:**
  - [ ] Clicking anywhere outside the dialog card closes it; clicking inside
        it never does.
  - [ ] `Escape` closes the open dialog.
  - [ ] Keyboard focus cannot leave the dialog (via Tab) while it's open.
  - [ ] Closing by any of the three methods returns keyboard focus to the
        card that opened it.
  - [ ] The page behind the dialog cannot be scrolled while it's open.

  **Verification:**
  - [x] `npx vitest run app/projects/page.test.tsx` — 28/28 pass (2 tests
        rewritten as focus assertions, 6 new: outside-click closes,
        inside-click doesn't, Escape closes, Tab wraps both directions,
        scroll lock, plus 2 more focus-restoration paths for outside-click
        and Escape beyond the original Close-button/re-click pair).
  - [x] `npm run lint` clean; full suite 77/77; `npm run build` clean.
  - [ ] Manual keyboard-only pass: Tab to a card → Enter opens it → Tab
        cycles only within the dialog → Escape closes it → focus is visibly
        back on the card. **Not done this session** — same dev-server/
        screenshot-tool constraint noted in Task 2; recommended before
        shipping.

  **Implementation note (found during this task, not anticipated in
  planning):** adding this task's effects triggered
  `react-hooks/set-state-in-effect` on Task 2's `useState`+`useEffect`
  mount-guard (`setState` called synchronously inside an effect body).
  Replaced it with `useSyncExternalStore` (`getServerSnapshot` → `false`,
  `getSnapshot` → `true`, permanent no-op `subscribe`) — the same
  server/client split without the flagged pattern, and one fewer hook pair.
  No behavior or test changes resulted; caught purely by `npm run lint`.

  **Dependencies:** Task 2.

  **Files likely touched:**
  - `components/projects/ProjectPanel.tsx`
  - `components/projects/ProjectGrid.tsx`
  - `app/projects/page.test.tsx`

  **Estimated scope:** Medium (3 files, several small self-contained
  behaviors).

### Checkpoint: Dismiss interactions

- [ ] All three close mechanisms (×, outside-click, Escape) verified
      manually, not just via automated tests.
- [ ] Full test suite green.

### Phase 4: Verification

- [ ] **Task 4: Final verification checkpoint**
  - `npm run dev` manual pass: open/close via all three dismiss paths at a
    desktop width and a sub-620px width; confirm the two-column → one-column
    content collapse still works inside the dialog.
  - Emulate `prefers-reduced-motion: reduce` (instant cross-fade, no
    scale/slide) and `prefers-reduced-transparency: reduce` (solid-ish
    backdrop, blur dropped) in devtools.
  - `npm run verify` and `npm run build` both clean.
  - Re-check every acceptance criterion from Tasks 1–3 against the running
    app.

  **Acceptance criteria:**
  - [ ] Every acceptance criterion in Tasks 1–3 holds when exercised by hand,
        not just by the automated suite.

  **Verification:**
  - [ ] `npm run verify` green.
  - [ ] `npm run build` succeeds; `/projects` still static in the route
        summary.

  **Dependencies:** Tasks 1–3.

  **Files likely touched:** None (verification only).

  **Estimated scope:** Small.

### Checkpoint: Complete

- [ ] All acceptance criteria met.
- [ ] Ready for human review / commit.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Portal renders `document.body` during SSR, where `document` is undefined | High (crash) | Client-only "mounted" guard before calling `createPortal`; standard pattern, no library |
| Backdrop click-outside conflicts with text selection (mouse-down inside dialog, mouse-up outside) | Low–Med (accidental close) | `target === currentTarget` check only fires on a genuine click that both started and ended on the scrim; drag-selections that release over the scrim are an edge case, acceptable given how rare it is on this content |
| Hand-rolled Tab focus-trap misses an edge case (e.g., dialog momentarily has zero focusable elements) | Low | Panel always contains at least the Close button and the "Open on GitHub" link, so the focusable set is never empty; covered by Task 3's trap tests |
| `prefers-reduced-motion`/`prefers-reduced-transparency` CSS isn't meaningfully testable in jsdom | Low | Same gap the existing `sheet-in` animation already has — mitigated the same way, via the manual Task 4 devtools emulation pass |
| z-index conflict with the sticky `NavBar` (`z-40`) | Low | Backdrop explicitly set to `z-50`; portal to `document.body` also sidesteps any stacking-context surprises from the page's own containers |
| Rewriting ~10 existing `getByRole("region", ...)` assertions to `"dialog"` in one task creates a large single diff in `page.test.tsx` | Low | Mechanical, one-for-one rename with no new logic — flagged here so it isn't mistaken for scope creep during review |

## Open questions

1. **Escape-to-close and the Tab focus-trap weren't explicitly requested.**
   They're included as standard behavior for "a popup with a blurred
   background" (WAI-ARIA APG dialog pattern), but they are additional scope
   beyond the literal ask (outside-click + Close-×). Say the word if you'd
   rather ship a leaner version without them.
2. **`ProjectPanel.tsx` keeps its filename** rather than becoming e.g.
   `ProjectModal.tsx` — flag if you'd prefer the rename for clarity despite
   the extra import-touching diff.
3. **Dialog sizing is my judgment call** (`max-w-3xl`-ish on desktop,
   `max-h-[85vh]` with internal scroll, near-full-width with margin below
   620px) — no spec value was given; easy to adjust once you see it running.
