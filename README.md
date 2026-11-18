# Stormnet AI Learning Depot

**Live site: https://yuvarajd85.github.io/stormnet-ai-learning-depot/**

A free, static study hub for cloud and AI certifications. Each certification gets exam-aligned notes, interactive architecture diagrams, section quizzes, full-length mock exams, and browser-local progress tracking. Content is organised **provider → topic → certification**, so new clouds and new exams slot in without changing the app.

## Goal
- One place to prepare for cloud and AI certifications, scoped strictly to the official exam guides.
- Every content page cites official documentation; claims that could not be verified are tagged `[unverified]`.
- Cheap to host and easy to extend: a static site on GitHub Pages, with content kept as plain markdown and JSON.

## What's available

| Provider | Topic | Certification | Content |
|---|---|---|---|
| AWS | Generative AI | [AIP-C01](https://yuvarajd85.github.io/stormnet-ai-learning-depot/#/c/aws/genai/aip-c01) – AWS Certified Generative AI Developer – Professional | 69 topics (20 exam tasks, 49 service pages), 5 mock exams × 75 questions |
| AWS | Developer | [DVA-C03](https://yuvarajd85.github.io/stormnet-ai-learning-depot/#/c/aws/developer/dva-c03) – AWS Certified Developer – Associate | 65 topics (12 exam tasks, 53 service pages), 5 mock exams × 65 questions |

More providers, topics and certifications are planned; see [Add a certification](#add-a-certification).

## Features
- Notes per exam task and per service, mapped to the official exam guide.
- Interactive architecture diagrams.
- Section quizzes and timed mock exams with per-domain score reports.
- Full-text search (press `/`), dark mode, accessible navigation.
- Progress stored only in your browser (`localStorage`); no accounts, no tracking.
- RAG-ready knowledge-base export per certification (`kb/knowledge-base.jsonl`).

Mock questions are original and exam-style; they are not real exam questions.

## Layout
```
catalog.json            registry: provider > topic > cert
<provider>/<topic>/<cert>-study/   content/ (markdown, mocks, exam-map) + kb/
site/                   React/Vite app, build scripts, validators
docs/                   built site served by GitHub Pages (generated, committed)
.github/workflows/      CI
```

## Develop
Run from `site/`:
```bash
cd site
npm install
npm run dev        # content build + Vite dev server
npm run build      # content → tsc → vite build, writes docs/ (commit it)
npm run lint
```
Per-cert checks (act on the first cert in `catalog.json`; pick another with `CERT=aws/genai/aip-c01`): `check:gaps`, `check:urls`, `check:mocks`, `kb`, `check:kb`.

## Publish (GitHub Pages)
Repo Settings → Pages → Source: **Deploy from a branch** → `main` / `/docs`; the site is then served at the URL above. Run `npm run build` and commit `docs/` before pushing. The site uses a relative base and hash routing, so it works under `/<repo>/` or a custom domain.

## Add a certification
1. Create `<provider>/<topic>/<cert>-study/content/` with `exam-map.json`, `d1..dN/`, `services/`, `mock/setN.json` (copy the layout of `aws/genai/aip-c01-study`; `_TEMPLATE.md` is the page format).
2. Add it to `catalog.json` (new provider/topic entries as needed; `mock` holds the validator rules).
3. `npm run build`. The hub, routes, search and per-cert progress pick it up automatically.

Note: `check:gaps` and the page loader assume domain ids `d1..d5` + `services`; extend `scripts/lib/content.mjs` if a cert differs.
