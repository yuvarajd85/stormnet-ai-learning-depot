---
id: svc-amazon-rds-aurora
kind: service
domain: services
title: "Amazon RDS and Amazon Aurora for developers"
tasks: ["1.3", "2.1"]
skills: []
services: ["Amazon RDS", "Amazon Aurora"]
sources:
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/data-api.html
  - https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html
diagram:
  nodes:
    - { id: fn, label: "Lambda / app", x: 0, y: 0, what: "Many short-lived connections", why: "Can exhaust DB connections on bursts", tip: "Do not open a new connection per invoke" }
    - { id: proxy, label: "RDS Proxy", x: 220, y: 0, what: "Managed connection pool and multiplexer", why: "Protects DB, faster failover", tip: "Auth via IAM or Secrets Manager" }
    - { id: writer, label: "Writer / primary", x: 440, y: 0, what: "Handles reads and writes", why: "Single write endpoint", tip: "Aurora cluster endpoint always points at the writer" }
    - { id: reader, label: "Read replicas", x: 440, y: 120, what: "Read-only copies", why: "Scale reads", tip: "Aurora reader endpoint load-balances replicas" }
    - { id: iam, label: "IAM DB auth token", x: 0, y: 120, what: "15-minute signed auth token instead of password", why: "No stored DB credentials", tip: "Requires SSL/TLS" }
  edges:
    - { from: fn, to: proxy, label: "pooled connection" }
    - { from: proxy, to: writer, label: "writes" }
    - { from: proxy, to: reader, label: "reads" }
    - { from: iam, to: proxy, label: "token auth" }
