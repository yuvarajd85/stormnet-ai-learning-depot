---
id: svc-aurora-rds-pgvector
kind: service
domain: services
title: "Amazon Aurora and RDS with pgvector"
tasks: ["1.4.1", "1.5.3", "1.5.4"]
skills: []
services: ["Amazon Aurora", "Amazon RDS"]
sources:
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html
  - https://aws.amazon.com/blogs/database/supercharging-vector-search-performance-and-relevance-with-pgvector-0-8-0-on-amazon-aurora-postgresql/
  - https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-rds-for-postgresql-pgvector-080/
  - https://aws.amazon.com/blogs/database/accelerate-hnsw-indexing-and-searching-with-pgvector-on-amazon-aurora-postgresql-compatible-edition-and-amazon-rds-for-postgresql/
  - https://aws.amazon.com/blogs/database/accelerate-generative-ai-workloads-on-amazon-aurora-with-optimized-reads-and-pgvector/
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.optimized.reads.html
  - https://aws.amazon.com/blogs/machine-learning/selecting-a-vector-store-for-amazon-bedrock-knowledge-bases/
diagram:
  nodes:
    - { id: s3, label: "S3 documents", x: 0, y: 0, what: "Unstructured source files.", why: "KB ingests chunks from here.", tip: "Bedrock KB data source." }
    - { id: kb, label: "Bedrock Knowledge Base", x: 220, y: 0, what: "Chunks, embeds, writes rows into the Aurora table through the RDS Data API.", why: "Managed RAG ingestion.", tip: "Needs Data API + Secrets Manager secret." }
    - { id: aur, label: "Aurora PostgreSQL + pgvector", x: 440, y: 0, what: "Table with id, embedding vector(n), chunks, metadata, custom_metadata; HNSW + GIN indexes.", why: "Vectors co-located with relational data.", tip: "Dimension n must match the embedding model." }
    - { id: app, label: "App / SQL", x: 660, y: 0, what: "Hybrid SQL: vector distance plus relational filters and joins.", why: "Single transactional store.", tip: "Iterative scans fix over-filtering (pgvector 0.8.0)." }
  edges:
    - { from: s3, to: kb, label: "ingest" }
    - { from: kb, to: aur, label: "Data API write" }
    - { from: aur, to: app, label: "k-NN query" }
