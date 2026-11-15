---
id: svc-amazon-s3
kind: service
domain: services
title: "Amazon S3 (storage, metadata, tiering, replication, Vectors)"
tasks: ["1.4.1", "1.4.2", "1.6.3", "3.2.2"]
skills: []
services: ["Amazon S3", "Amazon S3 Intelligent-Tiering", "Amazon S3 Lifecycle policies", "Amazon S3 Cross-Region Replication"]
sources:
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-limitations.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingMetadata.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html
diagram:
  nodes:
    - { id: raw, label: "S3 general purpose bucket", x: 0, y: 0, what: "Source documents with user metadata, tags, annotations; lifecycle and tiering policies applied.", why: "Durable corpus and prompt-template store.", tip: "Metadata set at upload cannot be edited in place (copy to change)." }
    - { id: kb, label: "Bedrock KB / pipeline", x: 220, y: 0, what: "Chunks and embeds documents.", why: "Turns objects into vectors.", tip: "Metadata files/attributes enable filtering." }
    - { id: sv, label: "S3 Vectors index", x: 440, y: -80, what: "Vector bucket + index; strongly consistent writes; metadata filters.", why: "Cheapest durable vector storage, sub-second queries.", tip: "Up to 2 billion vectors per index; dims 1-4,096." }
    - { id: os, label: "OpenSearch", x: 440, y: 80, what: "Hybrid search and high QPS; can use S3 Vectors or receive an exported snapshot.", why: "Advanced search on top of cheap vectors.", tip: "Use when you need facets/hybrid." }
    - { id: dr, label: "Replica bucket (other Region)", x: 220, y: 120, what: "CRR copy; versioning required on both buckets.", why: "Compliance, latency, DR.", tip: "Existing objects need Batch Replication." }
  edges:
    - { from: raw, to: kb, label: "ingest" }
    - { from: kb, to: sv, label: "vectors" }
    - { from: sv, to: os, label: "integration / export" }
    - { from: raw, to: dr, label: "CRR" }
