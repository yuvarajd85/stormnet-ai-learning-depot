---
id: svc-amazon-athena
kind: service
domain: services
title: "Amazon Athena for developers"
tasks: ["1.3"]
skills: []
services: ["Amazon Athena"]
sources:
  - https://docs.aws.amazon.com/athena/latest/ug/what-is.html
  - https://docs.aws.amazon.com/athena/latest/ug/partitions.html
  - https://docs.aws.amazon.com/athena/latest/ug/performance-tuning.html
  - https://docs.aws.amazon.com/athena/latest/ug/ctas.html
  - https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html
  - https://docs.aws.amazon.com/athena/latest/ug/service-limits.html
diagram:
  nodes:
    - { id: src, label: "S3 data (CSV/JSON/Parquet)", x: 0, y: 0, what: "Files laid out by prefix, ideally partitioned", why: "Athena reads data in place", tip: "Columnar + partitioned = less scanned = cheaper" }
    - { id: cat, label: "Glue Data Catalog", x: 220, y: 0, what: "Table and partition metadata", why: "Schema on read", tip: "MSCK REPAIR TABLE loads Hive-style partitions" }
    - { id: athena, label: "Athena", x: 440, y: 0, what: "Serverless Presto/Trino SQL engine", why: "Pay per data scanned", tip: "No servers to provision" }
    - { id: out, label: "S3 results", x: 660, y: 0, what: "Query result files", why: "Reusable output and CTAS tables", tip: "CTAS writes Parquet to cut later cost" }
    - { id: fed, label: "Federated sources", x: 440, y: 120, what: "Lambda connectors to RDS, DynamoDB and others", why: "Query data outside S3", tip: "Connector runs as a Lambda function" }
  edges:
    - { from: src, to: cat, label: "schema" }
    - { from: cat, to: athena, label: "metadata" }
    - { from: athena, to: out, label: "results" }
    - { from: fed, to: athena, label: "connector" }