quiz:
  - q: "A team already runs its orders system on Aurora PostgreSQL and wants product-similarity RAG that joins vector results with order and inventory tables in one SQL query, with minimal new infrastructure. What fits?"
    type: single
    options:
      - { text: "Enable the pgvector extension on Aurora PostgreSQL and store embeddings in a vector column with an HNSW index", correct: true, explain: "pgvector adds vector similarity to PostgreSQL, keeping vectors with relational data." }
      - { text: "Migrate everything to DynamoDB", correct: false, explain: "DynamoDB has no JOINs or native vector search." }
      - { text: "Use Neptune Analytics", correct: false, explain: "Graph engine; unnecessary for SQL joins." }
      - { text: "ElastiCache for Valkey as the system of record", correct: false, explain: "In-memory cache/vector store, not the transactional system." }
    source: https://aws.amazon.com/blogs/machine-learning/selecting-a-vector-store-for-amazon-bedrock-knowledge-bases/
  - q: "Filtered vector queries on pgvector HNSW sometimes return fewer rows than requested because the filter is applied after the index scan. Which pgvector 0.8.0 feature addresses this?"
    type: single
    options:
      - { text: "Iterative index scans (modes off, strict_order, relaxed_order)", correct: true, explain: "The scan continues until enough rows satisfy both similarity and filter; capped by hnsw.max_scan_tuples (default 20,000)." }
      - { text: "Switching to IVFFlat with more lists", correct: false, explain: "Not the documented fix for overfiltering." }
      - { text: "Aurora Optimized Reads", correct: false, explain: "Extends cache capacity for I/O-heavy vector workloads; unrelated to over-filtering." }
      - { text: "Raising instance size only", correct: false, explain: "Does not change result completeness." }
    source: https://aws.amazon.com/blogs/database/supercharging-vector-search-performance-and-relevance-with-pgvector-0-8-0-on-amazon-aurora-postgresql/
  - q: "Which prerequisites are documented for using an Aurora PostgreSQL cluster as an Amazon Bedrock Knowledge Base vector store? Choose TWO."
    type: multi
    options:
      - { text: "RDS Data API enabled on the cluster", correct: true, explain: "Listed prerequisite." }
      - { text: "A Secrets Manager secret for the database user plus pgvector 0.5.0 or higher", correct: true, explain: "Credentials via Secrets Manager; pgvector 0.5.0+ for HNSW." }
      - { text: "An OpenSearch Ingestion pipeline", correct: false, explain: "Not part of the Aurora KB setup." }
      - { text: "A public IP on the writer instance", correct: false, explain: "Not required; Data API is used." }
      - { text: "Aurora Serverless v1 only", correct: false, explain: "Required engine versions are listed; not v1-only." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html
  - q: "A vector table on Aurora has outgrown instance memory and I/O latency is rising. Which Aurora feature is documented to help vector workloads larger than memory?"
    type: single
    options:
      - { text: "Aurora Optimized Reads (tiered NVMe cache on an I/O-Optimized cluster with r6gd/r8gd/r6id instances)", correct: true, explain: "Extends effective cache capacity up to 5x instance memory; pgvector search across millions of embeddings is a target use case." }
      - { text: "Aurora global database", correct: false, explain: "Cross-Region replication, not cache extension." }
      - { text: "Enable S3 Intelligent-Tiering on the cluster", correct: false, explain: "S3 storage class; not applicable." }
      - { text: "DynamoDB Accelerator", correct: false, explain: "Cache for DynamoDB only." }
    source: https://aws.amazon.com/blogs/database/accelerate-generative-ai-workloads-on-amazon-aurora-with-optimized-reads-and-pgvector/
  - q: "Which statements about pgvector index types are correct? Choose TWO."
    type: multi
    options:
      - { text: "pgvector 0.5.0 added HNSW alongside IVFFlat", correct: true, explain: "HNSW arrived in 0.5.0 on both Aurora and RDS." }
      - { text: "HNSW supports concurrent inserts and updating/deleting vectors", correct: true, explain: "Stated in the RDS announcement." }
      - { text: "IVFFlat is the only index type available on Aurora PostgreSQL", correct: false, explain: "HNSW is supported from pgvector 0.5.0 and is the usual RAG default." }
      - { text: "RDS for PostgreSQL has no pgvector support", correct: false, explain: "RDS supports pgvector, with 0.8.0 on 13.17+/14.14+/15.9+/16.5+/17.1+." }
      - { text: "Only exact search is possible", correct: false, explain: "Approximate indexes exist." }
    source: https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-rds-for-postgresql-pgvector-080/
  - q: "A Bedrock Knowledge Base on Aurora needs both semantic and keyword retrieval plus metadata filtering. Which documented index setup supports this?"
    type: single
    options:
      - { text: "HNSW index with vector_cosine_ops on the embedding, a GIN index on to_tsvector of the chunks, and a GIN index on custom_metadata", correct: true, explain: "These are the indexes the Aurora KB setup creates for vector, text and metadata querying." }
      - { text: "Only a B-tree on id", correct: false, explain: "No ANN or text search." }
      - { text: "A Lucene index", correct: false, explain: "Not a PostgreSQL feature." }
      - { text: "No indexes; Bedrock builds them", correct: false, explain: "You create them during preparation." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html
---

## 1. What it is and when to use it
Aurora PostgreSQL and RDS for PostgreSQL gain vector similarity search through the **pgvector** extension. Choose them when embeddings belong next to **transactional/relational data** (joins, ACID, existing ops) and scale is moderate. Aurora can also be a **Bedrock Knowledge Bases** vector store (tasks 1.4.1, 1.5.3, 1.5.4).

## 2. Key concepts, limits, quotas, pricing dimensions
- Enable with `CREATE EXTENSION IF NOT EXISTS vector;` check version via `pg_extension`.
- **Index types**: IVFFlat and HNSW (HNSW from pgvector 0.5.0; concurrent inserts, updates, deletes). HNSW is the usual RAG default.
- **Dimensions**: indexed single-precision vectors up to 2,000 dimensions (per AWS blog on Bedrock vector stores).
- **pgvector 0.8.0**: iterative index scans (`off` default, `strict_order`, `relaxed_order`), `hnsw.max_scan_tuples` default 20,000, better cost estimation; claimed up to 5.7x query-performance gain vs 0.7.4 (AWS blog claim).
- **RDS for PostgreSQL pgvector 0.8.0** on 17.1+, 16.5+, 15.9+, 14.14+, 13.17+.
- **Aurora as Bedrock KB** prerequisites: Aurora PostgreSQL 16.1+, 15.4+, 14.9+, 13.12+, 12.16+ (and higher), pgvector >= 0.5.0, **RDS Data API**, **Secrets Manager** user. Table columns: `id uuid`, `embedding vector(n)`, `chunks text`, `metadata json`, optional `custom_metadata jsonb`. Dimension n: Titan v2 1024/512/256; Titan Multimodal G1 1536; Cohere Embed 1024. Recommended: HNSW `vector_cosine_ops`, `ef_construction=256` for pgvector 0.6.0+ parallel builds, GIN on `to_tsvector('simple', chunks)`, GIN on `custom_metadata`.
- **Optimized Reads**: NVMe tiered cache extends caching up to 5x instance memory (up to 8x better latency for queries that hit storage); tiered cache needs an Aurora I/O-Optimized cluster on r6gd/r8gd/r6id; pgvector search over millions of embeddings is a listed use case.
- Pricing: instance/ACU + storage + I/O `[rates not fetched]`.

## 3. Architecture and integration patterns
- S3 -> Bedrock KB -> Aurora table; app queries via SQL or KB `Retrieve`.
- Hybrid retrieval inside SQL: ANN on `embedding` + full-text on `chunks` + JSONB metadata filter.
- Relational RDS "with S3 document repositories" (1.4.1): RDS holds metadata/pointers, S3 holds documents.
- For very large corpora or heavy hybrid search, graduate to OpenSearch.

## 4. Exam focus
**Signal keywords**: "pgvector", "existing PostgreSQL", "SQL joins with embeddings", "transactional consistency", "Data API", "minimal new services".

| Choose pgvector (Aurora/RDS) when | Choose OpenSearch when |
|---|---|
| Data already relational; need joins/ACID | Need rich hybrid search, facets, huge scale |
| Moderate vector volume | Billion-scale / high-QPS vector retrieval |
| One operational surface | Willing to run a search tier |

**Traps**
- Aurora KB needs the **Data API**; forgetting it is a classic setup failure.
- Embedding dimension in `vector(n)` must equal the model's output.
- Filtering after ANN can under-return rows: iterative scans (0.8.0), not bigger `k` alone.
- Match the pgvector version to the feature: iterative scans need 0.8.0; HNSW needs 0.5.0+.

## 5. Security, governance, cost, and performance
- Secrets Manager for DB credentials; IAM, VPC, KMS encryption `[general]`.
- Dedicated schema/role for Bedrock (`bedrock_integration`, `bedrock_user`) limits blast radius.
- Cost: HNSW indexes consume memory; Optimized Reads reduce I/O cost for large indexes; blog cites up to 9x QPS for vector workloads exceeding memory.

## 6. Diagram
Bedrock KB ingesting S3 documents into an Aurora pgvector table via the Data API, then SQL/hybrid retrieval.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html (Aurora as KB: prerequisites, schema, indexes)
- https://aws.amazon.com/blogs/database/supercharging-vector-search-performance-and-relevance-with-pgvector-0-8-0-on-amazon-aurora-postgresql/ (iterative scans)
- https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-rds-for-postgresql-pgvector-080/ (RDS versions)
- https://aws.amazon.com/blogs/database/accelerate-hnsw-indexing-and-searching-with-pgvector-on-amazon-aurora-postgresql-compatible-edition-and-amazon-rds-for-postgresql/ (HNSW)
- https://aws.amazon.com/blogs/database/accelerate-generative-ai-workloads-on-amazon-aurora-with-optimized-reads-and-pgvector/ (Optimized Reads benchmarks)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.optimized.reads.html (Optimized Reads docs)
- https://aws.amazon.com/blogs/machine-learning/selecting-a-vector-store-for-amazon-bedrock-knowledge-bases/ (dimension limit, comparison)
