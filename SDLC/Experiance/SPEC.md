# SPEC — `/experience` page

> Branch: `Experiance`. Replaces the current placeholder at
> [app/experience/page.tsx](../../app/experience/page.tsx) with a real page showing work
> experience, military service, education, and skills — content sourced verbatim from
> `Afik_Haviv_Resume.pdf`, styled per [DESIGN.md](../../DESIGN.md)'s already-adopted "Industry"
> blueprint design system (the same system `/projects` already ships with).

## 1. Objective

**What**: Build out `/experience` as a real, content-complete route: a chronological timeline of
work + military + education history, a skills inventory grouped by category, a small "Record"
stats block, and a resume-download callout. All copy is drawn faithfully from the attached resume
— no invented job history, dates, or metrics.

**Why**: `/experience` is currently a "coming soon" stub
([app/experience/page.tsx](../../app/experience/page.tsx)). `/about` was removed in a recent
commit (`eba99b0`), which leaves Skills with no page to live on — CLAUDE.md's original IA put
Skills on `/about`; that's now stale. The user explicitly asked for Skills to live on this page
instead, so this spec treats that as the current IA and does **not** attempt to resurrect `/about`.

**Target users**: recruiters / hiring managers evaluating Afik for Backend, Full-Stack, or Software
Engineer roles — scanning quickly for role titles, dates, and stack/skill match, then optionally
downloading the resume.

**Out of scope for this change**:
- Any Home-page ("Skills teaser", "Featured Projects") work — `app/page.tsx` currently renders only
  `<Hero />`; adding teasers there is a separate task.
- Rewriting CLAUDE.md's IA table to reflect Skills' new home — flag this to the user as a follow-up,
  don't do it silently as part of this change (see Boundaries).
- Any change to `/projects`, `ContactForm`, or `NavBar` beyond what already links to `/experience`
  (nav already has the link — see `lib/site-config.ts`).

## 2. Content model (source: `Afik_Haviv_Resume.pdf`, verbatim)

### 2.1 Experience/education timeline — `data/experience.ts`

CLAUDE.md documents `ExperienceEntry` as `{ id, type: "work" | "education", ... }`. This spec
**extends `type` to `"work" | "education" | "military"`** — the resume has a distinct IDF entry
that isn't naturally "work", and DESIGN.md's own timeline model treats it as a third, separately
labeled kind ("Military service"). This is a deliberate, called-out deviation from the CLAUDE.md
interface as currently written.

```ts
export interface ExperienceEntry {
  id: string;
  type: "work" | "education" | "military";
  role: string;
  organization: string;
  startDate: string; // e.g. "2021"
  endDate?: string;  // omitted = "Present"
  highlights: string[];
}
```

Three entries, in this display order (matches DESIGN.md's reference ordering):

1. **Payoneer** — `work` — "Payments Specialist (Fraud & Chargeback)" — 2021–Present — 3 highlight
   bullets (chargeback dispute investigation, rule-based fraud detection, cross-functional
   collaboration), copied from the resume's Experience section.
2. **HIT — Holon Institute of Technology** — `education` — "B.Sc. Computer Science" — 2023–2026 —
   highlights: GPA 96 / Dean's List / Top 5% of class, and key courses (Algorithms 100, Operating
   Systems 100, Data Structures 97, Machine Learning 100, Database Systems 100 — added per direct
   user correction; not present in the résumé PDF text, but the user is authoritative over their
   own résumé snapshot, and it's kept consistent with the Record table's §2.3 course count below).
3. **Israel Defense Forces** — `military` — "Computer Network Administrator" — 2018–2021 — 2
   highlight bullets (IT infrastructure management, fault diagnosis), copied verbatim.

`summary`/`stack` fields from CLAUDE.md's documented interface are dropped — nothing in the resume
needs them for this entry set, and an unused optional field is speculative scope.

### 2.2 Skills — `data/skills.ts`