quiz:
  - q: "Daily CloudTrail-style JSON logs in S3 are queried by date range with Athena and costs are high. What combination most reduces cost and time?"
    type: single
    options:
      - { text: "Convert to compressed Parquet and partition by date so queries filter on the partition key", correct: true, explain: "Athena is billed on data scanned; columnar formats and partitions reduce scanned data." }
      - { text: "Move the data to EBS", correct: false, explain: "Athena queries S3." }
      - { text: "Increase the Athena instance size", correct: false, explain: "Athena is serverless; no instances." }
      - { text: "Switch to DynamoDB Scan", correct: false, explain: "Scan is expensive and not SQL analytics." }
    source: https://docs.aws.amazon.com/athena/latest/ug/performance-tuning.html
  - q: "New Hive-style partitions (year=2026/month=05/) are written to S3 daily but Athena queries do not return the new data. What loads them?"
    type: single
    options:
      - { text: "Run MSCK REPAIR TABLE, or use partition projection / ALTER TABLE ADD PARTITION", correct: true, explain: "MSCK REPAIR TABLE loads Hive-style partitions; partition projection avoids catalog lookups." }
      - { text: "Restart the Athena cluster", correct: false, explain: "No cluster." }
      - { text: "Recreate the S3 bucket", correct: false, explain: "Unneeded." }
      - { text: "Enable S3 Versioning", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/athena/latest/ug/partitions.html
  - q: "A developer needs to query a table in an RDS database and files in S3 with one SQL statement. Which feature?"
    type: single
    options:
      - { text: "Athena Federated Query using a data source connector", correct: true, explain: "Federated Query queries data in place across sources other than S3." }
      - { text: "S3 Select", correct: false, explain: "Single object only, no joins to RDS." }
      - { text: "DynamoDB Streams", correct: false, explain: "Change log, not a query engine." }
      - { text: "ElastiCache", correct: false, explain: "Cache." }
    source: https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html
  - q: "How can an Athena query result be saved as a new, optimized table (for example Parquet) for repeated use?"
    type: single
    options:
      - { text: "CREATE TABLE AS SELECT (CTAS)", correct: true, explain: "CTAS creates a new table from query results and can write in formats like Parquet." }
      - { text: "INSERT OVERWRITE DIRECTORY", correct: false, explain: "Not Athena's mechanism for this goal." }
      - { text: "A Lambda cron", correct: false, explain: "Unnecessary." }
      - { text: "S3 Lifecycle", correct: false, explain: "Does not transform data." }
    source: https://docs.aws.amazon.com/athena/latest/ug/ctas.html
  - q: "Which TWO actions reduce the amount of data Athena scans? Choose TWO."
    type: multi
    options:
      - { text: "Store data in a columnar format such as Parquet", correct: true, explain: "Columnar storage reads only needed columns." }
      - { text: "Partition data and filter on partition keys", correct: true, explain: "Partition pruning skips S3 prefixes." }
      - { text: "Use SELECT * for every query", correct: false, explain: "Reads all columns." }
      - { text: "Store many tiny files", correct: false, explain: "Increases overhead; larger files perform better." }
      - { text: "Add more S3 versions", correct: false, explain: "Irrelevant." }
    source: https://docs.aws.amazon.com/athena/latest/ug/performance-tuning.html
---

## 1. What it is and when to use it
Athena is a serverless interactive query service that runs standard SQL directly on data in S3 (also Apache Spark notebooks). No loading or infrastructure; you pay for data scanned by queries. Use it for ad hoc analysis of logs, exports (for example DynamoDB export to S3) and data lakes. It is not a transactional database or a low-latency store.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Schema on read**: tables defined in the AWS Glue Data Catalog point to S3 locations; formats CSV, JSON, ORC, Parquet, Avro and more.
- **Billing**: per data scanned (plus other items); reduce cost with compression, columnar formats, partitions, bucketing, selecting only needed columns, larger files.
- **Partitions**: Hive-style (`key=value` prefixes) loaded with `MSCK REPAIR TABLE` or `ALTER TABLE ADD PARTITION`; **partition projection** computes partition values from config (good for many partitions, time-based layouts).
- **CTAS**: create a table from query results, set format, partitioning and location; also used to convert to Parquet.
- **Federated Query**: Lambda-based data source connectors for RDS, DynamoDB, Redshift and others.
- **Quotas**: active DDL/DML query counts and query timeouts exist and vary by Region (see service-limits page); handle throttling with retries.
- Workgroups isolate users, enforce per-query scan limits and results locations; query result reuse.

## 3. Architecture and integration patterns
- S3 -> Glue crawler/catalog -> Athena -> QuickSight or application via SDK (`StartQueryExecution` -> `GetQueryExecution` -> `GetQueryResults`).
- DynamoDB export to S3 -> Athena for analytics without using table capacity.
- CloudTrail/ALB/VPC flow logs in S3 queried by Athena.
- Lambda function runs a query asynchronously and polls or uses EventBridge for completion.

## 4. Exam focus
**Signal keywords -> answer**
- "SQL on S3, serverless, ad hoc" -> Athena
- "reduce Athena cost" -> Parquet/ORC, compression, partitioning, fewer columns
- "query RDS and S3 together" -> Federated Query
- "new partitions not showing" -> MSCK REPAIR TABLE / partition projection
- "analytics on DynamoDB without impacting it" -> export to S3 + Athena

| X vs Y | X | Y |
|---|---|---|
| Athena vs OpenSearch | SQL analytics over S3 | Full-text search, near-real-time indexing |
| Athena vs RDS | Analytic scans on files | OLTP, low-latency transactions |
| Athena vs S3 Select | Many objects, joins | Filter inside one object |

**Traps**: Athena does not need clusters; it does not modify source data except via CTAS/INSERT into new locations; many small files hurt; query results go to an S3 location you must configure.

## 5. Security, governance, cost, and performance
- IAM permissions for Athena, Glue and S3 (and KMS); Lake Formation optional; workgroup-level encryption of results.
- Cost: per-scan billing, workgroup data usage limits.
- Performance: columnar, partitions, fewer larger files, avoid S3 throttling on hot prefixes.

## 6. Diagram
S3 data and Glue catalog feed Athena which writes results to S3; federated connectors add other sources.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/athena/latest/ug/what-is.html (overview)
- https://docs.aws.amazon.com/athena/latest/ug/partitions.html (partitions, MSCK)
- https://docs.aws.amazon.com/athena/latest/ug/performance-tuning.html (tuning)
- https://docs.aws.amazon.com/athena/latest/ug/ctas.html (CTAS)
- https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html (federated)
- https://docs.aws.amazon.com/athena/latest/ug/service-limits.html (quotas)
