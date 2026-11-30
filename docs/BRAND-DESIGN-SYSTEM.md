# Brand design system

Status: **Implementing.** Revision: 1.

Approved on 2026-11-30. The maintainer delegated the design choices with the
instruction that the style be unified and that UI and interaction design are not
constrained; the recommended option of each decision was therefore taken:
**D1 = A** (warm print room), **D2 = A** (Inter only), **D3 = A** (delete
decorative labels, keep informative ones as captions). The options stay below as
the record of what was considered.

Scope: the visual system for every page of Personal Art Studio — tokens, type,
components, page archetypes, copy voice, accessibility floor. It absorbs
`design/DIRECTION.md` ("Print room") and replaces the suggested palette in
`AGENTS.md` §4.2 and the description in `README.md` › Design system.

## 0. Why this document exists

The site currently has four disagreeing descriptions of its own brand:

| Source | Ground | Signal colour | Display type |
| --- | --- | --- | --- |
| `PRD.md` §5.2 | warm white, cream, beige | brown, taupe, sage; avoid blue | — (clear hierarchy) |
| `AGENTS.md` §4.2 (suggested) | `#F8F6F1` | taupe `#827B69` | serif headings (§4.3) |
| `design/DIRECTION.md` | photo-paper white `#FBFBFA` | electric cobalt `#0038FF` | Inter only |
| `src/styles/theme.css` (as built) | `#fbfbfa` | **ink `#111111`** — cobalt was never implemented | Inter only, Fraunces retired but still declared |

Code that follows `tokens.css` renders one brand; code that follows `theme.css`
renders another; the PRD describes a third. No amount of component polish fixes
that. This document makes one set of decisions and becomes the only place values
live.

## 1. Decisions

Each decision lists the options that were considered. The losing documents
(PRD §5.2, AGENTS §4, DIRECTION.md) were amended in the same change so the
precedence chain stops contradicting itself.

### D1 — Ground and signal colour

| Option | Ground | Signal | Reads as | Cost |
| --- | --- | --- | --- | --- |
| **A. Warm print room** *(chosen)* | warm paper, between the two whites `#F6F3EC` | one warm oxide red-orange, print-shop coded `#C2451E`, only for actions, focus and the active frame number | a working print studio; warm per PRD; distinct from the cream-and-terracotta template | re-tune tokens; one rewrite (`::selection` still uses `--accent-soft`) |
| B. Print room as written in DIRECTION.md | `#FBFBFA` | cobalt `#0038FF` | crisp, contemporary, slightly cold | contradicts PRD "Warm" and "avoid blue"; PRD must be amended |
| C. As currently built | `#fbfbfa` | ink only | neutral gallery; no brand signal | none; the brand stays unrecognisable |

Why A: the PRD is the higher authority and asks for *warm*; "cream + terracotta"
is the generic generated look `design/skills/frontend-design` warns about, so the
answer is not to go back to it either. A warm neutral with a single oxide signal
keeps Print room's discipline and the PRD's temperature.

Measured for the two candidates: signal on ground **4.55:1** (passes AA for text
with no margin — which is why buttons stay ink-grounded and the signal is reserved
for focus, active state and small marks), signal against ink **3.65:1** (passes the
3:1 UI boundary), ink on ground **16.61:1**. The final value is tuned against real
artwork in revision 1; it must not drop below 4.5:1 on the ground.

### D2 — Typography

| Option | Rule | Trade-off |
| --- | --- | --- |
| **A. One family, Inter** *(chosen)* | Display 400/500 at tight tracking; body 17px/1.6; no second family; delete the Fraunces `@font-face` block and files | Already built; calm; lets artwork carry personality. Less "editorial" than a serif. |
| B. Serif display + Inter | A display serif for `h1`/`h2` only; must not be Fraunces-at-400 (the template tell) | More "art brand"; a second font to license, load and keep consistent; reverses work already done. |

Either way: hierarchy comes from size, weight and space — never from ALL-CAPS
eyebrows, middle-dot metadata strings or accent-coloured words inside a headline.

### D3 — Label markup (the hidden `.eyebrow` elements)

Fifteen `.eyebrow` spans are still rendered and translated but hidden by
`theme.css:65-67` (`display: none`). One of them carries the order reference on the
confirmation page (`src/app/[locale]/order/[reference]/page.tsx:26`).

| Option | Rule |
| --- | --- |
| **A. Delete what carries no information, keep what does** *(chosen)* | Remove decorative eyebrows from markup and dictionaries; where the text is information (order reference, artwork subject), restate it as a visible caption in the caption system. |
| B. Keep hiding | Zero work; dead strings in both dictionaries; the hidden order reference stays invisible. |

Option A touches i18n dictionaries, so it is done as its own spec after this one is
approved (`docs/design/UI-REFACTOR-PLAN.md` › Phase 3).

