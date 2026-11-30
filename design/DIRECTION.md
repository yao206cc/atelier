# Design direction — "Print room"

> **Status (2026-11-30):** kept as the founding direction note; **no longer a
> source of token values.** It is absorbed into `docs/BRAND-DESIGN-SYSTEM.md`,
> which reconciles it with `PRD.md` §5.2 (its cobalt signal conflicts with the PRD's
> warm, blue-avoiding palette) and with what is actually built. Where the two
> documents differ, the design system wins.

> Written after reading `design/skills/frontend-design` and `design/skills/ui-design`.
> This supersedes the earlier cream/serif/terracotta editorial layer.

## Subject, audience, job

Personal Art Studio turns a photograph, a room or one sentence into an artwork that gets printed, framed or bound.
The audience is UK consumers buying an emotional object — not a gadget, not a dashboard.

The design's job: make the work look like it belongs in a contemporary *print studio* (paper, ink, contact sheets,
registration marks), not in a stationery boutique.

## The defaults we are leaving behind

Anthropic's `frontend-design` skill names the exact cluster this site was built from: warm cream (#F4F1EA),
high-contrast serif display, terracotta accent, hairline rules, zero radius, ALL-CAPS eyebrow labels above every
heading, meta strings joined with middle dots, and a `→` on every link. Each is legitimate in isolation; together
they read as the default generated aesthetic.

## The new direction

| Axis | Decision |
| --- | --- |
| Ground | A neutral photo-paper white `#FBFBFA`, not cream. Ink `#111`, never `#000`. |
| Signal | One electric cobalt `#0038FF`, used **only** for actions and the active frame number. |
| Type | One family: Inter. Display at weight 400 with tight tracking (-0.04em); body 17px/1.6. Fraunces is retired. |
| Structure | Images and empty space carry the page. No hairlines, no numbering-as-decoration, no eyebrow labels. |
| The bold move | A **contact sheet**: a full-bleed black band of six frames with frame numbers, scrollable with snap — the one place colour and density live. |
| End matter | Footer becomes a black block, so the page closes on ink instead of drifting off. |

## Interaction rules

- Motion only answers an action (hover, drag, scroll) — no entrance animation on every section.
- The before/after plate stays draggable; the contact sheet scrolls with snap.
- Focus is always visible; targets are at least 44×44; body text never below 16px.

## What is deliberately not done

- No gradients, no glassmorphism, no rounded cards.
- No second typeface, no decorative rules.
- No copy that explains the interface; labels say what happens.