```ts
export interface SkillCategory {
  category: string;
  items: string[];
}
```

**Superseded decision**: originally scoped to the résumé PDF's condensed 4 groups. The user has
since provided a screenshot of the original Claude Design mockup's full `SKILLS` content (the
richer 6-group model DESIGN.md §6 already describes as "real (not placeholder)" content, not
something being invented here) and asked for it directly — this is a content-source upgrade, not
a fabrication, since it's the user's own previously-authored data, just fuller than the 1-page
résumé. Six categories, transcribed exactly as shown:

1. **Programming Languages** — Python, JavaScript (Node.js), TypeScript, SQL
2. **Frameworks & Tools** — Docker, Express.js, Fastify, FastAPI, React, Next.js, AWS, MongoDB
   (NoSQL), PostgreSQL, MySQL, REST APIs, OpenAI API, Git, CI/CD, Jenkins, GitHub Actions,
   Postman, Jest, Pytest
3. **Computer Science Concepts** — Microservices, Serverless Architecture, Caching, LLM
   Integration, Server-Sent Events (SSE), Data Pipelines, Unit Testing, Async Programming, OOP,
   Data Structures, Algorithms, Machine Learning, AI Driven Development
4. **Machine Learning & AI** — PyTorch, NumPy, pandas, Matplotlib, OpenCV, Scikit-learn, CNNs,
   Data Augmentation, Data Generation, Computer Vision, Audio Classification
5. **Infrastructure** — Linux, AWS, Git, CI/CD, Jenkins, Docker
6. **Languages** — "Hebrew — Native", "English — Highly Proficient"

Note items 2 and 5 both list AWS/Git/Jenkins/Docker/CI/CD — an intentional overlap carried over
from the source screenshot, not a dedup bug to "fix" during implementation. **Corrected during
Task 1 implementation**: both categories list "CI/CD" and "Jenkins" as two separate tags (not one
combined "CI/CD with Jenkins" tag in Frameworks & Tools, as the screenshot's wrapped label had
originally been transcribed) — the user edited `data/skills.ts` directly to fix this after
reviewing the Foundation checkpoint output.