## 2. Principles (not in dispute)

These are shared by the PRD and `design/DIRECTION.md`; they bind whatever D1–D3
decide.

1. **Artwork carries the page.** Images and empty space do the work; chrome recedes.
2. **One signal colour, for action only.** Never decoration, never a second accent.
3. **Structure is information.** No hairlines, numbering, eyebrows or rules unless
   they encode something (a real sequence, a real grouping).
4. **A premium art brand, not a SaaS.** No rounded card grids, no stat panels, no
   gradients, no glass, no shadows except the single plate shadow.
5. **Motion answers a person.** Hover, drag, open, confirm. No entrance animation
   per section. Scroll-linked drift on the hero plate (`scroll-motion.css`) is
   allowed as the one exception and is reviewed in Phase 2.
6. **Warm, plain copy.** Labels say what happens; no copy that explains the interface.
7. **Works without JavaScript.** Server-rendered pages; three client islands only.

## 3. Tokens

Single source: `src/styles/tokens.css`. After Phase 1 of the refactor plan no other
file defines a token and no component holds a colour literal (enforced by
`scripts/check-doc-gate.mjs`, rule 2). Values marked *(current)* were already
built before this revision.

### 3.1 Colour

| Token | Role | Value |
| --- | --- | --- |
| `--paper` | page ground | `#F6F3EC` |
| `--paper-raised` | inputs, quiet surfaces | `#FBFAF7` |
| `--paper-deep` | pressed/hover surfaces | `#EBE6DA` |
| `--ink` | text, primary button ground | `#16140F`, warm black, never `#000` |
| `--ink-deep` | primary button on hover; ground of the dark bands | `#0B0A08` |
| `--ink-deep-raised` | image placeholder on a dark band | `#1A1814` |
| `--ink-soft` | secondary text | `#3A362D` |
| `--muted` | metadata; 5.2:1 on `--paper`, 4.6:1 on `--paper-deep` | `#6B655A` |
| `--line` | the one permitted rule, for separating table-like data (basket, checkout) | `ink` at 14% |
| `--signal` | actions, focus ring, active frame number, required-field marker | `#C2451E` |
| `--signal-ink` | text placed on `--signal` | `#FBFAF7`, 4.8:1 |
| `--success`, `--error` | form feedback only, derived from ink/signal family | `#4D6449`, `#A03F31` |
| `--footer` | the black closing block | `--ink` |

**On the dark bands** (home cover, contact sheet, footer) paper and ink swap
roles. These are the same two colours, not a second palette: `--paper-on-ink`
`#ECE8DF` (body), `--muted-on-ink` `#B3ADA1` (metadata, 8.9:1), `--line-on-ink`,
`--line-strong-on-ink`. The signal colour passes 3:1 on ink (3.9:1) for marks
and frame numbers, but **signal text goes only on paper**: on `--paper-deep` it
is 4.05:1.

Retired (2026-11-30): `--accent`, `--accent-soft`, `--moss`, the `--color-*`
compatibility aliases, and the cobalt hover `#002BC4` that survived from the
first Print room pass. Every use was rewritten to a token above.

### 3.2 Typography

| Token | Role | Value |
| --- | --- | --- |
| `--font` | everything | `Inter`, system-ui fallback *(current)* |
| `--text-display` | hero statement | `clamp(3rem, 7.2vw, 6.2rem)`, line-height 0.95, tracking −0.045em *(current)* |
| `--text-h2` | section statement | `clamp(1.75rem, 3.2vw, 2.75rem)`, 1.05, −0.03em |
| `--text-h3` | sub-section | `1.375rem`, 1.2, −0.02em |
| `--text-body` | body *(current)* | `17px`, 1.6 |
| `--text-sm` | captions, meta | `0.9375rem` (15px) |
| `--label`, `--text-xs` | functional labels only: buttons, stepper, nav meta, badges | `0.8125rem` (13px) — **floor; nothing renders below** |
| `--measure` | line length | ≤ 34em for prose; ≤ 44em for lede |

Weights: 400 body, 500 for buttons and active states only. `--tracking` is
`0.12em` and is used only with `--label`.

Measured before the type pass (2026-11-30): 97 hardcoded font sizes below
15px across the stylesheets, the smallest `0.54rem` (about 8.6px), none of them
tokens. All were folded into `--label` and `--text-sm`. Uppercase is still
applied by about 50 rules; the label pass (refactor plan Phase 3) decides which
of them are functional and removes the rest.

### 3.3 Space, shape, elevation, motion

