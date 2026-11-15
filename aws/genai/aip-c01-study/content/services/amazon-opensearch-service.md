---
id: svc-amazon-opensearch-service
kind: service
domain: services
title: "Amazon OpenSearch Service (vector engine)"
tasks: ["1.4.1", "1.4.3", "1.5.3", "1.5.4"]
skills: []
services: ["Amazon OpenSearch Service"]
sources:
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/knn.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-vector-search.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-sharding.html
  - https://aws.amazon.com/blogs/big-data/power-neural-search-with-ai-ml-connectors-in-amazon-opensearch-service/
  - https://aws.amazon.com/about-aws/whats-new/2025/08/amazon-opensearch-serverless-ai-connectors-hybrid-search/
  - https://aws.amazon.com/blogs/big-data/opensearch-vector-engine-is-now-disk-optimized-for-low-cost-accurate-vector-search/
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html
  - https://aws.amazon.com/blogs/machine-learning/selecting-a-vector-store-for-amazon-bedrock-knowledge-bases/
  - https://aws.amazon.com/blogs/database/the-role-of-vector-datastores-in-generative-ai-applications/
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
diagram:
  nodes:
    - { id: src, label: "Documents (S3)", x: 0, y: 0, what: "Source text/chunks.", why: "Corpus to index.", tip: "Chunking/embedding can be done by Bedrock KB or by your pipeline." }
    - { id: ing, label: "Ingest pipeline", x: 220, y: 0, what: "text_embedding processor calls an ML connector for embeddings at ingest.", why: "Keeps embedding generation inside the cluster flow.", tip: "Neural search is available from OpenSearch 2.9." }
    - { id: bed, label: "Bedrock / SageMaker model", x: 440, y: -80, what: "Embedding model reached via ML Commons connector.", why: "Same model must be used at query time.", tip: "Dimension of knn_vector must match the model." }
    - { id: idx, label: "k-NN index", x: 440, y: 40, what: "knn_vector field + text/metadata fields; HNSW/IVF per engine.", why: "Vector + lexical + filters in one store.", tip: "Primary shard count is fixed at creation." }
    - { id: sp, label: "Search pipeline", x: 660, y: 40, what: "Normalization processor merges BM25 and neural/k-NN scores (hybrid).", why: "Better relevance than either alone.", tip: "Hybrid = lexical + vector." }
    - { id: app, label: "RAG app / Bedrock KB", x: 880, y: 40, what: "Retrieves top-k, builds prompt.", why: "Grounds the FM.", tip: "Bedrock KB can use OpenSearch as its vector store." }
  edges:
    - { from: src, to: ing, label: "bulk index" }
    - { from: ing, to: bed, label: "embed" }
    - { from: ing, to: idx, label: "doc + vector" }
    - { from: idx, to: sp, label: "query" }
    - { from: sp, to: app, label: "hits" }
