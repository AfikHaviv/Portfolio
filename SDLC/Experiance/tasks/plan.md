# Implementation Plan: `/experience` page

Source spec: [SDLC/Experiance/SPEC.md](../SPEC.md)

## Overview

Replace the "coming soon" `/experience` placeholder with a content-complete page: a "Record"
stats block (fixed at the top), a 2-tab toggle ("Experience" / "Education & Skills") switching
between a work+military timeline and an education entry + full Skills & Tools grid, and a working
"Download Resume (PDF)" callout. Content is sourced from `Afik_Haviv_Resume.pdf` plus two direct
user corrections/additions (a missing "Database Systems" course, and a richer 6-category skills
set from an earlier design mockup) — see SPEC.md §2 for the full provenance of each. Styled with
the repo's existing "Industry" blueprint system already proven out on `/projects`.

**Revision note**: this plan originally had no client-side interactivity (a flat list, server
component throughout). The user reviewed that direction against two reference screenshots and
asked for a tabbed layout instead — SPEC.md §2.5 documents the new design; this plan.md/todo.md
have been rewritten to match rather than patched, since the section boundaries shifted (Record
table's row 04 became a derived project count; the timeline split across two tabs by `type`;
skills grew from 4 to 6 categories). Tasks 1–2 and 6–7 are largely unchanged in shape; Tasks 3–5
are restructured around the new `ExperienceTabs` component.

There's still no open-ended research risk here (unlike the `/projects` build — see
[SDLC/Projects/tasks/plan.md](../../Projects/tasks/plan.md) for that precedent): every fact needed
is already known, either from the résumé PDF or from the user's direct corrections this session.

## Architecture Decisions

- **`ExperienceTabs.tsx` is the only client (`"use client"`) component on this page.** It owns
  `activeTab: "experience" | "education"` state (default `"experience"`) and renders the
  segmented toggle + active tabpanel. `page.tsx` does the `data/experience.ts` → non-education /
  education split (by `type`) and passes both arrays plus `skills` down as props — `ExperienceTabs`
  stays presentational, matching how `ProjectGrid` receives `projects` as a prop rather than
  importing data itself. `page.tsx` and `RecordTable` (which composes `ResumeCallout`) all stay
  server components — `ExperienceTabs` doesn't render `ResumeCallout` at all (see below).
- **No separate `Timeline` wrapper.** `TimelineItem` is reused as-is by both tabs; `ExperienceTabs`
  maps its active array straight to `TimelineItem` inline.
- **Record row 04 ("Completed Projects") is derived, not hardcoded.** `RecordTable.tsx` imports
  `projects` from `data/projects.ts` and renders `projects.length`. This directly fixes the
  staleness risk the *previous* stat ("years in production roles") had — a derived count can't
  drift out of sync with the real projects page the way a hardcoded number could.
- **Tabs follow the standard ARIA pattern**: `role="tablist"`/`"tab"`/`"tabpanel"`,
  `aria-selected`, `aria-controls`/`id` pairing. Native `<button>`s give Tab/Enter/Space for free,
  matching `ProjectCard`'s existing keyboard-accessibility bar. Full roving-tabindex arrow-key
  navigation is out of scope — 2 options don't need it.