quiz:
  - q: "A Lambda function connecting to RDS MySQL causes 'too many connections' errors during traffic spikes. What is the best fix with minimal code change?"
    type: single
    options:
      - { text: "Place RDS Proxy between the function and the database and connect to the proxy endpoint", correct: true, explain: "RDS Proxy pools and shares connections so surges do not oversubscribe the database." }
      - { text: "Raise Lambda reserved concurrency", correct: false, explain: "Increases connections, making it worse." }
      - { text: "Use a larger Lambda memory size", correct: false, explain: "Does not change connection count." }
      - { text: "Add an ElastiCache node", correct: false, explain: "Reduces reads but does not pool writes/connections." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html
  - q: "An EC2 application must connect to an RDS PostgreSQL database without storing a database password. Which approach?"
    type: single
    options:
      - { text: "IAM database authentication: generate a short-lived auth token via the SDK and connect over SSL", correct: true, explain: "Tokens are signed with SigV4 and valid for 15 minutes; no password stored." }
      - { text: "Store the password in an environment variable", correct: false, explain: "Still stores a long-lived credential." }
      - { text: "Hardcode a read-only user", correct: false, explain: "Credential in code." }
      - { text: "Use a presigned S3 URL", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html
  - q: "Reporting queries slow the production RDS MySQL instance. What should the developer do?"
    type: single
    options:
      - { text: "Create a read replica and point reports at its endpoint", correct: true, explain: "Read replicas receive asynchronous updates and serve read-only traffic." }
      - { text: "Enable Multi-AZ and send reports to the standby", correct: false, explain: "In a Multi-AZ DB instance deployment the standby does not serve read traffic." }
      - { text: "Switch to a Memcached cluster", correct: false, explain: "Does not run SQL reports." }
      - { text: "Increase backup retention", correct: false, explain: "Irrelevant." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html
  - q: "An Aurora application wants all writes to go to the writer and reads load-balanced across replicas, with failover transparent to the code. What should it use?"
    type: single
    options:
      - { text: "The cluster endpoint for writes and the reader endpoint for reads", correct: true, explain: "The cluster endpoint follows the current writer; the reader endpoint load-balances read replicas." }
      - { text: "Instance endpoints of each node", correct: false, explain: "Break on failover." }
      - { text: "The writer instance IP address", correct: false, explain: "Changes on failover." }
      - { text: "Only the reader endpoint", correct: false, explain: "Read-only." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html
  - q: "A dev/test workload has long idle periods and sudden bursts and the team does not want to pick an instance size. Which database option fits?"
    type: single
    options:
      - { text: "Aurora Serverless v2, scaling in ACUs within a min and max", correct: true, explain: "Capacity scales in fine increments (half ACUs) as load changes." }
      - { text: "RDS with a fixed large instance", correct: false, explain: "Pays for peak always." }
      - { text: "DynamoDB provisioned mode", correct: false, explain: "Not relational." }
      - { text: "Aurora Global Database", correct: false, explain: "For multi-Region, not capacity elasticity." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html
  - q: "Which TWO statements about RDS Multi-AZ are correct? Choose TWO."
    type: multi
    options:
      - { text: "A Multi-AZ DB instance deployment has one standby that provides failover support", correct: true, explain: "The standby is for failover." }
      - { text: "In a Multi-AZ DB instance deployment the standby does not serve read traffic", correct: true, explain: "Documented; read scaling needs read replicas (or Multi-AZ DB cluster)." }
      - { text: "Multi-AZ is the way to scale read traffic in a DB instance deployment", correct: false, explain: "It is for availability." }
      - { text: "Multi-AZ replication to the standby is asynchronous", correct: false, explain: "Standby replication is synchronous." }
      - { text: "Multi-AZ reduces cross-Region latency", correct: false, explain: "It stays within a Region." }
    source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html
---

## 1. What it is and when to use it
**Amazon RDS** is managed relational database hosting for engines IBM Db2, MariaDB, SQL Server, MySQL, Oracle and PostgreSQL (backups, patching, failure detection). **Amazon Aurora** is the MySQL- and PostgreSQL-compatible engine with a distributed, auto-growing cluster volume (up to 256 TiB). Use them when you need SQL, joins, transactions and relational integrity.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Multi-AZ** (RDS): DB instance deployment = 1 standby, synchronous, failover only (no reads); DB cluster deployment = two readable standbys. Aurora storage is replicated across AZs by default (six copies over three AZs `[unverified in fetched page]`).
- **Read replicas**: asynchronous replication, read-only, different endpoint, can be in another Region; Aurora supports up to 15 replicas `[unverified]`; replicas are promotable.
- **Aurora endpoints**: cluster (writer), reader (load balanced), instance, custom.
- **Aurora Serverless v2**: capacity in ACUs, scales in half-ACU steps, set min and max; supports scale to 0 ACU with auto pause/resume.
- **Aurora Global Database**: one primary Region, up to 10 secondary Regions.
- **RDS Proxy**: pooling and multiplexing, reduces failover time, supports IAM auth or Secrets Manager credentials, no code changes beyond endpoint; connection pinning reduces multiplexing; must be in the VPC.
- **IAM database authentication**: SigV4 token valid 15 minutes, SSL/TLS required, MySQL/PostgreSQL (Aurora too); the IAM policy needs `rds-db:connect`.
- **Data API** (Aurora): HTTPS endpoint, no persistent connection or driver, ideal for Lambda; uses Secrets Manager.
- Backups: automated (retention period, point-in-time restore), manual snapshots.
- Pricing: instance hours (or ACU hours), storage, IOPS (Aurora I/O), backups beyond DB size, data transfer, RDS Proxy per vCPU.

## 3. Architecture and integration patterns
- Lambda -> RDS Proxy -> Aurora/RDS (Lambda in VPC, proxy endpoint, IAM auth).
- Lambda -> Data API -> Aurora (no VPC needed).
- ElastiCache cache-aside in front for hot reads.
- Read replicas / reader endpoint for reporting; Athena Federated Query or exports for analytics.
- Secrets Manager rotation for credentials; parameter groups for DB settings.

## 4. Exam focus
**Signal keywords -> answer**
- "too many connections from Lambda" -> RDS Proxy
- "no password in code, short-lived credentials" -> IAM database authentication (15-minute token)
- "offload read traffic" -> read replicas / Aurora reader endpoint
- "high availability, automatic failover" -> Multi-AZ
- "unpredictable relational workload" -> Aurora Serverless v2
- "HTTP/SQL without a connection from Lambda" -> RDS Data API
- "cross-Region low-latency reads, DR" -> Aurora Global Database
- "joins, ad hoc SQL, ACID" -> RDS/Aurora (not DynamoDB)

| X vs Y | X | Y |
|---|---|---|
| Multi-AZ vs read replica | HA, sync, no reads (instance deployment) | Scale reads, async |
| RDS vs Aurora | Many engines, instance storage | Cloud-native storage, up to 256 TiB, faster failover |
| RDS Proxy vs Data API | Pooled connections, any driver | HTTP calls, Aurora only |
| IAM auth vs Secrets Manager | Token, no secret | Stored credential with rotation |

**Traps**: standby is not a read replica; IAM auth tokens expire in 15 minutes, reconnect needed; endpoints that are not cluster/reader break on failover; RDS Proxy is not a cache; read replicas are eventually consistent (replica lag).

## 5. Security, governance, cost, and performance
- Private subnets, security groups, KMS encryption at rest (choose at creation), SSL/TLS in transit.
- Cost: Serverless v2 for spiky, Proxy to avoid oversized instances, snapshots lifecycle.
- Performance: connection pooling, read/write splitting, indexes, replicas, cache.

## 6. Diagram
Lambda connects through RDS Proxy (IAM token auth) to the writer and read replicas.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html (engines)
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html (RDS Proxy)
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html (IAM auth, 15 min)
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html (read replicas)
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html (Multi-AZ)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html (Aurora, 256 TiB)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html (endpoints)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html (Serverless v2)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/data-api.html (Data API)
- https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html (global database)
