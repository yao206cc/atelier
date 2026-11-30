# Installed skills

Project-level skills for the coding agents working on this repository. The set follows
`docs/AI-SKILLS.md`, which also records what was surveyed and left out, and which skill
to use for which task.

## What is here

| Skill | Directory | Source | Licence | Invocation |
| --- | --- | --- | --- | --- |
| `design-taste-frontend` | `design-taste-frontend/` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) — tasteskill 2.5.1 | no licence file shipped | model |
| `ui-ux-pro-max` | `ui-ux-pro-max/` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | no licence file shipped | model |
| `web-design-guidelines` | `web-design-guidelines/` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT (upstream) | model |
| `web-design-reviewer` | `web-design-reviewer/` | [github/awesome-copilot](https://github.com/github/awesome-copilot) | MIT — `LICENSE` | model |
| `vercel-react-best-practices` | `react-best-practices/` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT (declared in `SKILL.md`) | model |
| `animate` | `animate/` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT — `LICENSE` | model |
| `review-animations` | `review-animations/` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT — `LICENSE` | model |
| `emil-design-eng` | `emil-design-eng/` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT — `LICENSE` | model |
| `impeccable` | `impeccable/` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 — `LICENSE` | model |

The Vercel React skill registers under the name `vercel-react-best-practices` even though its
directory is `react-best-practices`.

`review-animations` shipped with `disable-model-invocation: true`; that line was removed so the
agent can use it during motion reviews like the rest of the set. Everything else is upstream,
unmodified.

## How they were installed

```bash
npx skills@latest add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend -y --copy
npx skills@latest add vercel-labs/agent-skills --skill web-design-guidelines -y --copy
npx skills@latest add vercel-labs/agent-skills --skill react-best-practices -y --copy
npx skills@latest add emilkowalski/skills --skill animate -y --copy
npx skills@latest add emilkowalski/skills --skill review-animations -y --copy
npx ui-ux-pro-max-cli init --ai universal
```

`web-design-reviewer`, `emil-design-eng` and `impeccable` were added on 2026-11-30. On
that network `npx skills add` hung cloning the whole repositories, so they were
taken from `https://codeload.github.com/<owner>/<repo>/tar.gz/HEAD`, extracting only
the skill directory and the repository `LICENSE`. The tarballs of `impeccable` and
`emil-design-eng` hold a second, byte-identical copy of the skill one level deeper
(`impeccable/impeccable/`, `emil-design-eng/emil-design-eng/`); that copy is not kept, so each
skill is listed once. Details in `docs/AI-SKILLS.md`.

The `ui-ux-pro-max` installer also dropped `design`, `design-system`, `brand`, `banner-design`,
`slides` and `ui-styling` into this directory. They are not part of the approved set and were
removed to avoid competing design authority (for example, `ui-styling` prescribes shadcn/Tailwind,
which this project does not use).

## Platform note (Windows)

`ui-ux-pro-max` documents its search script as `python3 …/scripts/search.py`. This machine only
exposes `python` (3.14), so run:

```bash
python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system
```

## Precedence

Skills inform execution; they do not override the product or the brand:

1. Explicit current user request
2. `PRD.md`
3. `docs/BRAND-DESIGN-SYSTEM.md`
4. `ARCHITECTURE.md`
5. Root `AGENTS.md`
6. Installed skills and personal preference

If a skill recommends a palette, typeface, layout system or stack that contradicts the approved
design system, the design system wins. Do not let `design-taste-frontend` or `ui-ux-pro-max`
silently replace approved tokens, fonts or composition rules.

## Updating

```bash
npx skills@latest update   # project-scoped
npx ui-ux-pro-max-cli update
```
