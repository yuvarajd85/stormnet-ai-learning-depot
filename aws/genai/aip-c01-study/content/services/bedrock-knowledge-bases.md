---
id: svc-bedrock-knowledge-bases
kind: service
domain: services
title: "Amazon Bedrock Knowledge Bases"
tasks: ["1.4", "1.5", "3.1"]
skills: []
services: ["Amazon Bedrock Knowledge Bases"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-data.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-chunking.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-advanced-parsing.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-setup.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve-generate.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/data-source-connectors.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html
diagram:
  nodes:
    - { id: src, label: "Data source", x: 0, y: 0, what: "S3, Confluence, SharePoint, Google Drive, OneDrive, web crawler, or custom", why: "Raw documents plus optional .metadata.json files", tip: "Multimodal files only via S3 or custom sources" }
    - { id: ing, label: "Ingestion job", x: 220, y: 0, what: "Parse, chunk, embed, write to vector index", why: "StartIngestionJob; incremental sync of adds, changes, deletes", tip: "You must re-sync after source changes" }
    - { id: vs, label: "Vector store", x: 440, y: 0, what: "OpenSearch Serverless/Managed, Aurora, Neptune Analytics, S3 Vectors, Pinecone, Redis Cloud, MongoDB Atlas", why: "Holds embeddings, text, metadata", tip: "Binary vectors: only OpenSearch" }
    - { id: ret, label: "Retrieve", x: 220, y: 140, what: "Returns ranked chunks (hybrid/semantic, filters, rerank)", why: "You control the generation step", tip: "Use when you bring your own orchestration" }
    - { id: rag, label: "RetrieveAndGenerate", x: 440, y: 140, what: "Retrieve + FM generation with citations and sessionId", why: "Managed RAG in one call", tip: "Guardrails apply to input and response, not retrieved chunks" }
  edges:
    - { from: src, to: ing, label: "sync" }
    - { from: ing, to: vs, label: "embeddings" }
    - { from: vs, to: ret, label: "query" }
    - { from: vs, to: rag, label: "query" }
quiz:
  - q: "A knowledge base over a policy library returns chunks that are too short to answer questions fully, but precise matching is still needed. Which chunking strategy best balances this?"
    type: single
    options:
      - { text: "Hierarchical chunking", correct: true, explain: "Child chunks are matched for precision, then replaced with larger parent chunks at retrieval to give broader context." }
      - { text: "No chunking", correct: false, explain: "Treats each document as one chunk; also removes page number citations and page filtering." }
      - { text: "Fixed-size with 0 overlap", correct: false, explain: "Fixed-size gives no parent context expansion." }
      - { text: "Default chunking", correct: false, explain: "Default is roughly 300-token sentence-aware chunks; no parent expansion." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-chunking.html
  - q: "Your PDFs contain charts and tables that users ask about. The default parser misses them. Which statements are correct? Choose TWO."
    type: multi
    options:
      - { text: "Use Bedrock Data Automation or a foundation model as the parser", correct: true, explain: "These parsers extract figures, charts, and tables; the default parser outputs text only." }
      - { text: "The chosen advanced parser is applied to all PDFs in the data source, with usage charges", correct: true, explain: "Docs state the BDA/FM parser is used for all .pdf files even if text only, and incurs charges." }
      - { text: "The default parser handles charts at no cost", correct: false, explain: "Default parser extracts text only." }
      - { text: "Switch the vector store to Aurora to parse images", correct: false, explain: "The vector store does not parse content." }
      - { text: "Use semantic chunking to extract tables", correct: false, explain: "Chunking splits text; it does not extract visual elements." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-advanced-parsing.html
  - q: "Searches for exact product codes return poor results with pure vector search. The vector store is OpenSearch Serverless. What should you configure?"
    type: single
    options:
      - { text: "Set overrideSearchType to HYBRID in retrievalConfiguration", correct: true, explain: "Hybrid combines semantic vector search with raw-text search; supported on OpenSearch Serverless, Aurora (RDS) and MongoDB with a filterable text field." }
      - { text: "Switch to SEMANTIC search", correct: false, explain: "Semantic is vector-only, which is the problem here." }
      - { text: "Increase embedding dimensions", correct: false, explain: "Does not add lexical matching." }
      - { text: "Enable query decomposition", correct: false, explain: "Decomposition splits complex questions into sub-queries; it does not add keyword matching." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html
  - q: "An application needs to retrieve chunks, apply its own prompt orchestration, and call a different model for generation. Which API should it use?"
    type: single
    options:
      - { text: "Retrieve", correct: true, explain: "Retrieve returns relevant source chunks only; you build the prompt and call a model yourself." }
      - { text: "RetrieveAndGenerate", correct: false, explain: "Managed retrieval plus generation with citations; less control over orchestration." }
      - { text: "StartIngestionJob", correct: false, explain: "Ingests data; it is not a query API." }
      - { text: "Rerank on documents only", correct: false, explain: "Rerank reorders provided documents; it does not query the knowledge base by itself." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve-generate.html
  - q: "After uploading new files to the S3 data source, queries still do not reflect them. What is the cause and fix?"
    type: single
    options:
      - { text: "The data source has not been synced; run an ingestion job (StartIngestionJob)", correct: true, explain: "Each add, modify, or remove must be synced; sync is incremental." }
      - { text: "Knowledge bases poll S3 continuously, so wait 24 hours", correct: false, explain: "Not automatic; sync is required." }
      - { text: "Recreate the knowledge base", correct: false, explain: "Unnecessary; sync is incremental." }
      - { text: "Change the chunking strategy", correct: false, explain: "Chunking cannot fix an unsynced source." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html
  - q: "A support bot must only answer from documents tagged department=hr for HR users. Which feature provides this at query time?"
    type: single
    options:
      - { text: "Metadata filtering using .metadata.json attributes in the retrieval filter", correct: true, explain: "S3 sources use fileName.extension.metadata.json files; the filter is passed in vectorSearchConfiguration (equals, in, andAll, orAll, and others)." }
      - { text: "Guardrail denied topics", correct: false, explain: "Guardrails filter input/output content and do not scope which documents are retrieved." }
      - { text: "Hierarchical chunking", correct: false, explain: "Changes chunk granularity, not access scoping." }
      - { text: "Reranking", correct: false, explain: "Reorders by relevance; does not exclude by attribute category (rerank metadata filtering is a separate option)." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html
  - q: "Analysts ask natural-language questions about sales tables in Amazon Redshift. Which approach uses Knowledge Bases?"
    type: single
    options:
      - { text: "Connect a structured data store; the knowledge base converts the question to SQL", correct: true, explain: "Structured data stores (Redshift, Glue Data Catalog) are queried directly via NL-to-SQL; no embeddings needed." }
      - { text: "Export tables to S3 and use default chunking only", correct: false, explain: "Possible but loses direct querying; docs describe structured connection as the purpose-built option." }
      - { text: "Use Neptune Analytics for SQL", correct: false, explain: "Neptune is for GraphRAG vector/graph storage." }
      - { text: "Use hybrid search", correct: false, explain: "Hybrid search is for unstructured data." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-data.html
---

## 1. What it is and when to use it
Bedrock Knowledge Bases is managed RAG: it ingests your documents (parse, chunk, embed, index in a vector store) and serves retrieval or retrieval plus generation with citations. It can also query structured stores via NL-to-SQL. Use it when the scenario says "ground answers in enterprise data" without building the pipeline. The docs now also recommend Amazon Bedrock Managed Knowledge Base for new builds (details not covered here).

## 2. Key concepts, limits, quotas, pricing dimensions
**Data sources (unstructured)**: Amazon S3, Confluence, Custom, Google Drive, Microsoft OneDrive, Microsoft SharePoint, Web Crawler. Multimodal (image/audio/video) only via S3 and custom. From September 30, 2026 new Confluence, SharePoint, Salesforce, Web Crawler connectors are not supported on customer-managed knowledge bases (existing keep working). **Structured**: Amazon Redshift and AWS Glue Data Catalog (Lake Formation), queried via NL-to-SQL, no embeddings.

**Vector stores**: OpenSearch Serverless, OpenSearch Managed clusters, Neptune Analytics (GraphRAG), Aurora (RDS) PostgreSQL, S3 Vectors, Pinecone, Redis Enterprise Cloud, MongoDB Atlas. Binary vectors only on OpenSearch Serverless/Managed. OpenSearch needs `faiss` engine (not nmslib). Dimensions must match the embedding model (for example Titan V2: 1,024, 512, 256; Titan G1 Text: 1,536). S3 Vectors: float only; 1 KB custom metadata and 35 keys per vector in this integration; avoid hierarchical chunking with very large tokens.

**Chunking** (text only; chosen at data source creation):
| Strategy | Notes |
|---|---|
| Default | About 300 tokens, sentence-aware |
| Fixed-size | Max tokens + overlap percentage |
| Hierarchical | Parent/child sizes + overlap tokens; child retrieved, parent returned; results may be fewer than requested |
| Semantic | Max tokens, buffer size, breakpoint percentile; extra FM cost |
| None | Each doc is one chunk; no page-number citation or page filter |
| Custom transformation | Lambda-based transformation (referenced in docs) |

**Parsing**: Default (text only, free for .txt .md .html .doc/.docx .xls/.xlsx .pdf); Bedrock Data Automation parser (per-page price); foundation-model parser (token price, customizable prompt, total file size under 100 GB). Advanced parser applies to all PDFs.

**Query config** (`retrievalConfiguration.vectorSearchConfiguration`): `numberOfResults` (default 5), `overrideSearchType` HYBRID/SEMANTIC (hybrid only on RDS, OpenSearch Serverless, MongoDB with filterable text field), metadata `filter` (equals, notEquals, greaterThan..., in, notIn, stringContains, listContains, startsWith (OpenSearch Serverless); combine with `andAll`/`orAll`, up to 5 each), implicit filtering (`implicitFilterConfiguration`, Claude models), reranking (`rerankingConfiguration`, text only), query decomposition (`QUERY_DECOMPOSITION`), custom prompt templates (`$search_results$`, `$output_format_instructions$` needed for citations).

**Sync**: `StartIngestionJob` (knowledgeBaseId, dataSourceId); incremental; unchanged skipped, changed re-ingested, deleted removed; metadata-only updates avoid re-embedding (not for CSV or with custom Lambda transform). Direct ingestion exists for some sources. `dataDeletionPolicy` RETAIN or DELETE.

## 3. Architecture and integration patterns
- Basic RAG: S3 + Titan Text Embeddings V2 + OpenSearch Serverless + RetrieveAndGenerate with a Guardrail.
- Custom orchestration: Retrieve then your own prompt (Prompt Management) then Converse; or expose Retrieve as an agent tool (Bedrock Agents can attach knowledge bases).
- Multimodal documents: BDA parser, or Nova multimodal embeddings (chunking at embedding model level; RetrieveAndGenerate limited to text).
- Cost: S3 Vectors for infrequent queries.

## 4. Exam focus
**Signal keywords**: "exact keyword plus semantic" -> hybrid; "child/parent context" -> hierarchical; "tables and charts in PDFs" -> BDA/FM parser; "limit by department/date" -> metadata filtering; "improve ordering of top results" -> reranker; "complex multi-part question" -> query decomposition; "SQL over warehouse" -> structured KB; "relationships/multi-hop" -> Neptune GraphRAG.

| Retrieve | RetrieveAndGenerate |
|---|---|
| Returns chunks only | Returns generated answer + citations + sessionId |
| You orchestrate prompt/model | Managed; configure generationConfiguration |
| Fits agents/custom flows | Fits quick managed chat |

| Semantic | Hybrid |
|---|---|
| Vector only | Vector + raw text; limited stores |

**Traps**
- Guardrails in RetrieveAndGenerate apply to input and output, not to retrieved references.
- Chunking strategy is set at data source creation; changing means a new data source and re-ingestion. [unverified: exact immutability wording not seen in fetched pages]
- Embedding dimension mismatch with the vector index breaks ingestion.
- Sync is not automatic.
- Hybrid is not available on every vector store (falls back to semantic).

## 5. Security, governance, cost, and performance
- Service role needs access to data source, embedding model, and vector store; KMS keys for transient data (`serverSideEncryptionConfiguration`) and third-party store secrets (Secrets Manager).
- OpenSearch Serverless can be private via VPC endpoint; OpenSearch Managed must be public access per docs.
- Cost: embedding calls on ingest, semantic chunking and FM parsing use FMs, reranking is priced separately, vector store hourly or storage costs.
- Performance: right-size chunks, rerank to send fewer chunks to the FM, set numberOfResults carefully (prompt length limits).

## 6. Diagram
Ingestion path (source, sync, vector store) and the two query paths (Retrieve vs RetrieveAndGenerate).

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html (RAG flow)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-data.html (data sources, vector stores, structured data)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-chunking.html (chunking)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-advanced-parsing.html (parsing)
- https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-setup.html (vector stores, dimensions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html (search, filters, decomposition, guardrails)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve-generate.html (RetrieveAndGenerate)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html (sync)
- https://docs.aws.amazon.com/bedrock/latest/userguide/data-source-connectors.html (connectors)
- https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html (reranking)
