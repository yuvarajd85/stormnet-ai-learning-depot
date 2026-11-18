---
id: svc-amazon-opensearch-service
kind: service
domain: services
title: "Amazon OpenSearch Service for developers"
tasks: ["1.3"]
skills: []
services: ["Amazon OpenSearch Service"]
sources:
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/sizing-domains.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-overview.html
  - https://docs.aws.amazon.com/opensearch-service/latest/developerguide/limits.html
diagram:
  nodes:
    - { id: ddb, label: "DynamoDB / RDS", x: 0, y: 0, what: "System of record", why: "Poor at full-text search", tip: "Search is a secondary index, not the source of truth" }
    - { id: sync, label: "Stream -> Lambda", x: 220, y: 0, what: "Pushes changes to the index", why: "Near real-time sync", tip: "Index on write; handle retries idempotently" }
    - { id: os, label: "OpenSearch domain", x: 440, y: 0, what: "Index of JSON documents split into shards", why: "Full-text, relevance, aggregations", tip: "Shard count fixed at index creation" }
    - { id: dash, label: "OpenSearch Dashboards", x: 660, y: 0, what: "Visualization UI", why: "Log analytics and exploration", tip: "Auth via Cognito, SAML or basic" }
    - { id: app, label: "Search API clients", x: 440, y: 120, what: "App queries over REST", why: "Search box, autocomplete", tip: "Sign requests with SigV4 for IAM access" }
  edges:
    - { from: ddb, to: sync, label: "stream" }
    - { from: sync, to: os, label: "index docs" }
    - { from: os, to: dash, label: "visualize" }
    - { from: app, to: os, label: "search" }
quiz:
  - q: "An e-commerce app needs full-text product search with typo tolerance and relevance ranking over data stored in DynamoDB. Which design fits?"
    type: single
    options:
      - { text: "Stream DynamoDB changes with Lambda into an OpenSearch Service domain and query OpenSearch", correct: true, explain: "OpenSearch provides full-text search and relevance ranking; DynamoDB keeps the source of truth." }
      - { text: "Use DynamoDB Scan with FilterExpression contains()", correct: false, explain: "Scan reads the whole table; not full-text relevance." }
      - { text: "Use Athena over a DynamoDB table directly", correct: false, explain: "Athena is batch SQL, not interactive search." }
      - { text: "Use ElastiCache sorted sets", correct: false, explain: "No full-text search." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html
  - q: "A team ingests application logs and wants dashboards and ad hoc search with no cluster sizing. Which option reduces operational work?"
    type: single
    options:
      - { text: "Amazon OpenSearch Serverless collections", correct: true, explain: "On-demand, serverless option that removes provisioning and scaling of clusters." }
      - { text: "Self-managed Elasticsearch on EC2", correct: false, explain: "More operations." }
      - { text: "RDS with LIKE queries", correct: false, explain: "Not scalable for log analytics." }
      - { text: "S3 with presigned URLs", correct: false, explain: "No search." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-overview.html
  - q: "A domain's index was created with 5 primary shards but the data now outgrows them. What is true about changing this?"
    type: single
    options:
      - { text: "Primary shard count is set at index creation, so create a new index with more shards and reindex", correct: true, explain: "Choosing the number of shards is a sizing decision made up front; changing it requires reindexing." }
      - { text: "Shards autoscale without limits", correct: false, explain: "They do not." }
      - { text: "Add a GSI", correct: false, explain: "DynamoDB concept." }
      - { text: "Enable TTL", correct: false, explain: "DynamoDB concept." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/sizing-domains.html
  - q: "Which TWO are appropriate uses of Amazon OpenSearch Service? Choose TWO."
    type: multi
    options:
      - { text: "Log and event analytics with dashboards", correct: true, explain: "A primary use case with OpenSearch Dashboards." }
      - { text: "Full-text search over documents", correct: true, explain: "Core capability." }
      - { text: "OLTP system of record with multi-row ACID transactions", correct: false, explain: "Use RDS/Aurora." }
      - { text: "Block storage for an EC2 boot volume", correct: false, explain: "Use EBS." }
      - { text: "Shared POSIX file system", correct: false, explain: "Use EFS." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html
  - q: "A Lambda function must call an OpenSearch domain secured with IAM. How are requests authorized?"
    type: single
    options:
      - { text: "Sign requests with SigV4 using the function's execution role permitted by the domain access policy", correct: true, explain: "IAM access control applies to the domain endpoint and signed REST calls." }
      - { text: "Send an S3 presigned URL", correct: false, explain: "Not applicable." }
      - { text: "Use a DynamoDB stream ARN", correct: false, explain: "Not an auth mechanism." }
      - { text: "No auth is possible", correct: false, explain: "IAM, fine-grained access control and others are supported." }
    source: https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html
---

## 1. What it is and when to use it
Amazon OpenSearch Service is a managed search and analytics engine (OpenSearch and legacy Elasticsearch OSS up to 7.10) that you deploy as a domain (provisioned instances) or as OpenSearch Serverless collections. Use it for full-text search, relevance, autocomplete, log/event analytics and vector search; keep a primary database as the source of truth.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Domain** = cluster with data nodes, optional dedicated manager nodes, storage; nodes across two or three AZs; supports up to 1002 data nodes and up to 25 PB attached storage (per what-is page).
- **Index** split into primary shards + replicas; shard count chosen at creation; sizing is based on storage and workload.
- **UltraWarm and cold storage** for cheaper read-only data.
- **Serverless**: on-demand collections (search, time series), capacity in OCUs `[unverified OCU detail]`; no provisioning.
- **Security**: IAM access, VPC, encryption at rest and node-to-node, fine-grained access control (index, document, field level), Cognito/SAML/basic auth for Dashboards, audit logs.
- Pricing: instance hours, storage (EBS), data transfer; serverless OCU hours and storage.

## 3. Architecture and integration patterns
- DynamoDB Streams -> Lambda -> OpenSearch for search on DynamoDB data.
- Firehose / CloudWatch Logs subscription -> OpenSearch for log analytics.
- S3 -> Lambda -> index documents.
- App REST calls signed with SigV4.

## 4. Exam focus
**Signal keywords -> answer**
- "full-text search, relevance, fuzzy, autocomplete" -> OpenSearch
- "log analytics dashboard, Kibana-like" -> OpenSearch Service with Dashboards
- "search on DynamoDB data" -> DynamoDB Streams + Lambda -> OpenSearch
- "no cluster management" -> OpenSearch Serverless

| X vs Y | X | Y |
|---|---|---|
| OpenSearch vs DynamoDB | Search, aggregations | Key lookups |
| OpenSearch vs Athena | Low-latency interactive search | Serverless SQL scans on S3 |
| Domain vs Serverless | Control over nodes | No capacity management |

**Traps**: OpenSearch is not a system of record; changing shard count needs a reindex; do not use DynamoDB Scan for text search.

## 5. Security, governance, cost, and performance
- Place domains in a VPC, restrict with access policies, enable fine-grained access control and encryption.
- Cost: right-size nodes, tier old data to UltraWarm/cold, use serverless for spiky.
- Performance: balanced shard sizes, bulk indexing, replicas for read throughput.

## 6. Diagram
DynamoDB changes are indexed into OpenSearch by Lambda; apps and Dashboards query it.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html (overview, features)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/sizing-domains.html (shards)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-overview.html (serverless)
- https://docs.aws.amazon.com/opensearch-service/latest/developerguide/limits.html (limits)
