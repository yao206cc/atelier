# Architecture — Next.js, server-rendered

> Supersedes the Nest/SPA iterations (see `PLAN.md` §0.3–0.6). Decision (2026-11): **one Next.js App Router
> application owns rendering and the mock API; full TypeScript; no client-side SPA layer.**

## 1. Why this stack

- The storefront is content-first (home, gallery, shop, story) — server rendering plus real URLs is the product.
- The studio is a linear, form-driven journey; server-side session state survives refreshes without inventing a
  client store.
- "All TypeScript" includes the views: React Server Components + TSX everywhere, with small client islands only
  where interaction genuinely needs state (the before/after slider).
- Nest was evaluated and rejected for this app: it has no view layer, so TSX views would require a hand-built
  React SSR/hydration layer. Nest remains a good fit if a separate API service is ever needed.

## 2. Layers

```text
src/
├── app/                    routes (App Router)
│   ├── [locale]/           pages: home, gallery, shop, studio, cart, checkout, order, story
│   ├── api/                mock JSON endpoints (/api/catalog, /api/health)
│   ├── actions.ts          Server Actions: studio steps, cart, checkout
│   └── globals (styles imported in the locale layout)
├── components/             server components + two client islands (CompareSlider, LangSwitch, HydrationMarker)
├── application/            use cases: catalog, commerce (pricing), seo
├── domain/                 entities, artwork params, pricing math, formatting, colour helpers
├── infrastructure/         mock repositories (catalog data), artwork renderer/scene, session store, generator
├── i18n/                   flat dictionaries + translate/locale helpers
├── config/                 site constants
├── styles/                 design system CSS (tokens → base → layout → components → page styles)
└── middleware.ts           language routing: `/` → `/en/…`, `/zh/…` untouched
```

Rules:

- `app/` renders; it never duplicates business rules. Pricing lives in `application/commerce`, catalogue access in
  `application/catalog`, generation/refinement in `infrastructure/studio`.
- `domain/` has no framework imports.
- Every visible string goes through `t(lang, key)`; both dictionaries are typed against each other, so missing
  translations fail `tsc`.
- Every link goes through `href(lang, path)` so the language prefix is never hand-written.

## 3. Rendering & interaction

- Pages are React Server Components. Server Actions handle every mutation, then `redirect()` (POST → GET), so the
  back button, refresh and no-JS submission all behave.
- Client JavaScript is used for exactly three things: the before/after slider, the language switch's pathname
  awareness, and the hydration marker used by tests. Everything else works without JS.
- Artwork is rendered server-side: CSS filter grade + backdrop wash + grain + vignette for photographs, and
  deterministic SVG for generative pieces.

## 4. Language

- English at `/…`, Chinese at `/zh/…`. Middleware rewrites English URLs into the `/en` segment; Chinese paths are
  already prefixed. `<html lang>`, canonical and `hreflang` (en-GB / zh-CN / x-default) are emitted per request.
- Prices and dates use `Intl` with the active locale; GBP stays GBP.

## 5. State (mock backend)

- `express`-free, framework-native: a session cookie (`pas_sid`) maps to an in-memory `SessionState`
  (`project` + `cart`). Restarting the server clears it — stated in the UI as a demo limitation.
- Orders live in an in-memory map keyed by reference and are viewable at `/order/:reference`.
- Uploads are written to `public/uploads` with the 12MB / JPEG-PNG-WebP limit enforced in the action.
- The future backend replaces `infrastructure/*` and `app/api/*`; `application/*` and the pages stay.

## 6. Routes

| Path | Purpose |
| --- | --- |
| `/`, `/zh` | Home |
| `/gallery`, `/gallery/[id]` | Gallery + case detail |
| `/shop`, `/shop/[slug]` | Catalogue + product (personalised preview when a studio piece exists) |
| `/studio`, `/studio/story`, `/studio/style`, `/studio/options`, `/studio/refine`, `/studio/confirm` | Creation flow |
| `/cart`, `/checkout`, `/order/[reference]` | Basket → demo checkout → confirmation |
| `/our-story` | Brand page |
| `/api/catalog?lang=`, `/api/health` | Mock JSON API |

## 7. Verification

`npm run typecheck` · `npm run build` · `npm test` (unit: pricing, i18n parity, generator determinism) ·
`node scripts/flow-check.mjs` (Puppeteer: studio → product → basket → checkout → order, plus language switch).

## 8. Known gaps (next iteration)

- No accounts, no real payments, no email, no image optimisation (dimensions/srcset), no rate limiting.
- Session and order state live in memory; a restart clears them and multi-instance deployment would need a store.
- legacy/ keeps the previous SPA and Nest experiments as an archive; nothing imports it and it can be deleted.

## 9. Fixed during stabilisation

- Horizontal overflow on Windows. The home hero's edge-to-edge bleed sized itself with `100vw` in a negative
  margin; a classic 15px scrollbar makes `100vw` wider than the page, so the whole document scrolled sideways.
  The hero now computes its padding from the body width (percentages exclude the scrollbar) and uses no viewport
  units. `scripts/scrollbar-check.mjs` drives a headful browser so the regression cannot hide behind headless
  Chrome's overlay scrollbars.

- Add-to-basket wrote to a different session Map than the cart page read (Next loaded the module twice, and
  hot-reload replaced it). State is now anchored on globalThis; the cart, checkout and order path is verified in
  both 
ext dev and 
ext start.
