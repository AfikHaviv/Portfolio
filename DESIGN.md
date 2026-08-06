# Design Spec — "Industry" Portfolio Redesign

> Source: Claude Design project **"Portfolio website redesign"**
> (`https://claude.ai/design/p/c0b53e24-a99b-4180-9dcc-b69cbb86b9b9?file=Portfolio.dc.html`)
> Files read: `Portfolio.dc.html`, `_ds/industry-792100df-.../styles.css`,
> `_ds/industry-792100df-.../_ds_bundle.js`, `_ds/industry-792100df-.../readme.md`, `support.js`.
>
> This document is a **spec only** — nothing in the running app has been changed yet. It exists so
> an implementation pass can be planned deliberately, since the mockup is a significant visual and
> structural departure from what `CLAUDE.md` currently describes (see [Deltas](#deltas-vs-current-implementation)).

## 1. What this is

A single self-contained preview page (`Portfolio.dc.html`) authored in Claude Design's `<x-dc>`
templating format, styled entirely by a bundled design system called **"Industry"**. It is a
**one-page scrolling résumé/portfolio site** for Afik Haviv with real (not placeholder) content:
actual project list, actual work/education history, actual skills.

The page is rendered by a small client-side runtime (`support.js`, a `dc-runtime` build) that
parses the `<x-dc>` template, evaluates `{{ }}` interpolations, `sc-if` conditionals and `sc-for`
loops against a `DCLogic` component's `renderVals()` output, and re-renders on `setState`. **This
runtime is a Claude Design preview mechanism only** — it is not meant to be shipped. Everything in
it maps cleanly onto plain React: `renderVals()` ≈ a derived view-model, `sc-for` ≈ `.map()`,
`sc-if` ≈ conditional JSX, `this.state`/`setState` ≈ `useState`, `this.props` ≈ component props
(here, two editor-exposed props — see [§5](#5-component-props-dc-editor-controls)).

## 2. Design system — "Industry"

A wireframe / technical-drawing aesthetic: steel-blue accent on a light paper ground, condensed
uppercase headings, square hairline-bordered "blueprint" objects with `+` crosshair registration
marks at each corner. Deliberately flat — no soft shadows, no rounded corners, no filled cards.

### Tokens (`styles.css`)

| Role                | Value                                                                                                                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--color-bg`        | `#f2f2f3` (light paper ground)                                                                                                                                                                                                                                                                   |
| `--color-surface`   | `#e9e9ea`                                                                                                                                                                                                                                                                                        |
| `--color-text`      | `#1d1f20`                                                                                                                                                                                                                                                                                        |
| `--color-accent`    | `#5980a6` (steel blue — the **only** accent; `--color-accent-2-*` is a machine-derived duplicate of the same hue, treated as one role)                                                                                                                                                           |
| `--color-divider`   | `color-mix(in srgb, #1d1f20 16%, transparent)`                                                                                                                                                                                                                                                   |
| Tonal ramps         | `--color-neutral-100…900`, `--color-accent-100…900`, `--color-accent-2-100…900` — generated in OKLCH on one shared lightness scale so the same step of any ramp reads as the same visual weight. Use 100–300 for tints/hovers/borders, 500 as base, 700–900 for text-on-tint and pressed states. |
| `--font-heading`    | `"Barlow Condensed"`, weight 600                                                                                                                                                                                                                                                                 |
| `--font-body`       | `"Barlow"`                                                                                                                                                                                                                                                                                       |
| `--space-1…8`       | 3.4px – 27.2px (0.85× density scale)                                                                                                                                                                                                                                                             |
| `--radius-sm/md/lg` | 2 / 4 / 7px — **unused on cards/buttons**, which are deliberately square (see below)                                                                                                                                                                                                             |
| `--shadow-sm/md/lg` | Soft ink-tinted shadows — used sparingly; blueprint objects are flat, not elevated                                                                                                                                                                                                               |

Fonts are pulled from Google Fonts (`Barlow` + `Barlow Condensed`, weights 400/500/700 and 400/600)
via `@import url(...)` at the top of `styles.css` — **not** the Geist Sans/Mono already wired into
this app's `app/layout.tsx`.

### The "blueprint" motif

The signature visual device, used on nearly every section, the projects grid, the skills cards,
and the record/stats table:

```html
<div class="blueprint">
  <i class="corner tl"></i><i class="corner tr"></i> <i class="corner bl"></i
  ><i class="corner br"></i>
  <!-- content -->
</div>
```

`.blueprint` is a `position: relative`, square-cornered (`border-radius: 0`), hairline-bordered
(`1px solid var(--color-divider)`) box. Each `.corner` child draws a small `+` crosshair mark just
outside that corner via `::before`/`::after` pseudo-elements. Cards and figures stay **transparent
line drawings** (no fill); the one deliberate exception is the primary button, which is the single
solid accent-filled object on the page.

### Components (from `styles.css` / `readme.md`)

| Class                                                                                  | Purpose                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.btn` + `.btn-primary` / `.btn-secondary` / `.btn-ghost` / `.btn-icon` / `.btn-block` | All square-cornered, `1px solid` bordered. Primary = solid accent fill (the one filled object in the system).                                                                                  |
| `.tag` + `.tag-accent` / `.tag-accent-2` / `.tag-neutral` / `.tag-outline`             | Small pill-ish labels (actually `border-radius: 0` here too) for stack tags, sheet years, etc.                                                                                                 |
| `.field`, `.input`, `.radio`, `.seg`/`.seg-opt`                                        | Native form controls, no JS widgets.                                                                                                                                                           |
| `.card` + `.card-kicker/-title/-body/-meta`, `.elev-sm/md/lg`                          | Not actually used in `Portfolio.dc.html` — the page uses `.blueprint` directly instead of `.card` everywhere.                                                                                  |
| `.nav` + `.nav-brand`                                                                  | Sticky header bar.                                                                                                                                                                             |
| `.table`                                                                               | Themed data table — used for the "Record" stats section.                                                                                                                                       |
| `.dialog-backdrop` + `.dialog`                                                         | Not used in this page.                                                                                                                                                                         |
| `.duotone`                                                                             | Image wrapper (desaturate + accent color-mix overlay) — **not used** in `Portfolio.dc.html` (no photo is placed on the page despite `assets/photo.jpg` existing in the design-system project). |

### Interaction states

- Hover/pressed states always come from the accent ramp (`--color-accent-600` step, etc.), never
  browser defaults.
- `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` everywhere —
  no default blue ring.
- `::selection` is an accent tint; disabled controls drop to 45% opacity.
- Icons: system spec calls for **Lucide, stroke-width 1.5**. In practice `Portfolio.dc.html` only
  uses three hand-inlined SVGs (mail/envelope, GitHub mark, LinkedIn mark) in the contact card —
  same style already used in this repo's `components/icons/`.

## 3. Page composition (`Portfolio.dc.html`, top to bottom)

One continuous page, `max-width: 1200px` centered, `clamp(20px, 5vw, 72px)` side padding. Sections
are anchor-linked from the nav (`#projects`, `#experience`, `#skills`, `#contact`) rather than
being separate routes.

1. **Sticky nav** — brand wordmark "Afik Haviv" (uppercase, letterspaced), links to
   Projects/Experience/Skills/Contact (hidden below 620px, no mobile menu replacement provided),
   an optional "Resume ↓" link gated by the `showResume` prop, and a "Get in touch" primary button
   pinned right. `backdrop-filter: blur(8px)` translucent background on scroll.

2. **Hero** — two mutually-exclusive layouts controlled by the `heroLayout` prop:
   - **`display`** (default): big two-line uppercase headline ("Computer Science graduate." /
     "Backend-focused developer."), two paragraphs of bio copy, CTA buttons ("See the projects",
     "Get in touch").
   - **`titleblock`**: the same content reframed inside a `.blueprint` box styled like a technical
     drawing's title block — "Candidate sheet · 2026" eyebrow, name + role, bio, CTAs, then a
     4-column footer strip (degree / GPA / location / availability).

3. **"Record" section** (always shown, no prop gate) — a `.blueprint`-framed `.table` styled like a
   spec sheet: 4 rows of stat/remark pairs (Degree → B.Sc. CS; Final GPA → 96; Perfect-score
   courses → 100; Years in production roles → 8), each row numbered `01`–`04` in accent color, plus
   a closing note on language proficiency.

4. **Projects** (`#projects`) — eyebrow "02 · The drawing set", a 3-column grid (→2 col at
   900px, →1 col at 620px) of `.blueprint` project cells, each clickable/keyboard-selectable
   (`role="button"`, `Enter`/`Space` support). Clicking a cell toggles an expanded **case-study
   panel** below the grid (single-select accordion — selecting a different project swaps it,
   clicking the same one or the panel's "Close ×" collapses it). The panel is a two-column
   `.blueprint` split: left = title, full summary, numbered "Notes" list, "Open on GitHub" button;
   right = "Stack" tag list + a "Register" key/value fact table. Entrance uses a `sheet-in`
   keyframe (opacity + translateY, 0.28s).

5. **Experience & education** (`#experience`) — eyebrow "03 · Record of work", a vertical list of
   `.blueprint`-free timeline rows (`200px` label column + content column), each with years/kind on
   the left and role/org/bulleted highlights on the right. Sourced from `TIMELINE` (see §6).

6. **Skills & tools** (`#skills`) — eyebrow "04 · Parts list", a 3-column grid (same responsive
   breakpoints as Projects) of `.blueprint` cards, each a titled group of `.tag-outline` items.

7. **Contact** (`#contact`) — eyebrow "05 · The order desk". Two-column split: a plain form
   (Subject / Your email / Message, native `required` validation, "Send" button) on the left; a
   `.blueprint` "Direct" card on the right with mailto, GitHub and LinkedIn rows (icon + label) and
   an optional resume download link. Form submit is a **local-only stub** — it just flips
   `state.sent = true` and prints "Thanks — I'll reply from afikhaviv1@gmail.com." next to the
   button; there is no network call.

8. **Footer** — copyright line + a one-line role tagline, plain text, top-bordered.

## 4. Copy & tone

Headline framing throughout is a "technical drawing set" conceit — section eyebrows read like
sheet numbers ("01", "02 · The drawing set", "03 · Record of work", "04 · Parts list", "05 · The
order desk"), the stats section is called "Record", the case-study panel is a "Sheet", the GPA
table has a "Remark" column. This is a deliberate copy voice tied to the blueprint visual system,
not incidental.

## 5. Component props (dc editor controls)

Exposed via the `data-props` block for whoever edits this in the Claude Design tool:

| Prop         | Type                             | Default     | Effect                                                                                |
| ------------ | -------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `heroLayout` | enum `"display" \| "titleblock"` | `"display"` | Switches the hero section layout (§3.2).                                              |
| `showResume` | boolean                          | `true`      | Shows/hides both "Resume ↓" nav link and the contact card's "Download resume ↓" link. |

## 6. Content model (verbatim from the mockup's inline data)

### Projects (`PROJECTS`, 8 entries) — fields: `id, num, year, name, blurb, tags[], stack[], repo, summary, notes[], facts[]` (facts = `{k, v}` pairs)

| #   | Name                  | Year | One-line blurb                                                                                        | Repo                                                      |
| --- | --------------------- | ---- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 01  | Stock Intelligence    | 2026 | Full-stack stock analysis platform: Fastify API + Next.js frontend + Python indicators microservice   | `AfikHaviv/Stock_Intelligence`                            |
| 02  | AWS Order Management  | 2026 | Serverless order management: 10 Python Lambdas, API Gateway, DynamoDB, event-driven deletion pipeline | `AfikHaviv` (generic — **link needs the real repo slug**) |
| 03  | RespiNet              | 2026 | Dilated CNN classifying lung-sound breath cycles, 95% val. accuracy                                   | `AfikHaviv/RespiNet`                                      |
| 04  | DermaSense            | 2026 | Skin-lesion classifier + synthetic pipeline mitigating racial bias in dermatology datasets            | `AfikHaviv/DermaSense`                                    |
| 05  | Steam Game RAG Search | 2026 | Retrieval pipeline over Steam games via OpenAI embeddings + ChromaDB                                  | `AfikHaviv/Steam_Game_RAG_Search`                         |
| 06  | AsyncServerSide       | 2025 | Four independent Express microservices (users/costs/logs/admin), Mongo, pino logging, Jest            | `AfikHaviv/AsyncServerSide`                               |
| 07  | Algorithms Visualizer | 2025 | tkinter maze tool animating 5 pathfinding algorithms                                                  | `AfikHaviv/Algorithms_Visualization`                      |
| 08  | Connect Four          | 2025 | Two-player online Connect Four, framework-free Node server, MySQL board state                         | `AfikHaviv/Connect-Four`                                  |

Each project also carries 3 `notes` (longer bullet points for the case-study panel) and 3 `facts`
(key stat pairs, e.g. RespiNet: `Best val. acc. → 95.55%`, `Sensitivity → 98%`, `F1-score → 0.97`).
Full text is in `Portfolio.dc.html`'s `PROJECTS` array — not reproduced in full here to avoid
drift; treat that file as source of truth for exact wording if implementing.

### Timeline (`TIMELINE`, 3 entries) — fields: `years, kind, role, org, points[]`

| Years          | Kind             | Role                                     | Org                                 |
| -------------- | ---------------- | ---------------------------------------- | ----------------------------------- |
| 2021 — Present | Employment       | Payments Specialist (Fraud & Chargeback) | Payoneer                            |
| 2023 — 2026    | Education        | B.Sc. Computer Science                   | HIT — Holon Institute of Technology |
| 2018 — 2021    | Military service | Computer Network Administrator           | Israel Defense Forces               |

### Skills (`SKILLS`, 6 groups) — fields: `title, items[]`

Programming languages · Frameworks & tools · Computer science concepts · Machine learning & AI ·
Infrastructure · Languages (Hebrew native / English highly proficient).

### Contact details used in the mockup

- Email: `afikhaviv1@gmail.com` (matches `lib/site-config.ts`'s public `email` field in this repo)
- GitHub: `github.com/AfikHaviv`
- LinkedIn: `linkedin.com/in/afikhaviv`
- Resume: `uploads/resume-1785932416365.pdf` (a **real** uploaded PDF asset in the design project —
  this repo's `/resume.pdf` is currently a known-broken placeholder link per `CLAUDE.md`)

## 7. Responsive behavior

- `[data-cells]` grids (Projects, Skills): 3 → 2 columns at `max-width: 900px` → 1 column at
  `max-width: 620px`.
- `[data-split]` two-column layouts (case-study panel, contact section, timeline rows): collapse to
  1 column at `max-width: 620px`.
- `[data-navlinks]` (the four anchor links): `display: none` at `max-width: 620px`, with **no
  replacement mobile menu** — only the brand and "Get in touch" button remain. This is a regression
  relative to the current app's existing hamburger nav (`components/layout/NavBar.tsx`).

## 8. Assets referenced

- `uploads/resume-1785932416365.pdf` — real resume PDF, would need to be pulled out of the design
  project and dropped into `public/resume.pdf`.
- `_ds/.../assets/photo.jpg` exists in the design-system project but is **not referenced anywhere
  in `Portfolio.dc.html`** — no photo/headshot appears on the page.

## 9. Deltas vs. current implementation

This mockup is a from-scratch alternate design, not an incremental change. Notable conflicts with
what `CLAUDE.md` / the current codebase already establish:

| Aspect                   | Current app (`CLAUDE.md` / repo)                                                                  | This mockup                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Information architecture | 5 routes: `/`, `/about`, `/projects`, `/experience`, `/contact`, client-navigated                 | 1 page, anchor-scrolled sections (Home/Record/Projects/Experience/Skills/Contact) — no `/about` equivalent, no distinct routes                           |
| Visual system            | Minimal Tailwind v4, `--accent` blue-600/blue-400, Geist Sans/Mono                                | Full "Industry" wireframe design system: steel-blue `#5980a6`, Barlow/Barlow Condensed, square hairline "blueprint" cards with corner registration marks |
| Styling approach         | Tailwind utility classes                                                                          | Hand-written inline `style="..."` attributes + a separate component-class stylesheet (`styles.css`) — not Tailwind at all                                |
| Dark mode                | `data-theme` toggle (`ThemeToggle.tsx`, `lib/theme-script.ts`), OS-aware, persisted               | None — the mockup is single-theme (light paper ground only); no toggle, no dark palette defined                                                          |
| Scroll-reveal            | `FadeIn` component (`.reveal`/`.reveal.is-visible`, `prefers-reduced-motion` aware)               | Only a single `sheet-in` keyframe for the case-study panel; no scroll-reveal system                                                                      |
| Contact form             | Real submit → `app/api/contact/route.ts` (Resend-backed email send)                               | Local-only stub: `setState({sent: true})`, no network call, no `route.ts` equivalent                                                                     |
| Nav on mobile            | Hamburger menu (`Menu`/`Close` icons)                                                             | Links simply disappear under 620px, no replacement                                                                                                       |
| Content                  | `data/*.ts` not yet created; About/Projects/Experience pages are still "coming soon" placeholders | Full real content already written (8 real projects, real timeline, real skills) — the richest content source available right now                         |
| Skills placement         | Lives on `/about` per an explicit IA decision documented in `CLAUDE.md`                           | Lives in its own `#skills` section on the single page                                                                                                    |

None of this has been applied to the app. Treat the above as the decision points to resolve before
any implementation work starts.

## 10. Open questions before implementing

1. **IA**: adopt the mockup's single-page structure (contradicts the documented 5-route plan), or
   port its visual language into the existing multi-route shell?
2. **Design system**: fully replace Tailwind/Geist/blue-accent with "Industry" (Barlow fonts,
   steel-blue, blueprint motif), or treat this as inspiration and adapt selectively?
3. **Dark mode**: the mockup has none — does the existing toggle get dropped, or does "Industry"
   need a dark variant designed (the ramps exist for it, the mockup just never uses them)?
4. **Contact form**: keep the real Resend-backed submit behavior (current app) and only restyle,
   rather than reverting to the mockup's local-only stub?
5. **Content**: this mockup's `PROJECTS`/`TIMELINE`/`SKILLS` data is real and far more complete than
   anything currently in the repo (which has no `data/*.ts` yet) — likely worth lifting as the
   actual content source regardless of which visual direction is chosen.
6. **AWS Order Management** project entry has a placeholder repo URL (`github.com/AfikHaviv`
   instead of a real repo slug) — needs the actual repo link before shipping.
