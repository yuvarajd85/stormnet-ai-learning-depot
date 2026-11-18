---
id: svc-amazon-elasticache
kind: service
domain: services
title: "Amazon ElastiCache for developers"
tasks: ["1.3"]
skills: []
services: ["Amazon ElastiCache"]
sources:
  - https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html
  - https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html
  - https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SelectEngine.html
  - https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html
  - https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/auth-iam.html
diagram:
  nodes:
    - { id: app, label: "App / Lambda", x: 0, y: 0, what: "Checks cache first, then the database", why: "Implements cache-aside", tip: "Lambda in a VPC to reach the cache" }
    - { id: cache, label: "ElastiCache", x: 220, y: 0, what: "Valkey, Redis OSS or Memcached", why: "Sub-millisecond reads, sessions, counters", tip: "Cache lives in your VPC; no public endpoint" }
    - { id: db, label: "RDS / DynamoDB", x: 440, y: 0, what: "System of record", why: "Source for misses", tip: "Write back to cache with TTL" }
    - { id: repl, label: "Replicas / shards", x: 220, y: 120, what: "Read replicas and cluster shards", why: "Scale reads, high availability", tip: "Memcached has no replication" }
  edges:
    - { from: app, to: cache, label: "GET key" }
    - { from: cache, to: db, label: "miss -> read" }
    - { from: db, to: cache, label: "populate + TTL" }
    - { from: cache, to: repl, label: "replication" }
quiz:
  - q: "A web tier stores user sessions in ElastiCache. Sessions must survive a node failure and the team needs sorted sets for a leaderboard. Which engine and setup?"
    type: single
    options:
      - { text: "Valkey or Redis OSS with replication and automatic failover", correct: true, explain: "Redis OSS/Valkey support replication, automatic failover, sorted sets and persistence." }
      - { text: "Memcached with multiple nodes", correct: false, explain: "Memcached has no replication or failover and no sorted sets." }
      - { text: "DAX", correct: false, explain: "DAX only fronts DynamoDB." }
      - { text: "A single-node Memcached cluster", correct: false, explain: "No durability, no sorted sets." }
    source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SelectEngine.html
  - q: "An application caches only data that is actually requested, tolerates a cache miss penalty, and recovers automatically after a cache node is replaced. Which strategy?"
    type: single
    options:
      - { text: "Lazy loading", correct: true, explain: "Data is loaded into the cache on a miss; a replaced empty node simply fills up again via misses." }
      - { text: "Write-through", correct: false, explain: "Caches all written data and a new node misses data until it is written again." }
      - { text: "Write-behind to S3", correct: false, explain: "Not an ElastiCache strategy defined in the guide." }
      - { text: "Scan-based warming", correct: false, explain: "Not a strategy." }
    source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html
  - q: "Users report seeing outdated product prices from the cache after DB updates. Writes must keep the cache current and reads must rarely miss. What is the best change?"
    type: single
    options:
      - { text: "Add write-through on product updates, plus a TTL as a safety net", correct: true, explain: "Write-through updates the cache on every DB write so data is never stale; TTL evicts unused or missed entries." }
      - { text: "Remove the TTL", correct: false, explain: "Makes staleness worse for lazy loaded entries." }
      - { text: "Move to Memcached", correct: false, explain: "Engine choice does not address staleness." }
      - { text: "Increase node size", correct: false, explain: "Capacity does not fix consistency." }
    source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html
  - q: "A Lambda function in a VPC cannot connect to an ElastiCache cluster. What is the most likely cause?"
    type: single
    options:
      - { text: "The security group on the cache does not allow inbound traffic from the function's security group on the cache port", correct: true, explain: "ElastiCache is accessed inside a VPC and controlled through security groups." }
      - { text: "ElastiCache requires a public IP", correct: false, explain: "Caches are VPC-only resources." }
      - { text: "Lambda cannot use Valkey", correct: false, explain: "Any client library works." }
      - { text: "The cache needs an IAM role attached to the node", correct: false, explain: "Connectivity is network based; IAM auth is optional." }
    source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html
  - q: "Which TWO are valid ways to authenticate clients to an ElastiCache (Valkey/Redis OSS) cache? Choose TWO."
    type: multi
    options:
      - { text: "IAM authentication with a signed token", correct: true, explain: "ElastiCache supports IAM authentication for supported engines." }
      - { text: "Role-based access control (users and ACLs) with passwords", correct: true, explain: "RBAC with user groups is the other documented mechanism." }
      - { text: "S3 bucket policy", correct: false, explain: "Unrelated to cache auth." }
      - { text: "Cognito user pools directly on the cache", correct: false, explain: "Not supported." }
      - { text: "Resource-based policy on the cache cluster ARN", correct: false, explain: "Not how access works." }
    source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/auth-iam.html
