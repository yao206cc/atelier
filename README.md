# Personal Art Studio

A server-rendered, bilingual storefront for an AI-assisted personal art studio: a visitor brings a photograph or a
story, works through a six-step studio, and turns the result into a framed print, a canvas or an art book.

**Stack:** Next.js 14 (App Router, React Server Components) · TypeScript everywhere · Server Actions · Vitest ·
Puppeteer. No client-side SPA layer; see [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the reasoning.

## Quick start

```bash
npm install
npm run dev          # http://127.0.0.1:4173
npm run build        # production build
npm start            # production server, port 4173
npm run typecheck    # tsc --noEmit
npm run test         # vitest (pricing, i18n parity, generator)
npm run check        # typecheck + tests + build
npm run smoke        # HTTP checks against a running server (pass a base URL)
npm run e2e          # full studio → basket → checkout journey (pass a base URL)
```

`smoke` and `e2e` expect a running server; default base is `http://127.0.0.1:4173`:

```bash
npm run build && npm start &
node scripts/smoke.mjs http://127.0.0.1:4173
node scripts/e2e.mjs http://127.0.0.1:4173
```

## What is real, what is mocked

Real: routing, rendering, bilingual URL structure, SEO head tags, the studio flow, server-side artwork rendering
(CSS grade + SVG), upload handling, cart maths, demo checkout with validation, order records, mock JSON API.

Mocked on purpose: the "AI" (deterministic generator, no model calls), payments (nothing is charged), email,
accounts (none), persistence (in-memory session + `public/uploads`), and all catalogue content (demo pieces built
from public-domain paintings, credited per artwork).

## Pages

| Path | What it does |
| --- | --- |
| `/` | Editorial home: hero, before/after, cases, process, products |
| `/gallery`, `/gallery/[id]` | Demo gallery and a case detail |
| `/shop`, `/shop/[slug]` | Catalogue and product; shows the visitor's own piece when a studio draft exists |
| `/studio` → `/studio/story` → `/studio/style` → `/studio/options` → `/studio/refine` → `/studio/confirm` | Creation flow, all server actions |
| `/cart`, `/checkout`, `/order/[reference]` | Basket, validated demo checkout, confirmation |
| `/our-story` | Brand, materials, care, privacy |
| `/zh/...` | Every page in Chinese |
| `/api/catalog`, `/api/health` | Mock JSON API |

## Language

English at `/…`, Chinese at `/zh/…`. Middleware rewrites English URLs into the `/[locale]` segment; `<html lang>`,
canonical and `hreflang` (en-GB / zh-CN / x-default) are emitted per request. Dictionaries live in `src/i18n`
(`en` is the source of truth, `zh` is typed against it, so a missing or placeholder-mismatched key fails `tsc` and
the unit tests).

## Design system

The design authority is [`docs/BRAND-DESIGN-SYSTEM.md`](./docs/BRAND-DESIGN-SYSTEM.md) (brand decisions,
tokens, type, components). The built theme is "Warm print room": warm paper, warm ink, one oxide-red signal
colour, Inter only, images carrying the page. Every value lives in `src/styles/tokens.css`. An earlier
cream/terracotta/Fraunces system and a cold paper-white pass were replaced on 2026-11-30 (see the
[audit](./docs/design/UI-AUDIT-2026-11-30.md)). Fonts are self-hosted from
`public/fonts`. Artwork imagery is public-domain painting from Wikimedia Commons
(`public/art`, credits in `src/infrastructure/catalog/demo-art.json`). Tokens and page styles live in
`src/styles` and are imported once in the locale layout.

## Documentation first

Specs lead code here. Before changing UI or fixing a defect, read [`docs/README.md`](./docs/README.md) and
[`docs/DEVELOPMENT-CONVENTIONS.md`](./docs/DEVELOPMENT-CONVENTIONS.md): a spec must be `Approved` before any
UI code is written, refactoring is bounded, and a pre-commit gate refuses a design change that does not move
its document. Install the hooks once per clone:

```bash
npm run hooks:install
```

## One server at a time

`next dev` and `next build` both write to `.next`. Running a build while the dev server is alive — or starting
dev on top of a production build — leaves a mixed cache and the page fails with:

```text
Error: Cannot find module './NNN.js'
```

`npm run dev` now runs `scripts/clean-if-prod.mjs` first: when `.next/BUILD_ID` exists (the cache came from
`next build`), it is removed before the dev server starts. To switch modes by hand:

```bash
npm run dev                  # development, port 4173
npm run build && npm start   # production (standalone), port 3000 — stop dev first
```


## Deployment

Containerised, deployed from GitHub Actions to a Tencent Cloud server behind nginx.
See [`deploy/README.md`](./deploy/README.md) for the full runbook.

```bash
cp .env.example .env            # SITE_URL=https://your-domain
sudo bash deploy/fresh-setup.sh your-domain you@example.com   # once, on the server
docker compose up -d --build                   # local/server build
```

- `.github/workflows/ci.yml` — typecheck, unit tests and build on every push/PR.
- `.github/workflows/deploy.yml` — builds the image, pushes it to TCR (or GHCR), then
  SSHes into the server and rolls the container with `docker compose pull && up -d`,
  failing if the healthcheck never turns `healthy`.
- `deploy/nginx.container.conf` — TLS termination, gzip, immutable asset caching, 20 MB
  upload limit, proxy to the `web` service inside the compose network.
- State (carts, drafts, demo orders) is in memory: run exactly one container.
  Uploads are a bind mount at `/srv/atelier/data/uploads`.

## Verification status


| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `vitest` | 20 tests passing (pricing, dictionary parity/placeholders, generator determinism) |
| `next build` | passes (client + server) |
| HTTP smoke | 11 routes × (status, `lang`, content) + canonical/hreflang + API + 404 + studio guard |
| Puppeteer e2e | studio start → story → style → options → refine → confirm → product → basket → checkout → order, plus language switch; no page errors |
| Layout regression | `node scripts/responsive-check.mjs` sweeps 12 pages × 8 widths (360–1920) for horizontal overflow; currently 96/96 clean |
| Real scrollbars | `node scripts/scrollbar-check.mjs` runs **headful** Chrome — where the scrollbar is a real 15px — and asserts no page scrolls sideways (headless hides this with overlay scrollbars) |
| Screenshots | `shots/` at 1440, 768 and 390 px |

## Known limitations

- State is in-memory server-side: restarting the process clears carts and drafts (stated in the UI).
- No accounts, no payments, no email, no order history beyond the confirmation page.
- Uploaded images are stored unoptimised in `public/uploads`; no scanning, quotas or retention policy.
- The mock generator is deterministic, not a model; refinement is keyword-driven by design.
- `legacy/` holds the earlier React SPA and Nest experiments as an archive; nothing imports it.
