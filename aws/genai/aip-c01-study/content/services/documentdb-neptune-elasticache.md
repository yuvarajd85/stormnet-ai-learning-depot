---
id: svc-documentdb-neptune-elasticache
kind: service
domain: services
title: "DocumentDB, Neptune and ElastiCache for GenAI"
tasks: ["1.4.1", "1.5.3"]
skills: []
services: ["Amazon DocumentDB", "Amazon Neptune", "Amazon ElastiCache"]
sources:
  - https://docs.aws.amazon.com/documentdb/latest/developerguide/vector-search.html
  - https://docs.aws.amazon.com/neptune-analytics/latest/userguide/what-is-neptune-analytics.html
  - https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-vs-neptune-database.html
  - https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-features.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-graphs.html
  - https://aws.amazon.com/blogs/database/lower-cost-and-latency-for-ai-using-amazon-elasticache-as-a-semantic-cache-with-amazon-bedrock/
  - https://docs.aws.amazon.com/memorydb/latest/devguide/vector-search-overview.html
  - https://aws.amazon.com/blogs/database/the-role-of-vector-datastores-in-generative-ai-applications/
diagram:
  nodes:
    - { id: user, label: "User prompt", x: 0, y: 0, what: "Incoming question.", why: "Entry point.", tip: "Embed once; reuse the vector for cache and retrieval." }
    - { id: emb, label: "Embedding model", x: 220, y: 0, what: "Titan/Cohere embedding via Bedrock.", why: "Vector for similarity.", tip: "Same model for cache keys and docs only if you share a space." }
    - { id: cache, label: "ElastiCache (Valkey) semantic cache", x: 440, y: -80, what: "Vector search over prior prompts; similarity threshold decides hit; TTL expires entries.", why: "Skip the LLM call on near-duplicate questions.", tip: "Hit = millisecond answer, no inference cost." }
    - { id: kb, label: "Retrieval store", x: 440, y: 80, what: "DocumentDB vectors or Neptune Analytics graph (GraphRAG) or other store.", why: "Grounding on a miss.", tip: "GraphRAG = vector search plus graph traversal." }
    - { id: fm, label: "Bedrock FM", x: 660, y: 80, what: "Generates the answer; response written back to cache.", why: "Only on miss.", tip: "Cache write includes TTL." }
  edges:
    - { from: user, to: emb, label: "embed" }
    - { from: emb, to: cache, label: "KNN lookup" }
    - { from: emb, to: kb, label: "on miss" }
    - { from: kb, to: fm, label: "context" }
    - { from: fm, to: cache, label: "store answer" }