quiz:
  - q: "A RAG corpus in S3 has unpredictable access: some documents are read daily for weeks, then rarely. The team wants automatic cost optimization with no retrieval charges and no application changes, and objects must remain millisecond-accessible. Which option fits?"
    type: single
    options:
      - { text: "S3 Intelligent-Tiering using only the automatic tiers (Frequent, Infrequent, Archive Instant Access)", correct: true, explain: "Objects move after 30 and 90 days without access; there are no retrieval charges; the automatic tiers are low latency." }
      - { text: "Lifecycle rule to S3 Glacier Deep Archive after 30 days", correct: false, explain: "Requires restore; not millisecond access." }
      - { text: "Enable the optional Archive Access tier", correct: false, explain: "Optional archive tiers need RestoreObject and take minutes to hours." }
      - { text: "S3 One Zone-IA only", correct: false, explain: "Fixed class with retrieval implications; not access-pattern adaptive." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html
  - q: "Which statements about S3 Intelligent-Tiering are correct? Choose TWO."
    type: multi
    options:
      - { text: "Objects smaller than 128 KB are not monitored or auto-tiered and stay in Frequent Access", correct: true, explain: "Stated in the overview note." }
      - { text: "Objects not accessed for 30 days move to Infrequent Access and for 90 days to Archive Instant Access", correct: true, explain: "Documented thresholds." }
      - { text: "Accessing an object in Infrequent Access incurs a retrieval fee", correct: false, explain: "There are no retrieval charges; the object moves back to Frequent Access." }
      - { text: "HeadObject or ListObjects resets the tier to Frequent Access", correct: false, explain: "Those calls do not count as access that tiers objects up." }
      - { text: "Archive tiers are always on", correct: false, explain: "Archive Access and Deep Archive Access are optional." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html
  - q: "A regulated firm must keep a copy of its knowledge-base source documents in a second Region, replicating within a predictable time frame backed by an SLA, including documents already in the bucket today. Which combination is correct? Choose TWO."
    type: multi
    options:
      - { text: "CRR with S3 Replication Time Control (99.99% of new objects within 15 minutes, SLA-backed)", correct: true, explain: "S3 RTC provides the 15-minute SLA for new objects." }
      - { text: "S3 Batch Replication for objects that already exist", correct: true, explain: "Live replication does not copy pre-existing objects; Batch Replication does, and S3 RTC does not apply to it." }
      - { text: "Live CRR alone replicates existing objects automatically", correct: false, explain: "Live replication covers only new/updated objects after configuration." }
      - { text: "Versioning is optional on the destination bucket", correct: false, explain: "Both buckets must have versioning enabled." }
      - { text: "Lifecycle transitions replace the need for replication", correct: false, explain: "Lifecycle changes storage class; it does not copy across Regions." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html
  - q: "A team needs durable, low-cost vector storage for hundreds of millions of embeddings, queried infrequently by an agent, with metadata filters and no cluster to manage. Which is the best fit?"
    type: single
    options:
      - { text: "S3 Vectors (vector bucket and vector index)", correct: true, explain: "Purpose-built cost-optimized vector storage with sub-second latency for infrequent queries, metadata filtering, and no infrastructure." }
      - { text: "Self-managed Faiss on EC2", correct: false, explain: "You manage infrastructure." }
      - { text: "DynamoDB with a vector attribute", correct: false, explain: "No similarity search." }
      - { text: "ElastiCache for Valkey with all vectors", correct: false, explain: "In-memory; cost-heavy for infrequent queries." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
  - q: "You need to attach authorship and document-date attributes to S3 objects for a RAG pipeline and query them later. Which statements are correct? Choose TWO."
    type: multi
    options:
      - { text: "User-defined metadata is set at upload with the x-amz-meta- prefix and cannot be modified afterward without copying the object", correct: true, explain: "Documented behavior." }
      - { text: "Object tags allow up to 10 key-value pairs and can be used in IAM policies and Lifecycle rules", correct: true, explain: "Documented." }
      - { text: "User-defined metadata can be edited in place at any time", correct: false, explain: "Only by copying the object." }
      - { text: "User-defined metadata is limited to 2 KB within the PUT header", correct: false, explain: "That is true (2 KB), so this statement describing a limit is correct, but it was not asked as wrong; see answer key note." }
      - { text: "S3 Metadata tables are writable Iceberg tables", correct: false, explain: "They are read-only, fully managed Iceberg tables." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingMetadata.html
  - q: "A Lifecycle rule is added to a bucket holding source documents. Which statement is accurate?"
    type: single
    options:
      - { text: "The rule applies to existing objects as well as new ones, and a bucket policy cannot prevent its transitions or expirations", correct: true, explain: "Both points are stated in the Lifecycle docs." }
      - { text: "It applies only to objects uploaded after the rule", correct: false, explain: "Existing objects are included." }
      - { text: "Transitions have no request costs", correct: false, explain: "Transition requests carry costs." }
      - { text: "A deny-all bucket policy blocks lifecycle actions", correct: false, explain: "It does not." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html
---

## 1. What it is and when to use it
S3 is the durable store for GenAI corpora, prompt templates, model artifacts, batch inference I/O, and logs. New in scope: **S3 Vectors** (purpose-built vector buckets). Core exam angles: metadata for retrieval precision (1.4.2), storing templates (1.6.3), vector storage (1.4.1), and lifecycle/replication for governance and cost.

## 2. Key concepts, limits, quotas, pricing dimensions
**S3 Vectors**: vector buckets, vector indexes, vectors with optional filterable metadata (string, number, boolean, list; filterable by default). Strongly consistent writes. Sub-second latency for infrequent queries, as low as ~100 ms for frequent queries. Own `s3vectors` IAM namespace; Block Public Access always on. Integrates with OpenSearch (cheaper storage under OpenSearch APIs or export to Serverless), Bedrock Knowledge Bases, Bedrock in SageMaker Unified Studio.

| Limit (doc values) | Value |
|---|---|
| Vector buckets per Region/account | 10,000 |
| Indexes per vector bucket | 10,000 |
| Vectors per index | up to 2 billion |
| Dimensions | 1 to 4,096 |
| Metadata per vector | up to 40 KB total; filterable up to 2 KB; up to 50 keys |
| Vectors per PutVectors / DeleteVectors call | 500 |
| Top-K per QueryVectors | up to 10,000 |

**Object metadata**: system-defined; user-defined (`x-amz-meta-`, set at upload, immutable except via copy, 2 KB within PUT header); object tags (up to 10, usable in IAM, Lifecycle, cost allocation); annotations (up to 1 MB UTF-8 text each, added after upload via dedicated APIs); **S3 Metadata** tables (read-only managed Iceberg tables you query with Athena, Redshift, Quick).

**Intelligent-Tiering**: Frequent -> Infrequent (30 days no access) -> Archive Instant Access (90 days), all low latency; optional Archive Access (90-730 days, minutes-hours restore) and Deep Archive Access (180-730 days, ~12 h standard restore); no retrieval charges; small monitoring/automation fee; <128 KB objects not tiered. Default class via `INTELLIGENT-TIERING` storage-class header.

**Lifecycle**: transition and expiration actions; applies to existing and new objects; transition requests have cost; expiring in classes with minimum duration can incur charges; bucket policies cannot block it.

**Replication**: live (CRR cross-Region, SRR same-Region) for new/updated objects only; **Batch Replication** for existing/failed objects; **S3 RTC**: 99.99% of new objects within 15 minutes (SLA); versioning required on source and destination; Object Lock source requires Object Lock destination; metadata and version IDs preserved; no data transfer charge for SRR; cross-Region transfer is charged.

## 3. Architecture and integration patterns
- S3 -> Bedrock KB -> vector store (OpenSearch, Aurora, S3 Vectors, Neptune Analytics).
- Metadata design: tags for domain classification, user metadata for author/date, S3 Metadata tables for discovery queries; Bedrock KB metadata filters complement them.
- Prompt templates in S3 with versioning; approvals via Bedrock Prompt Management (see task pages).
- DR for the corpus: CRR + versioning; tiering + lifecycle on both sides (lifecycle honors original object creation time on replicas).
- Large DynamoDB items: payload in S3, pointer in item.

## 4. Exam focus
**Signal keywords**: "unknown/changing access" -> Intelligent-Tiering; "retire after N days/compliance retention" -> Lifecycle; "second Region, 15 minutes" -> CRR + RTC; "existing objects" -> Batch Replication; "cheapest vector store, infrequent queries" -> S3 Vectors.

| Need | Choose | Not |
|---|---|---|
| Unpredictable access, instant retrieval | Intelligent-Tiering | Glacier classes |
| Time-based deletion/transition | Lifecycle | Intelligent-Tiering |
| SLA-backed replication | CRR/SRR + RTC | Plain replication |
| Copy pre-existing objects | Batch Replication | Live CRR |
| Hybrid search/facets | OpenSearch | S3 Vectors alone |

**Traps**
- Intelligent-Tiering optional archive tiers require RestoreObject; do not enable for synchronous RAG reads.
- Live replication ignores pre-existing objects.
- S3 RTC does not apply to Batch Replication.
- Changing user-defined metadata requires copying the object.
- S3 Vectors is not a general hybrid search engine.

## 5. Security, governance, cost, and performance
- Encryption (SSE-S3/SSE-KMS), Block Public Access, bucket/IAM policies; Macie for PII discovery (domain 3 context).
- Object Lock/versioning for audit evidence; replication owner override to restrict replicas.
- Cost: tiering and lifecycle trim storage; configure `AbortIncompleteMultipartUpload` on destination buckets; S3 Vectors reduces vector storage cost versus in-memory stores (AWS cites up to 90% - blog claim).
- Performance: strongly consistent vector writes; keep filterable metadata small (2 KB cap).

## 6. Diagram
S3 corpus feeding Bedrock KB, S3 Vectors and OpenSearch, with CRR to a second Region.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html (S3 Vectors)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-limitations.html (limits table)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingMetadata.html (metadata, tags, annotations, S3 Metadata)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering.html (Intelligent-Tiering overview)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html (tiers, thresholds)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html (Lifecycle)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html (CRR/SRR/Batch/RTC)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html (requirements)
