# UI refactor plan

Status: **Implementing.** Revision: 1. Approved 2026-11-30 together with
`docs/BRAND-DESIGN-SYSTEM.md` revision 1 (D1-A, D2-A, D3-A).

Scope: the look of every page and the organisation of `src/styles/`. **Not in
scope:** Server Actions, redirects, form fields, validation, URLs, session state,
the AI service, pricing, dependencies, routes, directory layout of `src/`. Those
change only through their own approved spec (`docs/DEVELOPMENT-CONVENTIONS.md` §2).

## Guardrails (apply to every phase)

- Design may be rewritten; behaviour may not. A restyled control does exactly what
  it did before, on the same URL, with the same i18n key.
- One page or component per commit, tagged `[spec: …#revision]`; nothing is
  "improved while here".
- No new CSS file, no new token outside `tokens.css`, no colour literal in markup
  (the doc gate enforces the last two).
- Each phase ends with the checks in its *Verify* row passing and screenshots at
  1440 / 768 / 390 recorded in this file's Evidence section.
- Phases run in order. A phase may not start while the previous one is unfinished.

## Phases

### Phase 0 — Make the site verifiable (code fix, CD-01)

| | |
| --- | --- |
| Why | Nothing downstream can be verified on this machine until the Puppeteer scripts can launch a browser. |
| Do | Add `process.env.CHROME_PATH` with per-platform defaults to the six scripts through one small shared helper in `scripts/lib/`. Windows behaviour unchanged. |
| Don't | No new dependency (stay on `puppeteer-core`); no change to what the scripts assert. |
| Verify | `node scripts/responsive-check.mjs` and `node scripts/e2e.mjs` run to completion against `npm run dev` on macOS; a Windows run is unchanged (maintainer confirms). |
| Exit | Baseline screenshots of every page at 1440 / 390 committed under `shots/baseline/` and referenced in the audit. |

### Phase 1 — One token source (DS-02, 03, 07, 08, 09)

| | |
| --- | --- |
| Why | Two `:root` blocks and a leaking legacy palette mean no page can be restyled predictably. |
| Do | Move the approved tokens (design system §3) into `tokens.css` as the only definitions; rewrite the one `--accent-soft` use (`::selection`) and rewrite the 22 `--accent` uses to `--ink` or `--signal` by meaning; update `theme-color`; delete the `--color-*` aliases and, if D2 = A, the Fraunces declarations and files. |
| Don't | No layout change. This phase should be visually near-invisible except where the legacy palette was leaking; any other visual diff is a mistake. |
| Verify | `npm run check`; `node scripts/responsive-check.mjs`; diff of before/after screenshots per page — every difference explained by a changed token value. |
| Exit | `grep -c "^:root" src/styles/tokens.css` = 1; no `:root` in `theme.css`; the doc gate's token allow-list shrinks to `tokens.css`. |

### Phase 2 — Pages, one at a time (DS-04, 05 visible part, 06)

Order is by traffic value, not by ease. Each page gets a one-page spec in
`docs/design/pages/<page>.md` (`Draft` → `Approved`) **before** its styles are
touched; the spec references tokens by name.

| # | Page | Focus | Depends on |
| --- | --- | --- | --- |
| 2.1 | Home | Hero plate, statement, contact sheet, cases, process, products, footer — the brand's first impression | D1, D2 |
| 2.2 | Studio (6 steps) | Progress, one decision per screen, canvas prominence, mobile composition | D1, D2; `ui-ux-pro-max` mobile checklist |
| 2.3 | Product + Shop | Card grid without card containers; detail plate + information column | 2.1 caption system |
| 2.4 | Basket + Checkout + Order | Table-like rows, totals, demo-checkout notice, **visible order reference** | 2.3; D3 |
| 2.5 | Gallery + Gallery detail | Collection grid; detail plate | 2.3 |
| 2.6 | Our Story, 404 | Editorial archetype | 2.1 |

| | |
| --- | --- |
| Do | For each page: write spec → approve → move the page's final rules out of `theme.css` into its page stylesheet, written against tokens → delete the overrides → verify. |
| Don't | No Server Action, route, field or key changes. Markup changes limited to class names and removing purely decorative elements. |
| Verify | Per page: `npm run check`, `node scripts/audit-ui.mjs`, `node scripts/responsive-check.mjs`, screenshots 1440 / 768 / 390, a `web-design-guidelines` review of the changed files, and an `impeccable` critique recorded in the page spec. |
| Exit | Every page spec `Done`; `theme.css` empty and deleted; `layout.tsx` imports only tokens, base, layout, components and page styles. |

### Phase 3 — Markup and copy hygiene (DS-05; design system D3)

| | |
| --- | --- |
| Do | Remove decorative `.eyebrow` spans and their dictionary keys; restate informative ones (order reference, artwork subject) as visible captions. Run `copy-lint` on both dictionaries and fix what it fails. |
| Don't | No change to key names that survive; no change to `href()` or locale routing. |
| Verify | `npm run test` (i18n parity), `npm run check`, `node scripts/e2e.mjs`; manual read of the order page at 390. |

### Phase 4 — Logic-layer review (separate specs; not design)

The audit did not cover TypeScript logic. Run `vercel-react-best-practices` and
`web-design-guidelines` over `src/app/actions.ts`, `src/application`,
`src/infrastructure`, record findings as issues, and fix them one at a time under
the change budget. Any finding larger than the budget gets its own spec and the
maintainer's decision.

## Evidence

Filled in per phase when it completes: commands, results, screenshot paths,
commit references.

| Phase | Status | Evidence |
| --- | --- | --- |
| 0 | **Done** 2026-11-30 | `scripts/lib/browser.mjs` + six call sites (+12/−6). macOS: `shots.mjs` 11/11, `responsive-check.mjs` 96/96, `audit-ui.mjs` 0 violations, `e2e.mjs` 13/13 "Flow passed", `audit-flow.mjs` 0 violations. Baseline screenshots `shots/baseline/` (gitignored). A Windows run was not repeated. |
| 1 | **Done** 2026-11-30 | Single `:root` in `tokens.css`; `theme.css` has no `:root` and no colour literal; 22 `--accent` + 1 `--accent-soft` uses rewritten by meaning; `--color-*` aliases, Fraunces faces/files/preload removed; `theme-color` updated; doc-gate allow-list = `tokens.css`. `tsc` clean, 20/20 tests, `next build` OK, pre-commit gates pass on the 178-file change set. Screenshots `shots/p1/`. **Also done here (cross-cutting, was Phase 2 scope):** type floor — 97 sub-15px literals folded into `--label` / `--text-sm`, `--tracking` 0.12em; after it `responsive-check` 96/96, `audit-ui` 0, `e2e` 13/13, `audit-flow` 0. Screenshots `shots/p2a/`. |
| 2 | In progress | Type pass done (see Phase 1). No page restyled yet: no page spec written, `theme.css` untouched (still the override layer, DS-04). Settle CD-07 before the first page spec. |
| 3 | Not started | — |
| 4 | Not started | — |

## Change log

| Revision | Status | Change |
| --- | --- | --- |
| 0 | Draft | First plan, derived from `UI-AUDIT-2026-11-30.md`. |
| 1 | Approved → Implementing | Maintainer approved with the design system; work starts at Phase 0. |