- **Résumé link lives in `RecordTable`'s title row, not `ExperienceTabs`** — final placement,
  after two rounds of user follow-up (first "same row as the tab toggle", then "next to the Record
  table" instead). Built ahead of schedule (Task 3, not Task 4) as a small `ResumeCallout`
  (`Button variant="secondary"`, "Resume ↓", matching DESIGN.md's nav link style — a secondary
  action, not the page's primary CTA), in a `flex justify-between` row with "My Record".
  `ExperienceTabs`' toggle no longer shares a row with anything.
- **Reuse `Tag variant="neutral"`** for skill-category chips — already renders as an outline chip,
  matching DESIGN.md's `tag-outline` look. No new `Tag` variant needed.
- **`SkillsGrid` reuses `ProjectGrid`'s exact breakpoint classes** (`grid-cols-3
  max-[780px]:grid-cols-2 max-[520px]:grid-cols-1`) for visual consistency with `/projects`.
- **Page width pattern**: `Section` (`max-w-3xl`) for the heading only; a wider independently-sized
  sibling `<div>` (matching `/projects`' `max-w-6xl`) for Record table, tabs, and résumé callout.
- **Tests stay page-level** (`app/experience/page.test.tsx`), matching repo convention — but this
  page's tests now need `fireEvent` for tab-switch interactions, unlike the original flat-list plan.
- **Skills content is a documented content-source upgrade**, not a spec violation: 6 categories
  (adding Machine Learning & AI and Infrastructure to the résumé's original 4), transcribed exactly
  from the user's reference screenshot — see SPEC.md §2.2 for why this doesn't conflict with the
  "source from the résumé" boundary.

## Dependency Graph

```
data/experience.ts (3 entries, Database Systems added to HIT's highlights),
data/skills.ts (6 categories), lib/format.ts — Task 1
    │
public/resume.pdf — Task 2 (independent — pure asset copy)
    │
    ├── components/experience/RecordTable.tsx +
    │   components/experience/ResumeCallout.tsx — Task 3
    │       (RecordTable imports `projects` from data/projects.ts for row 04's derived count,
    │        and composes ResumeCallout — href from lib/site-config.ts's resumeUrl — into its
    │        title row; wired into app/experience/page.tsx at the top, replacing the placeholder)
    │
    ├── components/experience/TimelineItem.tsx +
    │   components/experience/ExperienceTabs.tsx (toggle + Experience tab only) — Task 4
    │       (needs data/experience.ts + lib/format.ts; page.tsx filters non-education entries
    │        [work + military] and passes them in; default active tab, so this is what a
    │        first-time visitor sees below the Record table)
    │       └── app/experience/page.tsx (adds ExperienceTabs below Record table)
    │
    └── components/experience/SkillCategoryCard.tsx,
        components/experience/SkillsGrid.tsx,
        ExperienceTabs' Education & Skills tabpanel — Task 5
            (needs data/skills.ts + the education-only filtered array;
             extends ExperienceTabs from Task 4, doesn't replace it)
            └── app/experience/page.tsx finalized (Task 6 — order/spacing pass, no new
                    components expected) → app/experience/page.test.tsx (full assertions)

Task 7: npm run verify + npm run build — depends on Tasks 1–6
```

Tasks 3, 4, and 5 each depend only on Task 1, but 4 and 5 both touch `ExperienceTabs.tsx` (4
creates it with the toggle and the default/Experience tab working; 5 adds the Education & Skills
tabpanel to the same file) — sequenced, not parallel, unlike the original plan's Tasks 3–5.
`ResumeCallout.tsx` moved twice: originally planned for a late "final assembly" task, then into
Task 4 alongside `ExperienceTabs`, and now built directly in Task 3 as part of `RecordTable` — per
user follow-up, its final home. Task 6 is pure assembly/verification, no new components.

## Task List

### Phase 1: Foundation

- [x] **Task 1: Data & formatting layer** — `data/experience.ts` (3 entries, HIT's highlights
      include "Database Systems 100" per user correction), `data/skills.ts` (6 categories per the
      user's reference screenshot), `lib/format.ts` (`formatDateRange`) + `lib/format.test.ts`.
- [x] **Task 2: Résumé PDF asset** — copy `Afik_Haviv_Resume.pdf` (repo root) to
      `public/resume.pdf`.

### Checkpoint: Foundation

- [ ] `data/experience.ts` and `data/skills.ts` type-check (`npm run lint` clean)
- [ ] `lib/format.test.ts` passes
- [ ] `public/resume.pdf` exists and opens as a valid PDF
- [ ] **User reviews data content before UI work begins** — including the two user-provided
      additions (Database Systems, the 6-category skill set) transcribed correctly

### Phase 2: Record table + tabbed sections

- [x] **Task 3: Record stats section** — `RecordTable.tsx` (4 numbered rows incl. the new "Key
      Perfect-Score Courses" and derived "Completed Projects" rows, per SPEC.md §2.3) wired into
      `app/experience/page.tsx` at the top, replacing the placeholder. Extended (round 4) to also
      build and compose `ResumeCallout.tsx` into its title row. First `page.test.tsx` assertions
      (Record row labels/values, the derived count, and the résumé link).
- [x] **Task 4: ExperienceTabs shell + Experience tab (default)** — `TimelineItem.tsx` (shared row
      component, both tabs use it) and `ExperienceTabs.tsx` (segmented toggle + `activeTab` state,
      default `"experience"`, no résumé link — that's `RecordTable`'s now). Experience tabpanel
      shows Payoneer + IDF only. `page.test.tsx` extended: default render shows work/military
      rows, not the HIT entry or any skills.
- [x] **Task 5: Education & Skills tab** — `SkillCategoryCard.tsx` + `SkillsGrid.tsx` (6
      categories, 3→2→1 responsive grid), added to `ExperienceTabs`' second tabpanel alongside the
      HIT `TimelineItem`. `page.test.tsx` extended: clicking the toggle swaps to show HIT + all 6
      skill categories, hides Payoneer/IDF, `aria-selected` updates on both tabs.

### Checkpoint: Core sections

- [ ] `npm run dev` manual pass: Record table renders; default tab shows Experience content;
      clicking "Education & Skills" swaps to HIT + the 6-category skills grid
- [ ] Responsive check: skills grid goes 3→2→1 columns at the same breakpoints as `/projects`
- [ ] Keyboard check: Tab to the toggle, Enter/Space switches tabs
- [ ] `npm run test` + `npm run lint` clean

### Phase 3: Completion

- [x] **Task 6: Page assembly + final test pass** — no new components expected. Finalize
      `page.tsx` section order/spacing (heading → Record table → ExperienceTabs); complete
      `page.test.tsx` (résumé link `href="/resume.pdf"` present regardless of active tab;
      full-page smoke test).

### Checkpoint: Complete page

- [ ] All SPEC.md §6 test assertions present and passing
- [ ] Manual: `/resume.pdf` link actually downloads/opens the real PDF (not a 404), from both tabs
- [ ] No `siteConfig.contactEmail` appears anywhere on the page

### Phase 4: Verification

- [x] **Task 7: Build + final review checkpoint** — `npm run verify`, `npm run build` (confirm
      `/experience` marked static), manual `prefers-reduced-motion`/responsive/keyboard pass,
      re-check every SPEC.md Boundary.

### Checkpoint: Ship-ready

- [x] `npm run lint`, `npm run test`, and `npm run build` all pass (`format:check` blocked only
      by the pre-existing repo-wide CRLF drift, unrelated to this feature — see Task 7's notes)
- [x] Ready for human review (no commit — commits are made manually by the user)

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Tab-switch state bugs (stale content, wrong `aria-selected`, content bleeding between tabs) | Med | Task 4/5's acceptance criteria explicitly assert both tab states and the transition between them, mirroring how the Projects plan's accordion tests caught real bugs |
| 6-category skills content transcribed incorrectly from the screenshot (wrong item in wrong category, or the intentional Frameworks&Tools/Infrastructure overlap "cleaned up" by mistake) | Low–Med | SPEC.md §2.2 spells out the exact category/item list and explicitly calls out the overlap as intentional; Foundation checkpoint review catches transcription errors before UI work |
| Résumé link placement moved twice already (tabs row → Record table row) | Low (resolved) | Each move was a direct, explicit user instruction with a reference screenshot — not a guess this time, so unlikely to move again; still a one-file change if it does |
| `RecordTable` importing `data/projects.ts` couples two previously-independent data modules | Low | Reasonable coupling — the stat *is* "how many projects exist"; still one-directional (RecordTable depends on projects, never the reverse) |
| Résumé PDF made public exposes a real phone number | None (pre-approved) | Explicit user decision from the original spec session |

## Open Questions

None blocking. Résumé link placement (the one previously-open detail) is now resolved, twice
over, per direct user instruction each time — see Architecture Decisions.
