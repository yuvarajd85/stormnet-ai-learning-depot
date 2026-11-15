---
id: svc-amazon-dynamodb
kind: service
domain: services
title: "Amazon DynamoDB and DynamoDB Streams"
tasks: ["1.4.1", "1.6.2"]
skills: []
services: ["Amazon DynamoDB", "Amazon DynamoDB Streams"]
sources:
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ttl.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-use-s3-too.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html
diagram:
  nodes:
    - { id: app, label: "Chat app (Lambda/ECS)", x: 0, y: 0, what: "Handles each user turn.", why: "Stateless compute needs external memory.", tip: "Stateless service + DynamoDB = conversation context." }
    - { id: ddb, label: "DynamoDB table", x: 220, y: 0, what: "Key = session id, sort key = turn/timestamp; items hold messages, summaries, metadata; TTL expires old sessions.", why: "Single-digit-ms reads at any scale.", tip: "Item limit is 400 KB; large content goes to S3." }
    - { id: fm, label: "Bedrock FM", x: 440, y: -80, what: "Receives recent turns as context.", why: "Multi-turn coherence.", tip: "Trim or summarize history to fit context windows." }
    - { id: st, label: "DynamoDB Streams", x: 440, y: 80, what: "24-hour ordered change log per item.", why: "Event-driven reactions.", tip: "Retention is 24 hours." }
    - { id: osi, label: "OpenSearch Ingestion", x: 660, y: 80, what: "CDC from Streams (plus PITR snapshot) into OpenSearch.", why: "Adds search/vector capability DynamoDB lacks.", tip: "Same Region and account; one table per pipeline." }
  edges:
    - { from: app, to: ddb, label: "Get/Put turns" }
    - { from: app, to: fm, label: "prompt + history" }
    - { from: ddb, to: st, label: "item changes" }
    - { from: st, to: osi, label: "CDC" }
