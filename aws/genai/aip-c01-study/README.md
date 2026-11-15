# AIP-C01 Study Site

Static React study site for **AWS Certified Generative AI Developer – Professional (AIP-C01)**: exam-aligned notes, interactive architecture diagrams, section quizzes, five full-length mock exams, progress tracking, plus a RAG-ready knowledge-base export.

Scope comes from the official exam guide, fetched into `content/exam-map.json` (20 tasks, 98 skills, 117 service items). Every content page cites AWS sources; claims that could not be verified are tagged `[unverified]`.

## Layout
Content and KB for this cert only; the site app, build scripts and validators live in `site/` (see root `README.md`).
- `content/exam-map.json` – scope; `content/_TEMPLATE.md` – page format; `content/d1..d5/` task pages; `content/services/` service pages; `content/mock/set1..5.json` mock exams.
- `kb/` – `knowledge-base.jsonl` + schema/ingestion notes (regenerate with `npm run kb` in `site/`).

## Notes
Mock questions are original and exam-style; they are not real exam questions. Progress is stored only in your browser (`localStorage`).