quiz:
  - q: "An e-commerce RAG assistant needs semantic matching plus exact keyword matching on SKU codes, with metadata filters and faceting, at high QPS. Which retrieval store and technique fit best?"
    type: single
    options:
      - { text: "OpenSearch with hybrid search combining lexical, neural and k-NN queries", correct: true, explain: "OpenSearch supports hybrid search (normalization processor) combining keyword and vector scores along with filtering and aggregations." }
      - { text: "S3 Vectors alone", correct: false, explain: "S3 Vectors targets cost-optimized, less frequent queries; advanced hybrid search/facets are cited as OpenSearch strengths (S3 Vectors integrates with OpenSearch for that)." }
      - { text: "DynamoDB with a GSI on the embedding", correct: false, explain: "DynamoDB has no native vector similarity search." }
      - { text: "ElastiCache semantic cache only", correct: false, explain: "A cache for repeated prompts, not a document retrieval store." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
  - q: "You are creating an OpenSearch Service index for a read-heavy semantic search workload and expect ~150 GiB of data with modest growth. Which shard sizing is consistent with AWS guidance?"
    type: single
    options:
      - { text: "Target shards of roughly 10-30 GiB and decide primary shard count before indexing (about 5-15 primaries)", correct: true, explain: "Docs: 10-30 GiB for latency-sensitive search workloads; primary shard count is hard to change later." }
      - { text: "One shard of 150 GiB, change later with an API call", correct: false, explain: "Large shards hurt recovery and you cannot easily change primaries on an existing index." }
      - { text: "Many 1 GiB shards for parallelism", correct: false, explain: "Too many small shards cause CPU/memory pressure and OOM." }
      - { text: "Shards of 30-50 GiB because that is the search guidance", correct: false, explain: "30-50 GiB is the write-heavy/log guidance." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-sharding.html
  - q: "Which statements about a managed OpenSearch Service domain's k-NN memory are correct? Choose TWO."
    type: multi
    options:
      - { text: "The Java heap uses half of instance RAM, up to 32 GiB", correct: true, explain: "Stated in the k-NN docs." }
      - { text: "By default k-NN can use up to 50% of the remaining half, so a 32 GiB instance holds about 8 GiB of graphs", correct: true, explain: "Documented example (32 x 0.5 x 0.5)." }
      - { text: "Graph memory is unlimited because vectors live on disk", correct: false, explain: "In-memory mode loads graphs into RAM; on_disk mode is a separate, opt-in mode." }
      - { text: "KNNGraphMemoryUsage should be ignored", correct: false, explain: "Docs say to check it per data node against the circuit breaker limit." }
      - { text: "k can be up to 100,000", correct: false, explain: "Maximum k is 10,000." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/knn.html
  - q: "A team wants OpenSearch to call an Amazon Bedrock embedding model automatically when documents are indexed, and again for text queries. What provides this?"
    type: single
    options:
      - { text: "Neural search: an ML connector plus an ingest pipeline with the text_embedding processor and neural queries", correct: true, explain: "Neural search (2.9+) automates text-to-vector at ingestion and search using Bedrock/SageMaker connectors." }
      - { text: "A Lambda that polls the index every minute", correct: false, explain: "Unneeded custom glue; the built-in processor does this." }
      - { text: "UltraWarm storage", correct: false, explain: "A storage tier, not an embedding mechanism." }
      - { text: "Cross-cluster replication", correct: false, explain: "Replication, not embeddings." }
    source: https://aws.amazon.com/blogs/big-data/power-neural-search-with-ai-ml-connectors-in-amazon-opensearch-service/
  - q: "Which OpenSearch capabilities are documented for reducing vector memory cost? Choose TWO."
    type: multi
    options:
      - { text: "on_disk mode (OpenSearch 2.17+) keeping compressed vectors in memory and rescoring with full-precision vectors from disk", correct: true, explain: "Two-phase search with oversampling; default compression for on_disk is 32x." }
      - { text: "Compression levels such as 2x, 4x, 8x, 16x, 32x", correct: true, explain: "Documented set of compression levels (some only with on_disk)." }
      - { text: "Disabling HNSW and storing vectors in _source only", correct: false, explain: "Eliminates ANN search." }
      - { text: "Raising replica count to 0 to shrink memory per query", correct: false, explain: "Reduces availability, not a documented vector-memory feature." }
      - { text: "Switching the domain to serverless Classic to get IVF", correct: false, explain: "Classic serverless vector collections do not support IVF." }
    source: https://aws.amazon.com/blogs/big-data/opensearch-vector-engine-is-now-disk-optimized-for-low-cost-accurate-vector-search/
  - q: "A product catalog lives in DynamoDB and must be searchable by keyword and meaning in OpenSearch with near-real-time updates and an initial backfill. What is the managed path?"
    type: single
    options:
      - { text: "OpenSearch Ingestion pipeline with a DynamoDB source (PITR snapshot export to S3 plus DynamoDB Streams)", correct: true, explain: "A full snapshot needs PITR and Streams; streams-only needs just Streams. Same Region and account required." }
      - { text: "DAX", correct: false, explain: "An in-memory cache for DynamoDB reads, not search indexing." }
      - { text: "DynamoDB TTL", correct: false, explain: "Expires items." }
      - { text: "S3 Lifecycle", correct: false, explain: "Storage class transitions only." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html
  - q: "Which statements about OpenSearch Serverless vector search collections are correct? Choose TWO."
    type: multi
    options:
      - { text: "The vector engine supports Euclidean, cosine and dot product, and up to 16,000 dimensions", correct: true, explain: "Stated in the vector search collections page." }
      - { text: "NextGen collections default to 32x compression and need no engine/mode parameters", correct: true, explain: "NextGen auto-selects configuration and compresses 32x by default." }
      - { text: "Classic collections support the Lucene engine and IVF", correct: false, explain: "Classic supports only HNSW with Faiss; no Lucene or IVF." }
      - { text: "You must size and patch data nodes", correct: false, explain: "Serverless removes infrastructure management." }
      - { text: "NextGen refresh interval is 60 seconds", correct: false, explain: "NextGen is 5 seconds; Classic is 60." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-vector-search.html
---

## 1. What it is and when to use it
OpenSearch Service (managed domains) and OpenSearch Serverless provide **vector + lexical + filter + aggregation** in one engine. It is the default high-performance RAG retrieval store when you need hybrid search, rich filtering, or very low latency; Bedrock Knowledge Bases can use it as a managed vector store (tasks 1.4.x, 1.5.3, 1.5.4).

## 2. Key concepts, limits, quotas, pricing dimensions
- **k-NN**: index with `index.knn: true` and `knn_vector` fields; `knn` query needs `k` plus `size` or you get k per shard. Managed domain doc: a `knn_vector` holds up to **10,000** floats; max `k` = **10,000**; distance by Euclidean/cosine (managed page); settings tunable via `_cluster/settings` except circuit-breaker toggles.
- **Memory (managed)**: heap = half of RAM up to 32 GiB; k-NN graphs default to 50% of the remaining half (32 GiB instance -> ~8 GiB graphs). Watch `KNNGraphMemoryUsage` per data node.
- **Disk-based / compression**: `mode` = `in_memory` or `on_disk` as of OpenSearch 2.17; on_disk keeps quantized vectors in memory, rescoring with full precision from disk (oversample factor); compression 2x/4x/8x/16x/32x, on_disk default 32x. Trade-off: some recall/latency for large memory savings.
- **k-NN indexes can move to UltraWarm/cold** on 2.17+ domains (graphs load from S3 on first query).
- **Sharding**: default 5 primaries + 1 replica; primary count is hard to change post-creation; 10-30 GiB/shard for search-latency workloads, 30-50 GiB for write-heavy/logs; <=25 shards per GiB heap; formula `(data + growth) x (1 + overhead) / shard size`.
- **Serverless vector collections**: Euclidean/cosine/dot-product, **16,000 dims**. *NextGen*: scales on demand, scale-to-zero when idle, 32x default compression (1x/2x/8x/16x/32x allowed), GPU-accelerated index build, 5 s refresh, vectors omitted from responses by default. *Classic*: Faiss HNSW only (no Lucene/IVF), 60 s refresh, billion-scale; >200 OCUs needs Support.
- **Neural search** (2.9+): ML connector (Bedrock, SageMaker) + ingest `text_embedding` + neural query. **Hybrid**: normalization processor in a search pipeline; also available on Serverless with AI connectors.
- Pricing: instance-hours + storage (domains); OCUs (serverless) `[rates not fetched]`.

## 3. Architecture and integration patterns
- **Bedrock KB -> OpenSearch** (managed vector store) for turnkey RAG; or custom pipeline with Titan/Cohere embeddings.
- **DynamoDB -> OpenSearch Ingestion** (CDC; snapshot needs PITR + Streams; each OCU handles up to 150 stream shards; same Region/account; one table per pipeline).
- **Topic-based segmentation / multi-index**: separate indexes per domain; route by metadata.
- **S3 Vectors** can back OpenSearch for cheaper storage, or export a snapshot to Serverless for high QPS.

## 4. Exam focus
**Signal keywords**: "hybrid search", "keyword and semantic", "facets/aggregations", "Neural plugin", "sharding strategy", "multi-index", "sub-second at high concurrency".

| Store | Best fit | Watch out |
|---|---|---|
| OpenSearch (domain/serverless) | Hybrid, filters, high QPS, rich search | Cost; shard/memory sizing |
| Aurora/RDS pgvector | Vectors beside transactional rows, SQL joins | Scale ceiling vs dedicated engine; HNSW memory |
| DynamoDB | Metadata, history, state | No native vector search (pair with OpenSearch) |
| ElastiCache for Valkey / MemoryDB | Semantic cache, microsecond vector lookups | In-memory cost; not a document search engine |
| DocumentDB | JSON docs + vectors (<=2,000 indexed dims) | Instance-based 5.0+ |
| Neptune Analytics | GraphRAG, relationship reasoning | Specialized |
| S3 Vectors | Cheapest large-scale, infrequent queries (sub-second; ~100 ms frequent) | Not hybrid/faceted |
| Bedrock KB (managed) | Fastest path; you choose the store | Less control of index internals |

**Traps**
- Neural plugin = embedding automation, not a model trainer.
- `k` without `size` returns k per shard.
- 30-50 GiB shard advice is for logs, not search.
- Mixing embedding models between ingest and query breaks relevance.
- Serverless Classic lacks IVF/Lucene.

## 5. Security, governance, cost, and performance
- Serverless: encryption, network and data-access policies per collection; managed: fine-grained access control, VPC `[general; not fetched]`.
- Cost levers: compression/on_disk, UltraWarm for k-NN indexes, serverless scale-to-zero (NextGen), right-sized shards.
- Performance: tune HNSW parameters, warm caches, avoid post_filter shrinking results below k (use filter inside the knn query).

## 6. Diagram
Neural/hybrid retrieval: ingest pipeline embeds via Bedrock connector, k-NN index stores vectors, search pipeline blends lexical and vector scores.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/knn.html (k-NN limits, memory)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-vector-search.html (serverless vector, NextGen/Classic)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/bp-sharding.html (shard guidance)
- https://aws.amazon.com/blogs/big-data/power-neural-search-with-ai-ml-connectors-in-amazon-opensearch-service/ (neural search setup)
- https://aws.amazon.com/about-aws/whats-new/2025/08/amazon-opensearch-serverless-ai-connectors-hybrid-search/ (serverless hybrid, connectors)
- https://aws.amazon.com/blogs/big-data/opensearch-vector-engine-is-now-disk-optimized-for-low-cost-accurate-vector-search/ (on_disk, compression)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html (DynamoDB pipeline)
- https://aws.amazon.com/blogs/machine-learning/selecting-a-vector-store-for-amazon-bedrock-knowledge-bases/ (store comparison)
- https://aws.amazon.com/blogs/database/the-role-of-vector-datastores-in-generative-ai-applications/ (databases with vector support)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html (S3 Vectors integration)