No `featuredSkills[]` export (that field, per CLAUDE.md, exists to feed a Home-page teaser that
doesn't exist yet — building it now would be unused speculative code).

### 2.3 "Record" stats block

Per user decision: build as its own section (DESIGN.md §3.3's spec-sheet table), always visible at
the very top of the page — above and independent of the tabs described in §2.5, not folded into
the Education entry.

**Restyled during Task 3 implementation**, per a second reference screenshot the user provided of
the same DESIGN.md/DCLogic mockup: a real 4-column table (No. / Property / Value / Remark column
headers) inside the `.blueprint` frame, titled **"My Record"** (not "Afik Haviv — Record" as the
screenshot showed — the user asked for the shorter title), with the screenshot's "HIT" /
"2023–2026" / "Sheet 01" title-bar badges dropped entirely (user's explicit call: those read as
leftover context from the original one-page scrolling mockup and don't describe a table that
covers more than just the degree). Each row gets a lightweight neutral hover highlight
(`hover:bg-foreground/5`, not accent-tinted — DESIGN.md's accent is reserved for CTAs/links/focus,
"never decorative", so a background hover state stays neutral).

**Further restyled per a second round of user feedback** (after the first table pass shipped):
Value cells bumped to `text-2xl font-bold` (was `text-lg font-semibold`) so they visually "pop",
the "My Record" title bumped to `text-2xl font-bold` (was `text-sm`) to read at roughly the same
scale as `/projects`' card titles, and the table got genuine per-cell borders on all four sides
so it reads as an actual grid, not just horizontal dividers. Implementation note for whoever
touches this next: **`border-collapse` breaks vertical (`border-l`) cell borders** in this
codebase's setup — verified visually (Playwright screenshot) that `divide-x`/`border-l` on `<td>`
silently fails to render under `border-collapse: collapse`, while `border-b` on `<tr>` works fine
under collapse but doesn't render at all under `border-separate`. The working combination, now in
place: `border-separate border-spacing-0` on `<table>`, with **both** horizontal and vertical
borders set directly on `<td>`/`<th>` (never on `<tr>`). Row hover (`hover:bg-foreground/5`) stays
on `<tr>` — background painting on row-group elements isn't subject to the same collapse
restriction as borders.

Splitting **Value** from **Remark** per column (the earlier single-`value` design has been
replaced) — content unchanged from the already-corrected row 03/04, just now split into a short
prominent Value plus a supporting Remark:

| # | Property | Value | Remark |
|---|----------|-------|--------|
| 01 | Degree | B.Sc. CS | Holon Institute of Technology, 2023–2026 |
| 02 | Final GPA | 96 | Dean's List, Top 5% of class |
| 03 | Key Perfect-Score Courses | 100 | Algorithms, Operating Systems, Machine Learning, Database Systems |
| 04 | Completed Projects | `projects.length` (8) | Full-stack, ML, and serverless case studies |

Row 04's Remark is a new, general (not fabricated-specific) characterization of the actual project
mix in `data/projects.ts` — not a résumé quote. Row 04's Value stays derived from
`projects.length`, not hardcoded (see below — this reasoning is unchanged from the original
single-column design).

That "8" isn't a coincidence: `data/projects.ts` has exactly 8 entries. Implementation derives row
04's Value from `projects.length` (import from `data/projects.ts`) rather than hardcoding "8" a
second time — this is the fix for exactly the staleness risk the *original* stat had ("years in
production roles", a hardcoded number that silently went wrong as facts changed); a derived count
can't drift out of sync with the actual projects page.

Plus a closing note on language proficiency (Hebrew — Native, English — Highly Proficient) below
the table — this duplicates the Skills "Languages" category by design (DESIGN.md's own table does
the same); it's a one-line remark, not a second data source.

**Résumé link placement moved here** (superseding an earlier draft of §2.5 that put it in the tabs
row instead): the "My Record" title row is `flex justify-between` — title on the left,
`ResumeCallout` (small `Button variant="secondary"`, "Resume ↓") on the right. `RecordTable`
imports and renders `ResumeCallout` directly; it's no longer part of `ExperienceTabs`. Also per
user feedback, the page's content wrapper (`app/experience/page.tsx`) got a small negative top
margin (`-mt-8 sm:-mt-10`) to pull the Record table up, closer to the heading description —
`Section`'s own bottom padding (`py-16 sm:py-20`) otherwise left a bigger gap than wanted.

### 2.4 Resume PDF

Per user decision: copy `Afik_Haviv_Resume.pdf` (repo root) to `public/resume.pdf` as part of this
change, resolving the known-broken link CLAUDE.md has flagged since the initial build. The file
contains a real name/email/phone — publishing it is the intended outcome of a resume-download CTA,
not an accidental leak.

### 2.5 Tabbed page layout (added per user feedback — supersedes the original flat single-list design)

The original design (§2.1–2.3 as first written) rendered all 3 timeline entries in one flat list
below the Record table, with skills in their own section below that. The user has since asked for
a tabbed layout instead, based on two reference screenshots (the timeline-row visual style, and
the skills-grid visual style):

- **Record table stays fixed at the top**, rendered once, regardless of tab — per §2.3 (now
  including the résumé link in its own title row — see §2.3's "Résumé link placement" note).
- Below it, a **3-option tab toggle**: "Experience", "Education", "Skills" (`role="tablist"`/
  `"tab"`/`"tabpanel"`). **Styling superseded twice since first written**: originally a bordered
  segmented control (DESIGN.md's `.seg`/`.seg-opt` precedent, accent-filled active option); the
  user rejected that "button" look and asked for plain text instead, matching `NavBar`'s nav-link
  style exactly — `text-base font-medium`, no border/background, `text-accent-strong` when
  active vs. `text-foreground/70 hover:text-accent-strong` otherwise, `gap-10` between options.
  A follow-up request added back a subtle background on the active tab specifically —
  `bg-accent/8`, explicitly matching `ProjectCard`'s selected-project background color (not a
  return to the bordered look). Default active tab: **Experience**.
- **Experience tab** (default): the two *non-education* timeline entries — Payoneer (`work`) and
  IDF (`military`) — each rendered as a `TimelineItem` row per the reference screenshot: a
  ~200px label column (bold years range via `formatDateRange` + an accent-colored kind eyebrow —
  "EMPLOYMENT" / "MILITARY SERVICE") and a content column (bold uppercase role, accent-colored
  organization, "+"-prefixed highlight bullets), rows separated by thin horizontal dividers,
  **no** `.blueprint` box — matches DESIGN.md §3.5 exactly.
- **Education tab**: the HIT (`education`) entry only, rendered as the same `TimelineItem` row
  style (kind eyebrow reads "EDUCATION"). **No skills here** — originally bundled with Skills in
  one "Education & Skills" tab; the user later asked for them split apart into their own tabs.
- **Skills tab**: the Skills & Tools grid only, no timeline entries — 6 `.blueprint`-framed
  category cards (per §2.2) in the same 3-column responsive grid (`grid-cols-3` → 2 at 780px → 1
  at 520px) `ProjectGrid` already established.
- **Résumé download link**: built and placed already (see §2.3), ahead of `ExperienceTabs` — lives
  in the Record table's title row, not this component. `ExperienceTabs` doesn't render or import
  `ResumeCallout` at all.
- **New component**: `components/experience/ExperienceTabs.tsx`, the **only** client-side
  (`"use client"`) piece on this page — owns `activeTab` state, renders the toggle and the active
  tabpanel. `page.tsx` does the `experience.filter(...)` split into "non-education" vs.
  "education" arrays and passes both (plus `skills`) down as props, so `ExperienceTabs` stays
  presentational rather than importing/filtering data itself (matches how `ProjectGrid` receives
  `projects` as a prop). `page.tsx` and `RecordTable` remain server components — this supersedes
  §4's original "page.tsx stays a server component, full stop" note; only the tab-switching island
  is client.

## 3. Commands

Same toolchain as the rest of the repo — no new dependencies, no new scripts.

| Command | Purpose |
|---|---|
| `npm run dev` | Manual verification in-browser |
| `npm run lint` | ESLint — must be zero errors/warnings |
| `npm run format:check` | Prettier check |
| `npm run test` | Vitest (jsdom + Testing Library) — run once |
| `npm run verify` | `format:check && lint && test` — run before calling this done |
| `npm run build` | Must exit 0, `/experience` marked static in the output summary |

## 4. Project structure (new/changed files)

```
data/
  experience.ts          (new — ExperienceEntry[], §2.1)
  skills.ts               (new — SkillCategory[], §2.2)
lib/
  format.ts                (new — formatDateRange(start, end?) -> "2021 — Present" | "2018 — 2021")
components/
  experience/
    TimelineItem.tsx        (new — one row: label col [years + kind] + content col [role/org/highlights],
                              blueprint-free per DESIGN.md §3.5, matching the existing hairline-divider
                              rows used elsewhere rather than the .blueprint card motif)
    RecordTable.tsx          (done — blueprint-framed spec-sheet table, §2.3: "My Record" title +
                              ResumeCallout in a flex justify-between header row, a 4-column
                              No./Property/Value/Remark table (numbered rows 01-04, each row
                              hover-highlighted via hover:bg-foreground/5) + closing language
                              note; imports `projects` from data/projects.ts to derive row 04's
                              Value)
    ResumeCallout.tsx         (done — small "Resume ↓" Button, variant="secondary" per DESIGN.md's
                              nav link styling, href=siteConfig.resumeUrl; rendered inside
                              RecordTable's title row, not ExperienceTabs — built ahead of
                              schedule per user request, before ExperienceTabs existed)
    ExperienceTabs.tsx        (new — "use client", §2.5: owns activeTab state, renders the
                              segmented Experience/Education & Skills toggle plus the active
                              tabpanel below it; takes experienceEntries/educationEntries/skills
                              as props — no résumé link, that's RecordTable's job now)
    SkillCategoryCard.tsx    (new — one .blueprint card per category, title + Tag list
                              (variant="neutral", already renders as an outline chip — no new
                              Tag variant needed))
    SkillsGrid.tsx            (new — responsive 3-col grid of SkillCategoryCard, reusing the same
                              grid-cols-3 / max-[780px]:grid-cols-2 / max-[520px]:grid-cols-1
                              breakpoints ProjectGrid already established, for visual consistency)
app/
  experience/
    page.tsx                (done for now — Section header + RecordTable, with a small negative
                              top margin pulling RecordTable closer to the heading; ExperienceTabs
                              wiring — filtering data/experience.ts into non-education/education
                              arrays — is still pending)
    page.test.tsx            (done for the Record table; tab-switch assertions still pending)
public/
  resume.pdf                 (done — copied from repo-root Afik_Haviv_Resume.pdf)
```

`TimelineItem` has no interactivity itself and is reused as-is by both tabs — `ExperienceTabs` maps
its active array straight to `TimelineItem` inline, no further wrapper needed.

`page.tsx` and `RecordTable` (which now composes `ResumeCallout`) stay server components.
`ExperienceTabs` is the **only** `"use client"` boundary on this page (per §2.5) — pushed as deep
as possible, matching how `ProjectGrid` (not the whole `/projects` page) owns its own interactive
state.

## 5. Code style

Follow existing repo conventions exactly — this is an additive page, not a chance to introduce new
patterns:

- Tailwind utility classes via `cn()` ([lib/cn.ts](../../lib/cn.ts)), no new CSS beyond what
  `globals.css` already defines (`.blueprint`, `.corner`, `.sheet-in`).
- Reuse `Section`, `Tag`, `Button` as-is — no new variants unless a concrete need shows up while
  building (none is anticipated: `Tag variant="neutral"` already matches DESIGN.md's `tag-outline`
  look).
- `.blueprint` + four `<i className="corner ..." />` children on every blueprint-framed block
  (`RecordTable`, `SkillCategoryCard`), exactly as `ProjectCard`/`ProjectPanel` already do.
- `font-heading` + `uppercase` + `tracking-wide` for eyebrows/labels/numbers, matching every
  existing heading treatment.
- Data lives in `data/*.ts` only — no resume copy hardcoded into components.
- No comments explaining *what* code does; only the kind of *why*-comments already present in this
  codebase (see `ProjectGrid.tsx`'s comments as the bar).
- `ExperienceTabs` follows the standard ARIA tabs pattern: `role="tablist"` on the toggle
  container, `role="tab"` + `aria-selected` on each option, `role="tabpanel"` on the content
  region, `aria-controls`/`id` pairing them. Native `<button>` elements handle Tab/Enter/Space
  for free — matching `ProjectCard`'s existing keyboard-accessibility bar. Full roving-tabindex
  arrow-key navigation is out of scope (2 options don't need it).

## 6. Testing strategy

Match the existing pattern ([app/projects/page.test.tsx](../../app/projects/page.test.tsx),
[components/ui/Tag.test.tsx](../../components/ui/Tag.test.tsx)): Vitest + Testing Library,
render-and-query. This page now has one interactive island (`ExperienceTabs`), so its tests do
need `fireEvent`, similar in spirit to (but much smaller than) the Projects accordion suite.

`app/experience/page.test.tsx`:
- Renders "My Record" (no leftover "Sheet"/badge text), the No./Property/Value/Remark column
  headers, and all four rows' Property/Value/Remark content, including a "Completed Projects"
  Value equal to `projects.length` (not a hardcoded "8" in the test either — assert against the
  real array). One test confirms a row carries the `hover:bg-foreground/5` utility class.
- Default render (no interaction): shows Payoneer and IDF timeline rows; does **not** show the
  HIT entry or any skill category.
- After clicking the "Education" tab: shows only the HIT timeline row — no skill categories, no
  Payoneer/IDF.
- After clicking the "Skills" tab: shows every skill category's title + every item within it from
  `data/skills.ts` — no HIT, Payoneer, or IDF text.
- `aria-selected` on each of the 3 tabs reflects the active tab before and after each click.
- Renders every highlight bullet for at least one entry in each tab (content fidelity check).
- Renders a resume download link with `href="/resume.pdf"`, visible in both tab states.

`lib/format.test.ts`:
- `formatDateRange("2021")` → `"2021 — Present"`.
- `formatDateRange("2018", "2021")` → `"2018 — 2021"`.

Run `npm run verify` before considering the change done; `npm run build` once to confirm
`/experience` is still statically generated.

## 7. Boundaries

**Always**:
- Source all resume content faithfully from `Afik_Haviv_Resume.pdf` — dates, titles, org names,
  and bullet wording should match (light copy-editing for tense/consistency is fine; inventing new
  claims or metrics is not). **Exception**: the user is authoritative over their own résumé and can
  correct/extend it directly in conversation (e.g. adding "Database Systems 100", or pointing at a
  richer prior content source like the 6-category skills screenshot in §2.2) — the PDF is a
  snapshot, not a hard ceiling, once the user overrides it explicitly. Still never invent content
  the user hasn't stated or pointed to.
- Keep content in `data/*.ts`, not hardcoded in components, matching the existing `data/projects.ts`
  pattern.
- Run `npm run verify` and a `npm run build` before calling the page done.
- Reuse existing UI primitives (`Section`, `Tag`, `Button`, `cn`) rather than growing parallel
  one-off styling.

**Ask first**:
- Before editing `CLAUDE.md`, `AGENTS.md`, or `DESIGN.md` themselves (this spec already flags that
  CLAUDE.md's IA table is stale re: Skills' location — surface it, don't silently rewrite it).
- Before touching `lib/site-config.ts`'s shape (`navLinks`, `siteConfig` fields) beyond what already
  exists — nav already links to `/experience`, no change should be needed there.
- Before adding any new npm dependency (none is expected — everything here is achievable with
  existing primitives).
- Before modifying anything under `components/projects/` or `app/projects/` — out of scope, don't
  let shared-pattern-matching turn into an unrequested refactor of Projects.

**Never**:
- Fabricate experience/education/skills content not present in the resume.
- Expose `siteConfig.contactEmail` (the dedicated contact-form inbox) anywhere on this page — only
  the public `siteConfig.email` / the resume PDF's own contact line should surface, matching the
  rest of the site's convention.
- Commit changes — per standing instruction, commits are made manually by the user; do not run
  `git commit` as part of this work even inside an automated build loop.
- Leave `app/experience/page.tsx` in a half-migrated state (e.g. deleting the placeholder without
  the real content landing in the same change) — ship it complete or not at all.

## 8. Open item to flag (resolved)

CLAUDE.md's Information Architecture table said "Skills live on `/about`... not `/experience`" —
stale since `/about` was removed. **Resolved**: CLAUDE.md has been updated (by explicit user
request, outside this spec's original Boundaries) to reflect the current 4-route IA, the actual
file structure (including the `military` timeline type and `app/api/contact/route.ts`), and an
accurate Build Order/Styling/Contact-mechanics description. See the CLAUDE.md diff for the full
set of corrections beyond just the Skills placement — several other sections had also drifted from
reality (fonts, dark-mode toggle never built, contact form now has a real backend) and were
corrected in the same pass.
