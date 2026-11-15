---
id: svc-amazon-titan
kind: service
domain: services
title: "Amazon Titan models"
tasks: ["1.5"]
skills: []
services: ["Amazon Titan"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/titan-models.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-titan-embed-text.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/titan-image-models.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-setup.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html
quiz:
  - q: "A RAG pipeline on Bedrock Knowledge Bases uses Titan Text Embeddings V2 and OpenSearch Serverless. To cut storage cost with modest quality loss, what can be changed?"
    type: single
    options:
      - { text: "Request 512 or 256 dimensions (or binary embeddings where the vector store supports it) and create the index to match", correct: true, explain: "V2 outputs 1,024 (default), 512 or 256 dims; binary vectors are supported only on OpenSearch stores in Knowledge Bases." }
      - { text: "Request 4,096 dimensions", correct: false, explain: "Not a valid Titan V2 size." }
      - { text: "Keep a 1,024-dim index but send 256-dim vectors", correct: false, explain: "Index dimension must match the model output." }
      - { text: "Use inference parameter maxTokenCount", correct: false, explain: "Titan embedding models do not support inference parameters like maxTokenCount." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-titan-embed-text.html
  - q: "What is the maximum input per request for Titan Text Embeddings V2, and what is the guidance for long documents?"
    type: single
    options:
      - { text: "8,192 tokens or 50,000 characters; split into logical segments like paragraphs or sections for retrieval", correct: true, explain: "Documented limits and recommendation." }
      - { text: "512 tokens; truncate", correct: false, explain: "Understates the limit." }
      - { text: "128,000 tokens", correct: false, explain: "Not documented for Titan embeddings." }
      - { text: "Unlimited", correct: false, explain: "Limited." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html
  - q: "An e-commerce site wants shoppers to search a catalog by uploading a photo or typing text, using one vector space. Which model?"
    type: single
    options:
      - { text: "Titan Multimodal Embeddings G1 (amazon.titan-embed-image-v1)", correct: true, explain: "Embeds text, images, or both into a shared semantic space for multimodal search and recommendation." }
      - { text: "Titan Text Embeddings V2", correct: false, explain: "Text only." }
      - { text: "Titan Image Generator G1 v2", correct: false, explain: "Generates and edits images; not an embedding model." }
      - { text: "Guardrails", correct: false, explain: "Safety service." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html
  - q: "Bulk-embedding 50 million documents is being throttled. Which statement is correct about Bedrock embedding quotas? Choose TWO."
    type: multi
    options:
      - { text: "Embedding models are throttled by requests per minute, not tokens per minute", correct: true, explain: "Docs state embedding models are RPM-throttled; use the RPM quota when planning." }
      - { text: "Batch inference can be used for throughput-optimized indexing", correct: true, explain: "Titan Text Embeddings offers latency-optimized invocation and throughput-optimized batch jobs." }
      - { text: "Raise max_tokens to reduce throttling", correct: false, explain: "Embedding models have no such inference parameter." }
      - { text: "Enable prompt caching for embeddings", correct: false, explain: "Not applicable." }
      - { text: "Guardrails must be attached", correct: false, explain: "Embedding models do not support guardrails." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html
  - q: "Which feature set is documented for Titan Image Generator G1 v2 but not v1? Choose TWO."
    type: multi
    options:
      - { text: "Color guided content using 1 to 10 hex color codes", correct: true, explain: "Marked V2 only." }
      - { text: "Automatic background removal", correct: true, explain: "Marked V2 only." }
      - { text: "Text-to-image generation", correct: false, explain: "Available in G1 generally." }
      - { text: "Inpainting", correct: false, explain: "Part of base editing options." }
      - { text: "Invisible watermark on outputs", correct: false, explain: "Applies to generated images generally." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/titan-image-models.html
  - q: "A Knowledge Base uses a vector store index created with 1,536 dimensions. Which Titan embedding model matches without extra configuration?"
    type: single
    options:
      - { text: "Titan Embeddings G1 - Text", correct: true, explain: "Knowledge Bases docs list G1 - Text at 1,536 dimensions; V2 is 1,024, 512 or 256." }
      - { text: "Titan Text Embeddings V2 default", correct: false, explain: "Default is 1,024." }
      - { text: "Titan Multimodal Embeddings default", correct: false, explain: "Default 1,024." }
      - { text: "Any model; dimensions are auto-adjusted", correct: false, explain: "Dimensions must match the index." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-setup.html
---

## 1. What it is and when to use it
Amazon Titan is Amazon's family of foundation models on Bedrock. The Titan models listed in current docs are Text Embeddings V2, Multimodal Embeddings G1, and Image Generator G1 v2 (Titan Embeddings G1 - Text remains documented for Knowledge Bases and request formats). On the exam Titan mostly means embeddings for RAG and semantic search (skill 1.5.2: pick embeddings by dimensionality and domain fit).

## 2. Key concepts, limits, quotas, pricing dimensions
| Model | ID | Input limits | Output | Notes |
|---|---|---|---|---|
| Titan Text Embeddings V2 | `amazon.titan-embed-text-v2:0` | 8,192 tokens or 50,000 characters | 1,024 (default), 512, 256 | English optimized, 100+ languages in preview per docs; On-Demand and Provisioned Throughput |
| Titan Embeddings G1 - Text | `amazon.titan-embed-text-v1` | `inputText` only | 1,536 (per Knowledge Bases docs) | No inference parameters |
| Titan Multimodal Embeddings G1 | `amazon.titan-embed-image-v1` | 256 text tokens, 25 MB and 2048x2048 image | 1,024 (default), 384, 256 via `outputEmbeddingLength` | English; fine-tunable with image-text pairs |
| Titan Image Generator G1 v2 | `amazon.titan-image-generator-v2:0` | 512 char prompt; 5 MB input; 1,408x1,408 edits | image | T2I, inpainting, outpainting, variation, image conditioning, color palette, background removal, subject consistency (fine-tune); invisible watermark + C2PA |

- V2 request: `inputText`, optional `dimensions` (1024/512/256), `normalize` (default true), `embeddingTypes` (`float`, `binary`). Response: `embedding`, `inputTextTokenCount`, `embeddingsByType`.
- Embedding models are throttled by RPM, not TPM; Titan text embeddings offer latency-optimized calls and throughput-optimized batch jobs.
- Similarity search is done by your vector store, not the model.
- Cross-language retrieval (index in Korean, query in German) is sub-optimal per docs.
- Fine-tuning pricing for Image Generator: steps x batch size x price per image seen (0.005 listed) [numbers from docs; verify current pricing].
- Titan Text generation models (Express/Lite) are not in the current Titan overview [not documented in fetched page].

## 3. Architecture and integration patterns
- Knowledge Bases: choose embedding model, then match vector index dimension; binary vectors only on OpenSearch Serverless/Managed; S3 Vectors float only.
- Custom RAG: Lambda batch-embeds chunks to OpenSearch/Aurora/S3 Vectors; query embedding uses the same model and dimensions.
- Multimodal search: Titan Multimodal Embeddings for images + text; or Nova multimodal embeddings via Knowledge Bases (different model).
- Trade-off 1,024 vs 256 dims: accuracy vs storage/latency.

## 4. Exam focus
**Signal keywords**: "semantic search over text" -> Titan Text Embeddings V2; "search by image" -> Multimodal Embeddings; "reduce vector storage" -> lower dimensions / binary; "generate or edit marketing images with brand colors" -> Image Generator v2.

| Titan Text Embeddings V2 | Titan Multimodal Embeddings G1 |
|---|---|
| Text, up to 8,192 tokens | Text up to 256 tokens + image up to 25 MB |
| 1,024/512/256 dims | 1,024/384/256 dims |
| Binary option | Not documented as binary |

**Traps**
- Index dimension must equal model output; changing dimensions means re-embedding everything.
- Mixing embeddings from different models in one index breaks similarity.
- Embedding models do not support guardrails or temperature-style parameters.
- Image Generator is not an embedding model.

## 5. Security, governance, cost, and performance
- Titan outputs filtered for inappropriate content; Image Generator adds invisible watermark and C2PA metadata, with watermark detection (preview).
- Cost: embeddings priced on input tokens [unverified]; lower dimensions cut storage; batch for bulk indexing.
- Performance: segment docs; normalize for cosine similarity; use RPM-aware parallelism.

## 6. Diagram
No diagram: Titan is a model family; the embedding pipeline architecture is shown on the Knowledge Bases page.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/titan-models.html (model list)
- https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html (V2 limits, languages)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-titan-embed-text.html (request/response)
- https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html (multimodal)
- https://docs.aws.amazon.com/bedrock/latest/userguide/titan-image-models.html (image generator)
- https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-setup.html (dimension table)
- https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html (RPM for embeddings)