---

## 1. What it is and when to use it
ElastiCache is a managed in-memory data store service (Valkey, Redis OSS, Memcached) available as serverless caches or node-based clusters. Use it to cut database load and latency (sub-millisecond reads), store sessions, leaderboards, rate-limit counters and transient data. It caches any source; DAX is the DynamoDB-specific alternative.

## 2. Key concepts, limits, quotas, pricing dimensions
| Feature | Valkey / Redis OSS | Memcached |
|---|---|---|
| Replication / HA | Yes, automatic failover (Multi-AZ) | No |
| Data structures | Strings, hashes, lists, sets, sorted sets, geospatial | Simple key-value (strings, objects) |
| Persistence / backup | Yes | Serverless only for backup per guide |
| Pub/Sub | Yes | No |
| Multi-threaded | No (single-threaded command execution) | Yes |
| Scale | Shards (cluster mode) + replicas | Add/remove nodes, client-side hashing |

- **Deployment**: serverless cache (no capacity planning) or node-based cluster (choose node type, shards, replicas).
- **Strategies** (see task 1.3): lazy loading (cache-aside) = miss penalty, possible staleness, resilient; write-through = never stale but wasted memory and write penalty; add a TTL to both.
- **Read replicas**: read from replicas to scale reads.
- **Auth**: IAM authentication, RBAC users/ACLs, AUTH token; **TLS in transit**; encryption at rest with KMS.
- Pricing: serverless (GB-hours of data stored + ElastiCache Processing Units), node-hours, backup storage, data transfer `[unverified exact serverless units]`.

## 3. Architecture and integration patterns
- Cache-aside in front of RDS/Aurora/DynamoDB; Lambda must be in the same VPC (or reachable via peering) as the cache; initialize the client outside the handler.
- Session store for stateless web tiers behind ALB.
- Leaderboards with sorted sets; rate limiting with atomic counters and TTL; Pub/Sub for lightweight messaging.
- Cache invalidation: delete or update key on DB write, or short TTL.

## 4. Exam focus
**Signal keywords -> answer**
- "sub-millisecond", "offload read-heavy database" -> ElastiCache
- "session store" -> ElastiCache (Redis OSS/Valkey) or DynamoDB with TTL
- "sorted set / leaderboard / pub-sub / persistence / failover" -> Valkey or Redis OSS
- "simple, multi-threaded, no persistence needed" -> Memcached
- "only cache what is requested" -> lazy loading; "always fresh" -> write-through
- "DynamoDB microsecond reads" -> DAX, not ElastiCache

| X vs Y | X | Y |
|---|---|---|
| Lazy loading vs write-through | Miss penalty, possible stale | No miss for written data, extra writes, cache bloat |
| ElastiCache vs DAX | Any source, app handles logic | DynamoDB only, API compatible |
| Valkey/Redis vs Memcached | Rich, HA | Simple, multi-threaded |
| ElastiCache vs CloudFront | Data/object cache in VPC | HTTP edge cache |

**Traps**: ElastiCache has no public endpoint; Memcached cannot replicate; caching without TTL means unbounded staleness; a cache is never the system of record.

## 5. Security, governance, cost, and performance
- VPC subnet groups, security groups, TLS, encryption at rest, IAM auth or ACLs.
- Cost: right-size nodes, serverless for spiky; TTL to reduce memory.
- Performance: reuse connections, pipeline commands, replicas for reads, avoid hot keys.

## 6. Diagram
App checks ElastiCache, falls back to the database on a miss and repopulates with a TTL.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html (overview, engines)
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html (caching strategies)
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SelectEngine.html (engine comparison)
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html (replication)
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/auth-iam.html (IAM auth)