quiz:
  - q: "A support bot receives many paraphrased versions of the same question. The team wants to avoid repeated LLM inference costs and return answers in milliseconds, while expiring stale answers automatically. What design fits?"
    type: single
    options:
      - { text: "Semantic cache in ElastiCache for Valkey: embed the prompt, run a vector similarity lookup against cached prompts with a threshold, store responses with a TTL", correct: true, explain: "The AWS blog describes this flow, using HNSW with cosine distance, a configurable similarity threshold and TTL." }
      - { text: "Exact-match cache keyed on the prompt string", correct: false, explain: "Misses paraphrases." }
      - { text: "DynamoDB Accelerator", correct: false, explain: "Caches DynamoDB reads, not FM responses by semantic similarity." }
      - { text: "Increase Bedrock provisioned throughput", correct: false, explain: "Raises capacity, does not remove repeated inference cost." }
    source: https://aws.amazon.com/blogs/database/lower-cost-and-latency-for-ai-using-amazon-elasticache-as-a-semantic-cache-with-amazon-bedrock/
  - q: "Questions require connecting entities across many documents (for example supplier -> contract -> regulation) through multiple logical steps. Which managed Bedrock capability and store address this?"
    type: single
    options:
      - { text: "Bedrock Knowledge Bases GraphRAG backed by Amazon Neptune Analytics", correct: true, explain: "GraphRAG identifies relationships among entities and traverses the graph after initial vector search; it uses Neptune Analytics for graph and vector storage." }
      - { text: "Plain vector RAG on DocumentDB", correct: false, explain: "Retrieves similar chunks but does not build or traverse an entity graph." }
      - { text: "ElastiCache for Valkey", correct: false, explain: "Cache/vector store without graph traversal." }
      - { text: "Neptune Database with a Lambda crawler", correct: false, explain: "Not the managed GraphRAG feature." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-graphs.html
  - q: "Which are documented limitations of Bedrock Knowledge Bases GraphRAG? Choose TWO."
    type: multi
    options:
      - { text: "Amazon S3 is the only supported data source", correct: true, explain: "Listed in considerations." }
      - { text: "Autoscaling is not supported for the Neptune Analytics graph", correct: true, explain: "Listed in considerations." }
      - { text: "Graph build cannot use a foundation model", correct: false, explain: "You choose an FM for graph construction." }
      - { text: "Deleting the knowledge base automatically deletes the graph", correct: false, explain: "The graph is not deleted automatically; delete it explicitly or charges continue." }
      - { text: "Unlimited files per data source", correct: false, explain: "Default is 1,000 files per data source, adjustable to a maximum of 10,000." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-graphs.html
  - q: "A product catalog already stored as JSON documents in Amazon DocumentDB needs semantic search. Which statements are correct? Choose TWO."
    type: multi
    options:
      - { text: "Vector search is available on DocumentDB 5.0 instance-based clusters", correct: true, explain: "Stated in the version compatibility section." }
      - { text: "Vector indexes support up to 2,000 dimensions; up to 16,000 dimensions can be stored without an index", correct: true, explain: "Documented limits." }
      - { text: "Only exact search is possible", correct: false, explain: "HNSW and IVFFlat indexes exist; without an index you get exact search." }
      - { text: "Elastic clusters are required", correct: false, explain: "Docs say instance-based clusters." }
      - { text: "Compound or partial vector indexes are supported", correct: false, explain: "No other index options (compound, sparse, partial) are supported with vector indexes." }
    source: https://docs.aws.amazon.com/documentdb/latest/developerguide/vector-search.html
  - q: "Choose the best statement contrasting Neptune Database and Neptune Analytics."
    type: single
    options:
      - { text: "Neptune Database is a serverless graph database for scalable, highly available transactional graph workloads; Neptune Analytics is an in-memory engine for analyzing large graphs with algorithms and vector search", correct: true, explain: "Matches the vs-page definitions; Analytics loads from Neptune Database or S3." }
      - { text: "They are the same engine with different names", correct: false, explain: "Distinct products." }
      - { text: "Neptune Analytics is the OLTP store with Multi-AZ failover", correct: false, explain: "That describes Neptune Database." }
      - { text: "Neptune Database provides GraphRAG in Bedrock Knowledge Bases", correct: false, explain: "GraphRAG uses Neptune Analytics." }
    source: https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-vs-neptune-database.html
  - q: "A team stores embeddings in MemoryDB with an HNSW index and frequently overwrites and deletes vectors. What risk do the docs call out?"
    type: single
    options:
      - { text: "Deleting or overwriting vectors can cause excess index memory use and degraded recall; reindexing restores it", correct: true, explain: "Stated in the vector index algorithms section." }
      - { text: "HNSW indexes cannot be created on JSON keys", correct: false, explain: "JSON and HASH indexes are supported." }
      - { text: "Index updates are strongly consistent immediately", correct: false, explain: "Indexes are eventually consistent via a background thread." }
      - { text: "Search is allowed during backfill", correct: false, explain: "Queries during backfill are terminated with an error." }
    source: https://docs.aws.amazon.com/memorydb/latest/devguide/vector-search-overview.html
---

## 1. What it is and when to use it
Three non-primary options for GenAI data tiers: **DocumentDB** (JSON documents with vector search), **Neptune** (graph; Neptune Analytics powers GraphRAG), and **ElastiCache/MemoryDB** (in-memory vector search and semantic caching). They are chosen when data already lives there or when the pattern (graph reasoning, cache) demands it (1.4.1, 1.5.3).

## 2. Key concepts, limits, quotas, pricing dimensions
**DocumentDB**
- Vector search on **5.0+ instance-based clusters**. Index types **HNSW** (default from engine patch 3.0.4574) and **IVFFlat**; similarity `euclidean`, `cosine`, `dotProduct`.
- Indexed up to **2,000 dimensions**; up to 16,000 stored unindexed. No index -> exact nearest-neighbor.
- HNSW: `m` default 16 (2-100), `efConstruction` default 64 (>= 2*m), `efSearch` default 40. IVFFlat: `lists`, `probes`. `$vectorSearch` operator from 8.0. No compound/sparse/partial vector indexes; HNSW parallel build unsupported in 5.0.

**Neptune**
- *Neptune Database*: serverless graph DB; scale to 100,000 queries/s, Multi-AZ, multi-Region.
- *Neptune Analytics*: memory-optimized graph analytics engine; graph algorithms, low-latency queries, **vector search within graph traversals**, openCypher; loads from Neptune Database or S3; provisions compute from graph size.
- **Bedrock KB GraphRAG**: Neptune Analytics stores graph+vectors; after vector search, retrieves linked nodes/chunks and traverses the graph. Limits: custom graph-build config unsupported, no autoscaling, **S3 only**, 1,000 files per data source (raise to 10,000), you pick an FM for graph construction, hierarchical chunking returns child chunks only. Seven Regions listed (Frankfurt, London, Ireland, Oregon, N. Virginia, Tokyo, Singapore). Delete KB first, then the graph, or charges continue.

**ElastiCache / MemoryDB**
- ElastiCache vector search: HNSW and FLAT with Euclidean/cosine/inner product; semantic caching with Valkey `[availability: Valkey 8.2 node-based clusters, from a search excerpt - unverified]`.
- Blog results (AWS experiment, not a guarantee): up to 86% lower LLM inference cost and up to 88% lower average latency; typical similarity threshold ~0.8; TTL removes stale entries; Titan embeddings + HNSW/cosine.
- MemoryDB vector: FLAT (exact, linear) and HNSW (approximate; `M`, `EF_CONSTRUCTION`, `EF_RUNTIME`); HASH or JSON keys; index updates asynchronous (eventually consistent); queries during backfill error; index-level ACL checks; described as durable and for peak-performance use cases.

## 3. Architecture and integration patterns
- **Semantic cache in front of RAG**: embed -> cache KNN -> hit returns; miss -> retrieve -> Bedrock FM -> write answer + TTL.
- **GraphRAG**: S3 docs -> Bedrock KB (graph construction FM) -> Neptune Analytics -> vector then graph expansion.
- **DocumentDB RAG**: reuse existing JSON store; embeddings in a field with an HNSW index.
- Agent memory: cache/graph for fast recall; DynamoDB for durable history.

## 4. Exam focus
**Signal keywords**: "paraphrased/repeated questions reduce cost" -> semantic cache; "relationships between entities", "multi-hop" -> GraphRAG/Neptune Analytics; "already JSON in DocumentDB" -> DocumentDB vector search; "microsecond vector latency" -> MemoryDB/ElastiCache.

| Requirement | Best | Not |
|---|---|---|
| Cut repeated LLM cost | ElastiCache/MemoryDB semantic cache | DAX, provisioned throughput |
| Multi-hop entity reasoning | Neptune Analytics GraphRAG | Plain vector store |
| Hybrid keyword+vector+facets | OpenSearch | DocumentDB/Valkey |
| SQL joins + vectors | Aurora/RDS pgvector | DocumentDB |
| Durable in-memory vectors | MemoryDB | ElastiCache (cache semantics) |

**Traps**
- GraphRAG uses **Neptune Analytics**, not Neptune Database.
- GraphRAG supports only S3 as data source.
- DocumentDB vector indexes cap at 2,000 dimensions (Titan v1.2 multimodal 1536 fits; some 3072-d embeddings would not be indexable).
- A semantic cache is not a knowledge store; stale answers need TTL/invalidation.

## 5. Security, governance, cost, and performance
- MemoryDB/Valkey ACLs include a `@search` category; index access requires access to all keys in its prefix list.
- Tune similarity threshold: too low = wrong cached answers; too high = few hits.
- In-memory tiers are cost-heavy per GB; cache hot answers only.
- HNSW parameters trade recall vs build time/size (DocumentDB, MemoryDB).

## 6. Diagram
Semantic cache-first request flow with fallback to a graph or document retrieval store and the FM.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/documentdb/latest/developerguide/vector-search.html (DocumentDB vector search)
- https://docs.aws.amazon.com/neptune-analytics/latest/userguide/what-is-neptune-analytics.html (Neptune Analytics)
- https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-vs-neptune-database.html (Database vs Analytics)
- https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-features.html (features)
- https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-graphs.html (GraphRAG limits)
- https://aws.amazon.com/blogs/database/lower-cost-and-latency-for-ai-using-amazon-elasticache-as-a-semantic-cache-with-amazon-bedrock/ (semantic cache)
- https://docs.aws.amazon.com/memorydb/latest/devguide/vector-search-overview.html (MemoryDB vector)
- https://aws.amazon.com/blogs/database/the-role-of-vector-datastores-in-generative-ai-applications/ (databases with vector support)
