# AI skills for this repository

Which skills are installed, what each one is for, and what was considered and left
out. Skills inform execution; they never override the product or the brand
(precedence: `docs/README.md`).

## Installed — project level, `.agents/skills/`

Copied into the repository (`--copy`), so they are pinned with the code and work
offline. Invoked by the model when the task matches.

| Skill | Role | Use it for | Source · licence |
| --- | --- | --- | --- |
| `design-taste-frontend` | Design | Building, redesigning or polishing a page; anti-template checklist; `copy-lint`, layout checker and finish gate. Its description covers redesigning inside an existing project. | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) · no licence file shipped |
| `impeccable` | Design · review | Critique, audit, polish, simplify; capturing a design system as `DESIGN.md` + tokens; UX copy. Stack-agnostic. | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) · Apache-2.0 |
| `ui-ux-pro-max` | Design reference | Searchable styles, palettes, font pairings, UX rules; accessibility and responsive checklists. | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · no licence file shipped |
| `web-design-guidelines` | Code review | Static review of UI code against Vercel's Web Interface Guidelines; `file:line` findings. Bundled rules, no network. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) · MIT |
| `web-design-reviewer` | Visual review | Inspecting a running site for responsive, accessibility, consistency and layout breakage; produces a review report before any fix. | [github/awesome-copilot](https://github.com/github/awesome-copilot) · MIT |
| `emil-design-eng` | Craft | Interaction polish: press/hover states, popover origin, transitions vs keyframes, drag details. | [emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT |
| `animate` | Motion | Adding a specific motion or transition. | [emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT |
| `review-animations` | Motion review | Critiquing existing motion. | [emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT |
| `vercel-react-best-practices` | Code review | React/Next.js performance and component patterns. Directory is `react-best-practices/`. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) · MIT |

## Installed — vendored references, `design/skills/`

Read before visual work; not auto-invoked.

| Skill | Role | Source |
| --- | --- | --- |
| `frontend-design` | Distinctive frontend aesthetics; names the "generated look" tells to avoid. | [anthropics/skills](https://github.com/anthropics/skills) |
| `ui-design` | Per-topic reference checklists (buttons, forms, motion, imagery, a11y, tokens…). `scripts/audit-ui.mjs` audits against its `checklist.md`. | [JuanEliasJabib02/ui-design-skill](https://github.com/JuanEliasJabib02/ui-design-skill) |

## Which skill for which task

| Task | Skills, in order |
| --- | --- |
| Audit the current UI before planning | `web-design-reviewer` (visual) → `web-design-guidelines` (code) → `ui-design` checklist |
| Write or amend `BRAND-DESIGN-SYSTEM.md` | `impeccable` (document a system) → `design-taste-frontend` (anti-template) → `frontend-design` |
| Redesign a page | `design-taste-frontend` → `ui-ux-pro-max` (lookup only) → `emil-design-eng` (states) |
| Review a finished page | `impeccable` (critique) → `web-design-guidelines` → `review-animations` |
| Fix a React/Next.js defect | `vercel-react-best-practices` |
| Add motion | `animate` → verify with `review-animations` |

Whatever a skill suggests, the approved tokens, typefaces and composition rules win.
`ui-ux-pro-max` in particular will happily propose palettes and font pairings;
use it to check a decision, not to make one.

## Surveyed and deliberately not installed

Searched the public registry (skills.sh) on 2026-11-30.

| Skill | Installs | Why not |
| --- | --- | --- |
| `Leonxlnx/taste-skill@redesign-existing-projects` | 458K | The registry still lists it, but the repository at `HEAD` contains only `skills/taste-skill/` (`design-taste-frontend`, installed), whose description covers redesign. Nothing separate to install. |
| `accesslint/skills@accessibility-audit` | 1.6K | Orchestrates AccessLint's MCP plugin tools (`accessibility-scan`, `accessibility-inspect`), which are not in the repository. Installing it alone gives a skill that calls tools that do not exist. Revisit if the plugin is adopted. |
| `langgenius/dify@frontend-code-review` | 10K | Written for Dify's stack (Tailwind, shadcn/ui). Conflicts with this project's plain-CSS, server-rendered setup. |
| `designed-by-ai/skills@design-mobile-apps`, `uizze.sh@ui-taste`, `emilkowalski@apple-design` | 1.7M / 1.2M / 341K | Mobile-app and iOS directions; this is a responsive website. |
| `ui-ux-pro-max` extras (`design`, `design-system`, `brand`, `ui-styling`, …) | — | Dropped by the original install: competing design authority (`ui-styling` prescribes shadcn/Tailwind). |

## Install notes for this machine

`npx skills add` clones the whole repository and hung in `index-pack` for minutes on
this network (taste-skill ≈ 30 MB, awesome-copilot ≈ 113 MB); the GitHub REST API
was rate-limited for the shared egress IP. What worked: download the tarball from
`https://codeload.github.com/<owner>/<repo>/tar.gz/HEAD`, extract only the skill
directory plus the repository `LICENSE` into `.agents/skills/<name>/`.
`npx` lives under `~/.nvm/versions/node/<version>/bin`, not on the default `PATH`.

Review a skill before copying it in: read its `SKILL.md` for stack prescriptions
(Tailwind, shadcn, Framer) and for tools it assumes; record the result in this file.

## Updating

```bash
npx skills@latest update            # project-scoped skills
npx ui-ux-pro-max-cli update
```

After an update, re-read `SKILL.md` for new prescriptions and amend this file.