quiz:
  - q: "A serverless chatbot on Lambda must keep per-session conversation history with single-digit-millisecond reads, automatic expiry of inactive sessions, and no capacity planning for unpredictable traffic. Which design fits?"
    type: single
    options:
      - { text: "DynamoDB on-demand table keyed by session ID with a TTL attribute", correct: true, explain: "DynamoDB is serverless with single-digit ms performance, on-demand mode scales with no administration, and TTL deletes expired items at no charge." }
      - { text: "Aurora PostgreSQL with a cron cleanup job", correct: false, explain: "Works but adds capacity and ops overhead; not the best fit for the stated serverless requirement." }
      - { text: "S3 object per message with S3 Lifecycle", correct: false, explain: "Object reads are not single-digit-ms key lookups for turn history." }
      - { text: "OpenSearch domain", correct: false, explain: "Heavier than needed for key-based history." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html
  - q: "Which statements about DynamoDB Streams are correct? Choose TWO."
    type: multi
    options:
      - { text: "Stream records are retained for 24 hours", correct: true, explain: "All stream data has a 24-hour lifetime." }
      - { text: "Ordering is guaranteed per item (same primary key), not across a whole partition or table", correct: true, explain: "Docs state per-item ordering." }
      - { text: "Retention can be extended to 365 days", correct: false, explain: "365 days is Kinesis Data Streams' maximum retention, not DynamoDB Streams." }
      - { text: "A no-op PutItem that changes nothing writes a stream record", correct: false, explain: "No record is written when no data changes." }
      - { text: "The StreamViewType can be edited in place after creation", correct: false, explain: "You must disable and create a new stream." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
  - q: "Product records stored in DynamoDB must also be searchable semantically. DynamoDB itself provides no vector search. What is the documented managed way to keep an OpenSearch index in sync, including initial backfill?"
    type: single
    options:
      - { text: "OpenSearch Ingestion pipeline with DynamoDB as source, using a PITR export to S3 followed by DynamoDB Streams", correct: true, explain: "Snapshot mode needs PITR and Streams; the pipeline then applies CDC." }
      - { text: "Nightly full Scan by Lambda", correct: false, explain: "Not the documented managed pattern and loses near-real-time." }
      - { text: "DAX", correct: false, explain: "Read cache only." }
      - { text: "DynamoDB TTL to copy items", correct: false, explain: "TTL deletes; it does not replicate." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html
  - q: "An agent stores a 2 MB tool transcript with each conversation turn. Writes start failing with ValidationException. What is the recommended remedy?"
    type: single
    options:
      - { text: "Store the transcript as an S3 object and keep the S3 identifier in the DynamoDB item (or compress/split the item)", correct: true, explain: "Item size limit is 400 KB; docs recommend S3 pointers, compression, or splitting by sort key." }
      - { text: "Switch to provisioned capacity", correct: false, explain: "Capacity mode does not change item size." }
      - { text: "Enable Streams", correct: false, explain: "Unrelated." }
      - { text: "Add a global secondary index", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-use-s3-too.html
  - q: "A read-heavy FM app repeatedly fetches the same reference items from DynamoDB and needs microsecond latency without managing cache invalidation. What should be added?"
    type: single
    options:
      - { text: "DynamoDB Accelerator (DAX)", correct: true, explain: "DAX is a fully managed in-memory cache for DynamoDB offering up to 10x improvement, ms to microseconds." }
      - { text: "DynamoDB Streams", correct: false, explain: "Change log, not cache." }
      - { text: "Global tables", correct: false, explain: "Multi-Region replication for availability and locality." }
      - { text: "S3 Intelligent-Tiering", correct: false, explain: "Storage class, unrelated." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html
  - q: "Which DynamoDB capabilities help a globally deployed assistant meet availability and recovery goals? Choose TWO."
    type: multi
    options:
      - { text: "Global tables with multi-active replication (99.999% availability SLA)", correct: true, explain: "Documented." }
      - { text: "Point-in-time recovery restoring to any second in the last 1-35 days", correct: true, explain: "Continuous backups configurable between 1 and 35 days." }
      - { text: "Streams as a backup mechanism", correct: false, explain: "24-hour log, not a backup." }
      - { text: "TTL as a backup", correct: false, explain: "Deletes data." }
      - { text: "DAX as the system of record", correct: false, explain: "A cache." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html
---

## 1. What it is and when to use it
DynamoDB is a serverless, fully managed key-value/document NoSQL database with single-digit-millisecond performance at scale. In GenAI apps it is the **state layer**: conversation history (1.6.2), session and user metadata, prompt/config lookups, idempotency, agent state, and sometimes metadata paired with an external vector store (1.4.1). It has **no native vector search**.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Capacity modes**: on-demand (pay per request, scales to zero, no cold starts) and provisioned. Pricing dimensions: reads, writes, storage, optional features. Always-free tier: 25 GB, 25 RCU/WCU.
- **Item size limit: 400 KB**. Remedies: compress, split via sort key (item collection), or store payload in S3 with a pointer (no cross-service transaction; clean up orphans).
- No JOINs: denormalize. Strong consistency options and ACID transactions available.
- **TTL**: attribute in epoch seconds; deletes expired items at no charge; deletion is background (not instant) so filter expired items in reads; deletions appear in Streams.
- **Streams**: ordered per-item change log, **24-hour retention**, view types `KEYS_ONLY`, `NEW_IMAGE`, `OLD_IMAGE`, `NEW_AND_OLD_IMAGES` (immutable once set; change requires new stream); shards map to partitions; Lambda `ParallelizationFactor` up to 10 preserves per-item order; max two concurrent readers per shard before throttling. Alternative: **Kinesis Data Streams for DynamoDB** for longer retention (KDS retention up to 365 days).
- **Global tables**: multi-active, 99.999% availability. **PITR**: restore to any second within 1-35 days. Default 3-AZ replication, 99.99% SLA. Encryption at rest by default (AWS owned, AWS managed or customer managed KMS key).
- **DAX**: in-memory cache, up to 10x (ms to us).
- **Zero-ETL**: to Redshift and to OpenSearch via OpenSearch Ingestion.

## 3. Architecture and integration patterns
- **Conversation history** (design pattern, not a documented prescription): partition key = session/user ID, sort key = turn timestamp; query latest N turns; store summaries to bound prompt size; TTL for retention policy; S3 pointer for large artifacts.
- **Metadata + vectors**: keep rich metadata in DynamoDB, vectors in OpenSearch/Aurora; sync via Streams or OpenSearch Ingestion.
- **Event-driven**: Streams -> Lambda (filter events to cut cost) for embeddings refresh, audit, or cache invalidation.
- **Caching**: DAX for DynamoDB reads; semantic caching of FM responses belongs in ElastiCache/MemoryDB.

## 4. Exam focus
**Signal keywords**: "conversation history", "session state", "single-digit millisecond", "serverless", "TTL", "change data capture", "multi-Region active-active".

| Need | Pick | Why |
|---|---|---|
| Chat history by session | DynamoDB | Key-based, scalable |
| Semantic retrieval | OpenSearch / pgvector / S3 Vectors | DynamoDB lacks vector search |
| Cache identical-ish prompts | ElastiCache/MemoryDB vector | Similarity match |
| Relational joins | Aurora/RDS | DynamoDB has no JOIN |
| Event retention >24 h | Kinesis Data Streams | Streams caps at 24 h |

**Traps**
- Streams retention is 24 hours, not days.
- 400 KB item cap: do not store large transcripts or documents inline.
- TTL is not immediate and not a backup/archive tool.
- DAX caches DynamoDB reads; it is not a semantic cache.
- Exactly-once and per-item ordering, not table-wide ordering.

## 5. Security, governance, cost, and performance
- IAM-only auth, attribute-level fine-grained access control, resource policies, Block Public Access.
- Encrypt with customer managed KMS keys where required; use the AWS Database Encryption SDK for client-side encryption.
- Cost: on-demand for spiky chat traffic, TTL to cap storage, keep items small, filter Lambda stream events.
- PII in history: apply retention via TTL and mask before persisting (pair with Comprehend/Macie per domain 3).

## 6. Diagram
Chat app persists turns in DynamoDB (TTL, 400 KB item limit), feeds recent turns to the FM, and replicates changes via Streams to OpenSearch for search.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html (capabilities, modes, DAX, global tables, PITR)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html (Streams behavior)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ttl.html (TTL; fetched summary was thin - deletion timing left unquantified)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-use-s3-too.html (400 KB limit, S3 pointer)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/configure-client-ddb.html (OpenSearch Ingestion from DynamoDB)
- https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html (Kinesis retention up to 365 days, for the Streams contrast)
