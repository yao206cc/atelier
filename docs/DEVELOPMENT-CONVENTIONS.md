# Development conventions

Status: **Active** (process rules). Companion to `AGENTS.md`, which stays the
top-level agent guide; this file adds the three rules the project was missing:
docs first, a change budget, and local gates that make both real.

## 1. Docs first

### 1.1 The workflow

```text
   spec (Draft)  ──maintainer approves──▶  spec (Approved)
        │                                      │
        │ agent may revise; no code             ▼
        ▼                               spec (Implementing) ──▶ code
   amend: back to Draft                        │
                                               ▼
                                      verify ──▶ spec (Done) + evidence
```

| Step | Rule |
| --- | --- |
| Before any UI change | The page or component has a spec in `docs/` with `Status: Approved`. No spec, no code. |
| Before any code fix | See §3: an issue note exists; if the fix changes anything a visitor can see, the design decision is in the spec first. |
| While implementing | Build what the spec says. If the spec is wrong or incomplete, stop, amend the spec (back to `Draft`), get it re-approved, then continue. |
| A spec's `Draft` status | An agent may not move a document to `Approved`, and may not start code from a `Draft`. |
| After implementing | Record evidence (commands run, results, screenshots) in the spec's Evidence section and move it to `Done`. |

### 1.2 What counts as a spec

Small is fine; missing is not. A spec must state:

```markdown
# <title>
Status: Draft | Approved | Implementing | Done
Revision: 1          <!-- bump when an approved spec changes; approval is per revision -->
Scope:               <!-- files, pages, components touched — and explicitly not touched -->
Decisions:           <!-- the choices made, with the alternative rejected and why -->
Do:                 <!-- observable behaviour and visual result, precise enough to test -->
Don't:              <!-- behaviours, files and layers that must not change -->
Verify:             <!-- commands and viewport checks that prove Do and Don't -->
Evidence:           <!-- filled in when Done: commands, outputs, screenshot paths -->
```

The brand-level spec is `docs/BRAND-DESIGN-SYSTEM.md`; page-level work is specified
in `docs/design/` and must reference the brand tokens by name, never by value.

## 2. Change budget — no large-scale refactoring

The product works; the problem is how it looks and how the styles are organised.
Change accordingly.

| Kind of change | Allowed | Not allowed |
| --- | --- | --- |
| **Design** (the exception) | Restyling any page; rewriting stylesheets; adding, removing or reordering presentational markup; deleting markup whose only purpose was the old look. | Changing what a control *does*: Server Actions, redirects, form fields, validation, URLs, i18n keys' meaning, session state. |
| **Code fix** | The smallest change that removes a defect, with a test that fails before and passes after. | Fixing something else "while here"; renames; moving files between layers; new abstractions. |
| **Everything else** (layers, routes, services, state, dependencies) | Only with its own approved spec. | Drive-by restructuring. |

Hard limits per commit:

- One spec per commit series; a commit implements one `Do` item or closes one issue.
- A code fix is ≤ 150 changed lines outside tests. Larger means the problem needs a
  spec, not a bigger diff.
- No new runtime dependency without a spec that says why an existing one cannot do it.
- No new directory under `src/`; no new CSS file while `src/styles/theme.css` exists
  as an override layer (the refactor plan collapses it; do not add to it).

If a task seems to need a large refactor, stop and write the spec. The maintainer
decides whether to fund it.

## 3. Code fixes

1. **Record the issue.** Add an entry to `docs/design/UI-AUDIT-2026-11-30.md`
   (or its successor ledger) with an ID, evidence (`file:line`), and the user-visible
   symptom. Reproduce it first; a suspicion is not an issue.
2. **Decide if it is visible.** If the fix changes anything a visitor sees — even
   spacing or a label — the target state goes into the relevant spec (`Draft` →
   `Approved`) before the fix.
3. **Fix the cause**, within the budget in §2. Not the symptom, not the neighbours.
4. **Prove it.** A test that failed before and passes after; for visual fixes, a
   before/after screenshot at 1440 and 390.
5. **Close the issue** with the evidence and the commit reference.

## 4. Local gates

Both run from `.githooks/pre-commit`. Install once per clone:

```bash
npm run hooks:install      # git config core.hooksPath .githooks
```

| Gate | Script | Blocks a commit that… |
| --- | --- | --- |
| Secrets | `scripts/check-secrets.mjs` | would publish a credential. |
| Docs first, rule 1 | `scripts/check-doc-gate.mjs` | changes a **design surface** (`src/styles/`, `src/components/`, `*.tsx` under `src/app/`) without also changing `docs/` or `design/`. |
| Docs first, rule 2 | `scripts/check-doc-gate.mjs` | adds a colour literal outside the token files: hex in TSX (except the `theme-color` meta) or in any stylesheet other than `src/styles/tokens.css`. Only *added* lines are checked. |

Dry run without committing:

```bash
node scripts/check-doc-gate.mjs                 # what is staged now
node scripts/check-doc-gate.mjs --files src/styles/home.css   # rule 1 only
```

Escape hatch, meant for a change that truly has no spec (a typo, a reverted
experiment):

```bash
DOC_GATE_SKIP="<reason>" git commit -m "<subject> (doc gate skipped: <reason>)"
```

The reason is printed by the hook and must appear in the commit message. A skipped
gate on a visible change is a convention violation, reviewable as such.

What the hook does **not** cover, honestly: the logic layers
(`src/application`, `src/domain`, `src/infrastructure`, `src/i18n`) are governed by
§2–§3 as process, not by the hook; and it cannot tell an *approved* spec from a
`Draft` one — the `Status` line is honoured by the agent reading it.

## 5. Verification by change type

| Change | Must run |
| --- | --- |
| Any code | `npm run typecheck` |
| Logic, pricing, i18n, generator | `npm run test` |
| Styles or markup | `npm run build`, then against a running server: `node scripts/smoke.mjs`, `node scripts/responsive-check.mjs`, `node scripts/audit-ui.mjs`, `node scripts/audit-flow.mjs` |
| Studio → basket → checkout journey | `node scripts/e2e.mjs` |
| Before a release | `npm run check` |

Visual work additionally records screenshots at **1440, 768 and 390** (`node scripts/shots.mjs`)
in the spec's Evidence section. "Looks right" without a screenshot is not evidence.

> The Puppeteer scripts take the browser from `CHROME_PATH` first and then the platform
> default (`scripts/lib/browser.mjs`). Verified on macOS on 2026-11-30; not re-verified on
> Windows since the change — set `CHROME_PATH` there if the default is not found.

## 6. Commits

```text
design(<area>): <what a visitor sees differently>   [spec: <doc>#<revision>]
fix(<area>): <symptom removed>                     [issue: <ID>]
docs(<area>): <what was decided or recorded>
```

The `[spec]` / `[issue]` tag is what makes a change traceable from `git log` to its
document. Never commit with `--no-verify` on this repository.
