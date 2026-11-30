# Documentation

Everything an agent or a developer must read before changing this repository. The
product lives in `PRD.md`; this folder holds the specs that turn it into UI, the
rules for changing code, and the record of what was decided and why.

## The rule this folder exists to enforce

**Documentation first.** No UI or code changes before the relevant spec exists, is
current, and has been approved. Implementation follows the spec line by line; when
the spec turns out to be wrong, the spec is amended first, then the code.
The full workflow, change budget and local gates are in
[`DEVELOPMENT-CONVENTIONS.md`](./DEVELOPMENT-CONVENTIONS.md).

## What lives here

| Document | Role | Status |
| --- | --- | --- |
| [`BRAND-DESIGN-SYSTEM.md`](./BRAND-DESIGN-SYSTEM.md) | The brand's tokens, type, components and page rules. The single design authority. | **Implementing — revision 1** (D1-A, D2-A, D3-A taken) |
| [`DEVELOPMENT-CONVENTIONS.md`](./DEVELOPMENT-CONVENTIONS.md) | Docs-first workflow, change budget, bug-fix workflow, local gates, verification. | Active |
| [`AI-SKILLS.md`](./AI-SKILLS.md) | Which skills are installed, what each is for, what was surveyed and left out. | Active |
| [`design/UI-AUDIT-2026-11-30.md`](./design/UI-AUDIT-2026-11-30.md) | Evidence-backed findings about the current UI code and docs. | Active — the refactor's baseline |
| [`design/UI-REFACTOR-PLAN.md`](./design/UI-REFACTOR-PLAN.md) | Phased plan for the UI refactor, with do / don't / verify per phase. | **Implementing — revision 1** (Phases 0–1 done) |

Outside this folder, and still authoritative:

| Document | Role |
| --- | --- |
| `PRD.md` | Product requirements. Highest authority after safety and correctness. |
| `AGENTS.md` | Agent operating rules; points here for design and process detail. |
| `ARCHITECTURE.md`, `PLAN.md` | Stack decisions and delivery history. |
| `design/DIRECTION.md` | The one-page "Print room" direction note; absorbed into `BRAND-DESIGN-SYSTEM.md`. |
| `design/skills/` | Vendored reference skills (`frontend-design`, `ui-design`) with their checklists. |

## Precedence

When documents disagree, the earlier item wins:

1. User safety, security and privacy.
2. Correctness of creation and transaction flows.
3. Explicit current request from the maintainer.
4. `PRD.md`.
5. `docs/BRAND-DESIGN-SYSTEM.md`.
6. `AGENTS.md`, `ARCHITECTURE.md`.
7. Installed skills and personal preference.

A skill never overrides an approved token, typeface or composition rule. If a
conflict is found between documents at the same level, stop and raise it; do not
pick silently.

## Document lifecycle

Every spec carries a `Status` line in its header.

```text
Draft → Approved → Implementing → Done
          ↑__________ amend (back to Draft) __________↓
```

| Status | Meaning | Who moves it |
| --- | --- | --- |
| Draft | Written, not agreed. **No code may be written from it.** | Agent writes; agent may revise |
| Approved | Maintainer has read it and agreed the decisions. Code can be written, only what the spec says. | Maintainer only |
| Implementing | Code is being written against this revision. Spec changes require a new revision. | Agent, after `Approved` |
| Done | Implemented, verified, evidence recorded in the spec's Evidence section. | Agent, after verification passes |

Only the maintainer moves a document from `Draft` to `Approved`. An agent must not
approve its own spec, and must not treat silence as approval.

## Reading order for a new session

1. `AGENTS.md`
2. This file
3. `docs/DEVELOPMENT-CONVENTIONS.md`
4. `docs/BRAND-DESIGN-SYSTEM.md`
5. The spec or plan for the task at hand
