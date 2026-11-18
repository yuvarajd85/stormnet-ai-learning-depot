# Knowledge base export (`knowledge-base.jsonl`)

Generated from `content/` by `npm run kb` (never hand-edit). Validate with `npm run check:kb`.
Intended for a RAG chat widget; one JSON object per line.

## Schema

| field | type | notes |
|---|---|---|
| `id` | string | Stable, unique: `<pageId>#<section-slug>[-n]` or `<pageId>#quiz-<n>` |
| `type` | `"content"` \| `"quiz"` | Quiz Q&A are separate chunks |
| `domain` | string | `d1`..`d4` or `services` |
| `service` | string \| null | Primary AWS service for service pages; `null` for task (exam-domain) pages |
| `section` | string | Template section name (e.g. "Exam focus"); merged sections joined with ` / `; `"Section quiz"` for quiz |
| `text` | string | Chunk body prefixed with `<page title> — <section>`; quiz: question, options, answer key, per-option explanations |
| `source_urls` | string[] | AWS URLs backing the page (quiz chunks: the question's source first) |
| `tags` | string[] | domain, kind (`task`/`service`), `task-<id>`, service names, `quiz` |

## Chunking rules
- Split on `## n.` section boundaries; sections 6 (diagram), 7 (quiz placeholder) and 8 (sources) are not emitted as content (sources live in `source_urls`, quizzes become `quiz` chunks).
- Token estimate = characters / 4. Target 300-500 tokens: adjacent small sections of the **same page** are merged; oversized sections are split on paragraph/table-block boundaries. Chunks never mix pages.
- Mock-exam questions are **not** included (they do not belong to a single topic); add them separately if wanted.

## Sample ingestion (Python, Amazon Bedrock Titan embeddings -> OpenSearch)
```python
import json, boto3
from opensearchpy import OpenSearch

br = boto3.client("bedrock-runtime")
def embed(text):
    r = br.invoke_model(modelId="amazon.titan-embed-text-v2:0",
                        body=json.dumps({"inputText": text, "dimensions": 1024, "normalize": True}))
    return json.loads(r["body"].read())["embedding"]

os_ = OpenSearch(hosts=[{"host": "<domain-endpoint>", "port": 443}], use_ssl=True)  # SigV4 auth in real use
os_.indices.create("aipc01-kb", body={
  "settings": {"index.knn": True},
  "mappings": {"properties": {
    "vector": {"type": "knn_vector", "dimension": 1024, "method": {"name": "hnsw", "engine": "faiss", "space_type": "innerproduct"}},
    "text": {"type": "text"}, "domain": {"type": "keyword"}, "type": {"type": "keyword"},
    "service": {"type": "keyword"}, "tags": {"type": "keyword"}, "source_urls": {"type": "keyword"}}}})

for line in open("kb/knowledge-base.jsonl"):
    c = json.loads(line)
    os_.index("aipc01-kb", id=c["id"], body={**c, "vector": embed(c["text"])})
```
Query: embed the user question, k-NN search (optionally filter `type`, `domain`, `tags`), pass top chunks + `source_urls` to the model for a cited answer. Verify model ID, dimensions and index settings against current Bedrock/OpenSearch docs before use. Alternative: upload the JSONL-derived files to S3 and let an Amazon Bedrock Knowledge Base ingest them (use `id`/`domain`/`tags` as metadata).
