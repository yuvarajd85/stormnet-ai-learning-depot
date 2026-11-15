# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands
Run from `site/` (app, scripts and `node_modules` live there; `docs/` and `catalog.json` are at repo root).
- `npm run dev` / `npm run build` / `npm run lint` — build runs content → `tsc --noEmit` → `vite build` into **`docs/`** (committed; GitHub Pages serves `main` `/docs`). Never hand-edit `docs/`.
- Per-cert validators: `check:gaps`, `check:mocks`, `check:urls` (network), `kb`, `check:kb`. They target one cert: `CERT=<provider>/<topic>/<cert> npm run check:gaps` (default: first in `catalog.json`).

## Architecture
- `catalog.json` (root) is the registry: provider → topic → cert, each cert pointing at a content dir (`dir`) plus mock-validation rules. Adding a cert = content dir + catalog entry.
- Content lives outside the app, e.g. `aws/genai/aip-c01-study/{content,kb}`: markdown pages with frontmatter (see `content/_TEMPLATE.md`), `exam-map.json` (scope from the official exam guide), `mock/set*.json`.
- `scripts/build-content.mjs` turns every cert into `site/src/generated/<provider>-<topic>-<cert>/` (index, per-domain page chunks, search docs, mock sets) plus `catalog.json` there. `site/src/generated/` is gitignored; `scripts/lib/content.mjs` is the shared loader/cert resolver.
- App (`site/src/`, React + Vite + Tailwind, HashRouter): hub at `/`, cert routes at `/c/:provider/:topic/:cert/...`. `lib/cert.tsx` (`CertRoute`/`useCert`) resolves the cert and exposes its content; `lib/content.ts` `certContent(slug)` lazy-loads chunks via `import.meta.glob`. Progress (`lib/progress.ts`) is one localStorage store with ids namespaced `<slug>/<id>`.
- Vite `base: './'` + HashRouter so the site works under any Pages path.
