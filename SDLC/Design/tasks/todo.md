# To-do: Project case-study as a modal popup

Full detail/rationale: [plan.md](plan.md)

## Phase 1: Foundation

- [x] Task 1: Remove the wide-layout split-panel logic
  - [x] Delete `isWideLayout`/`WIDE_QUERY`/matchMedia effect + before/after
        slicing branch from `ProjectGrid.tsx`
  - [x] Delete `compact` prop + its branch from `ProjectCard.tsx`
  - [x] Delete `describe("wide-layout split...")` (3 tests) from
        `app/projects/page.test.tsx`
  - [x] `npx vitest run app/projects/page.test.tsx` passes (19/19)
  - [x] `npm run lint` clean

**Checkpoint:** full suite green (68/68), lint clean, `npm run build`
succeeds. Not yet manually spot-checked in a browser — recommend a quick
`npm run dev` look before Task 2 starts, since Task 2 is the higher-risk
step. Changes are uncommitted, per this project's manual-commit preference.

## Phase 2: Core feature

- [x] Task 2: Convert `ProjectPanel` into a portal-rendered modal dialog
  - [x] Client-only mount guard + `createPortal(..., document.body)`
  - [x] `.dialog-backdrop` (fixed, blurred, dimmed, z-50, centers content) +
        `.dialog` card (`role="dialog"`, `aria-modal`, `aria-labelledby`,
        `max-h-[85vh] overflow-y-auto`, responsive width)
  - [x] Materialize-in CSS in `app/globals.css`, with
        `prefers-reduced-motion` and `prefers-reduced-transparency` guards
  - [x] Remove `scroll-mt-24` + the on-open `scrollIntoView` call (replaced
        with a callback-ref fix — see plan.md note on the mount-guard timing
        bug this surfaced)
  - [x] Update `getByRole("region", ...)` → `getByRole("dialog", ...)`
        across existing tests (name strings also dropped the " details"
        suffix now that the name comes from `aria-labelledby`)
  - [x] Replaced the "sibling after the grid" DOM-position test with one
        asserting the dialog isn't a descendant of the grid (portal-aware)
  - [x] Removed the "scrolls the panel into view when it opens" test;
        added "moves focus into the dialog when it opens",
        "wraps the dialog in a blurred backdrop overlay", and an
        `aria-modal="true"` assertion instead
  - [x] `npx vitest run app/projects/page.test.tsx` green (20/20)
  - [x] `npm run lint` clean, full suite 69/69, `npm run build` succeeds
        (`/projects` still static)
  - [ ] Manual: blur/dim renders correctly in light + dark, internal scroll
        works on a short viewport — **not verified this session**, a second
        local dev server conflicted with the one already running on :3000
        and no screenshot tool was available; recommend a quick manual look

**Checkpoint:** popup + blurred-background behavior fully working via
Close-×, per automated verification. Human review (including the manual
visual check above) recommended before Task 3.

## Phase 3: Dismiss interactions

- [x] Task 3: Outside-click, Escape, focus trap, focus restore, scroll lock
  - [x] Backdrop `onClick` closes only when `target === currentTarget`
  - [x] `window` `keydown` → `Escape` closes (listener cleaned up on unmount)
  - [x] Minimal Tab focus-trap inside the dialog
  - [x] Body scroll lock while open, restored on close
  - [x] Deleted `scrollToCard`; added `focusCard(id)` in `ProjectGrid.tsx`,
        wired into `handleClose` + the toggle-closed branch of `handleSelect`
  - [x] Rewrote the two remaining scroll-behavior tests as focus-restoration
        assertions (new "open/close focus restoration" describe block)
  - [x] New tests: outside-click closes / inside-click doesn't / Escape
        closes / focus returns to trigger card (×4 paths incl. toggle-close)
        / Tab wraps at both ends / body scroll locked+restored
  - [x] `npx vitest run app/projects/page.test.tsx` green (28/28)
  - [x] `npm run lint` clean (see plan.md note — caught and fixed a real
        lint error along the way), full suite 77/77, `npm run build` clean
  - [ ] Manual keyboard-only pass — **not verified this session**, same dev
        server constraint as Task 2

**Checkpoint:** all three close mechanisms verified via automated tests.
Full suite green. Manual keyboard pass still recommended before shipping.

## Phase 4: Verification

- [ ] Task 4: Final verification checkpoint
  - [ ] Manual pass at desktop + sub-620px widths, all three dismiss paths
  - [ ] Emulate `prefers-reduced-motion: reduce` and
        `prefers-reduced-transparency: reduce`
  - [ ] `npm run verify` clean
  - [ ] `npm run build` clean, `/projects` still static
  - [ ] Every acceptance criterion from Tasks 1–3 re-checked against the
        running app

**Checkpoint: Complete** — ready for human review / commit.

## Open questions (need your input before/while building)

1. Keep Escape-to-close + Tab focus-trap (standard for this pattern, but
   beyond the literal ask), or skip them for a leaner change?
2. Keep the `ProjectPanel.tsx` filename, or rename to `ProjectModal.tsx`?
3. OK with my default dialog sizing (`max-w-3xl`-ish, `max-h-[85vh]`
   internal scroll, near-full-width under 620px), or do you want something
   different?