| Token group | Value |
| --- | --- |
| `--space-1…--space-10` | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 104 · 144 *(current)* |
| `--gutter` | `clamp(20px, 4vw, 56px)` *(current)* |
| `--container` | 1360px; `--container-narrow` 760px *(current)* |
| `--radius` | `0` everywhere except round controls (radio, avatar, frame dots) |
| `--plate-shadow` | the only shadow; under the hero/compare plate |
| `--ease` | `cubic-bezier(0.22, 0.61, 0.36, 1)`; durations 120ms (hover/press) · 200ms (open/close) |

Breakpoints: `720px` (phone ↔ tablet) and `1024px` (tablet ↔ desktop), as today.
Layouts are written mobile-first; the studio and basket have their own mobile
composition rather than a shrunk desktop one.

## 4. Components

| Component | Rule |
| --- | --- |
| **Primary button** | Ink ground, paper text, no radius, min-height 44px, full-width on phone under 720px. Hover darkens one step; press scales to 0.98. Never the signal colour as a large ground — signal is for focus, active state and small marks. |
| **Secondary / quiet button** | Text with a 1px ink underline offset 4px; same target size. |
| **Links in prose** | Underlined; no `→` glyph. |
| **Form fields** | 1px `--line` box, no radius, 17px text, 48px height; label above, always visible (no placeholder-as-label); error text below in `--error` with `aria-describedby`. |
| **Radio / choice cards (style, size, frame)** | Real 44px targets; selected state = 2px `--signal` outline on an ink ring; one caption system for every image card. |
| **Focus** | 2px `--signal` outline, 2px offset, on every interactive element; never removed. |
| **Image cards** | One aspect ratio per collection; `object-fit: cover`; visible caption = title + one meta line; loading placeholder in `--paper-deep`; error fallback image. |
| **Header** | Brand left, nav centre, basket right; 72px on desktop; menu is a full-screen sheet under 720px. |
| **Contact sheet** | The one dense, dark, colourful band: full-bleed ink ground, six frames, frame numbers in `--signal`, scroll-snap. |
| **Before/after plate** | Draggable; paper mat; the only shadow. |
| **Stepper (studio)** | Numbers are allowed here because the flow *is* a sequence; current step in `--signal`, done steps in ink, future in `--muted`. |
| **Footer** | Black block, paper text, closes every page. |
| **Toast / inline notice** | Inline, above the related control; no browser alerts. |

## 5. Page archetypes

| Archetype | Pages | Composition |
| --- | --- | --- |
| Editorial | Home, Our Story | Full-bleed hero plate → statement → contact sheet → cases → process → products → black footer. Sections stack on one centred axis. |
| Collection | Gallery, Shop | Edge-aligned grid of image cards; filter row as text links; no card containers. |
| Detail | Gallery item, Product | One large plate left (or top on phone), narrow information column right. |
| Flow | Studio ×6 | Progress bar under the header; one decision per screen; canvas stays prominent; AI conversation as a side panel on desktop, a bottom sheet on phone. |
| Commerce | Cart, Checkout, Order | Narrow column; table-like rows separated by `--line`; totals right-aligned; demo-checkout notice always visible. |

Each page gets a one-page spec in `docs/design/` before it is restyled
(`DEVELOPMENT-CONVENTIONS.md` §1.2), referencing these tokens by name.

## 6. Copy voice

Warm, plain, specific. British English; the UI says *basket* (the `/cart` URL is
not changed). Headlines say one thing; no slogan stacks; no words explaining the
interface ("Scroll to explore"). Brand name is never hard-coded (`src/config`).
Chinese pages carry the same voice, not a literal translation.

## 7. Accessibility floor

WCAG 2.2 AA: body text ≥ 4.5:1, large text ≥ 3:1, UI borders and focus ≥ 3:1
against adjacent colours; targets ≥ 44×44; nothing under 13px (body 17px,
captions 15px); visible focus;
`prefers-reduced-motion` honoured; every image has `alt`; every field a label;
no horizontal overflow at 360px.

## 8. Changing this document

1. Propose: raise the revision number, set `Status: Draft`, describe the change under a new `## Change log` entry.
2. Approve: maintainer moves it to `Approved`.
3. Implement: tokens first (`tokens.css`), then components, then pages — each with
   its own page spec.
4. Record evidence; set `Done`.

## Change log

| Revision | Status | Change |
| --- | --- | --- |
| 0 | Draft | First consolidation of PRD §5.2, `AGENTS.md` §4, `design/DIRECTION.md` and the built `theme.css` values. Opens D1–D3. |
| 1 | Approved → Implementing | Maintainer delegated the design choices (2026-11-30); D1-A, D2-A, D3-A taken. Candidate values in §3.1 become the tokens. |
| 1 | Implementing | Tokens landed in `src/styles/tokens.css` as the single `:root`; on-ink tokens and `--ink-deep-raised` added; type floor set at 13px / 15px with measured contrast values. |
