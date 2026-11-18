---
id: svc-amazon-data-firehose
kind: service
domain: services
title: "Amazon Data Firehose for developers"
tasks: ["1.1"]
skills: []
services: ["Amazon Data Firehose"]
sources:
  - https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
  - https://docs.aws.amazon.com/firehose/latest/dev/basic-deliver.html
  - https://docs.aws.amazon.com/firehose/latest/dev/data-transformation.html
  - https://docs.aws.amazon.com/firehose/latest/dev/record-format-conversion.html
  - https://docs.aws.amazon.com/firehose/latest/dev/dynamic-partitioning.html
  - https://docs.aws.amazon.com/firehose/latest/dev/limits.html
diagram:
  nodes:
    - { id: src, label: "Sources", x: 0, y: 100, what: "Direct PUT (SDK/agent), Kinesis Data Streams, MSK, AWS services", why: "Feed records in", tip: "Data Streams source reads for you" }
    - { id: buf, label: "Buffer", x: 220, y: 100, what: "Size (MB) and interval (seconds), whichever first", why: "Batches before delivery", tip: "Near real time, not real time" }
    - { id: xf, label: "Lambda transform", x: 440, y: 0, what: "Optional per-batch transformation (sync, 6 MB limit)", why: "Enrich, filter, convert", tip: "Return recordId, result, data" }
    - { id: conv, label: "Format conversion", x: 440, y: 130, what: "JSON to Parquet/ORC using Glue schema", why: "Cheaper Athena queries", tip: "Needs Glue Data Catalog table" }
    - { id: dest, label: "Destination", x: 660, y: 100, what: "S3, Redshift, OpenSearch, Splunk, Iceberg, HTTP endpoint, Snowflake", why: "Managed delivery", tip: "Redshift goes via S3 + COPY" }
    - { id: err, label: "S3 error bucket", x: 660, y: 260, what: "Failed/unprocessed records", why: "Do not lose data", tip: "At-least-once, duplicates possible" }
  edges:
    - { from: src, to: buf, label: "records" }
    - { from: buf, to: xf, label: "batch" }
    - { from: xf, to: conv, label: "optional" }
    - { from: conv, to: dest, label: "deliver" }
    - { from: dest, to: err, label: "failure" }
quiz:
  - q: "Application logs must be delivered to S3 as partitioned Parquet files with no servers to manage and minimal code. Which service?"
    type: single
    options:
      - { text: "Amazon Data Firehose with record format conversion and optional dynamic partitioning", correct: true, explain: "Firehose converts JSON to Parquet/ORC (needs a Glue schema) and can partition by keys into S3 prefixes." }
      - { text: "Kinesis Data Streams with a custom KCL application", correct: false, explain: "Works but requires managing consumers and code." }
      - { text: "SQS with a Lambda consumer writing files", correct: false, explain: "Custom code and no native Parquet conversion." }
      - { text: "SNS to S3", correct: false, explain: "SNS has no S3 subscription type." }
    source: https://docs.aws.amazon.com/firehose/latest/dev/record-format-conversion.html
  - q: "A Firehose stream uses a Lambda transformation. What constraint must the developer watch?"
    type: single
    options:
      - { text: "Lambda is invoked synchronously with a 6 MB request/response limit, so buffer size must stay within it", correct: true, explain: "The transformation docs state the sync invocation 6 MB payload limit; Lambda buffer hint is 0.2 to 3 MB." }
      - { text: "Transformation runs asynchronously with no limit", correct: false, explain: "It is synchronous." }
      - { text: "Only Python is supported", correct: false, explain: "Any Lambda runtime." }
      - { text: "Transformation is mandatory", correct: false, explain: "It is optional." }
    source: https://docs.aws.amazon.com/firehose/latest/dev/data-transformation.html
  - q: "Which statement about Firehose delivery semantics is correct?"
    type: single
    options:
      - { text: "At-least-once; duplicates are possible after retries for most destinations", correct: true, explain: "Docs: at-least-once, with exceptions such as S3, Iceberg and Snowflake destinations." }
      - { text: "Exactly-once for all destinations", correct: false, explain: "Not guaranteed." }
      - { text: "Real-time sub-second delivery always", correct: false, explain: "Delivery is buffered per size/interval (Snowflake aside)." }
      - { text: "At-most-once", correct: false, explain: "Not the semantics." }
    source: https://docs.aws.amazon.com/firehose/latest/dev/basic-deliver.html
  - q: "Two analytics teams need to read the same stream records independently and replay them. Is Firehose the right tool?"
    type: single
    options:
      - { text: "No; use Kinesis Data Streams (Firehose only delivers to destinations and has no consumer/replay API)", correct: true, explain: "Firehose is a delivery service; Data Streams provides consumers, retention and replay." }
      - { text: "Yes, Firehose retains data 365 days", correct: false, explain: "Firehose does not retain for replay." }
      - { text: "Yes, via GetRecords", correct: false, explain: "Not an API of Firehose." }
      - { text: "Yes, with enhanced fan-out", correct: false, explain: "A Kinesis Data Streams feature." }
    source: https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
  - q: "Choose TWO valid Firehose destinations."
    type: multi
    options:
      - { text: "Amazon S3", correct: true, explain: "Primary destination." }
      - { text: "Amazon OpenSearch Service", correct: true, explain: "Listed destination." }
      - { text: "Amazon SQS", correct: false, explain: "Not a Firehose destination." }
      - { text: "AWS Lambda as a final target", correct: false, explain: "Lambda is only used for transformation." }
      - { text: "Amazon DynamoDB", correct: false, explain: "Not a listed destination." }
    source: https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
---

## 1. What it is and when to use it
Amazon Data Firehose is a fully managed service that loads streaming data into destinations: Amazon S3, Redshift, OpenSearch Service/Serverless, Splunk, Apache Iceberg tables, Snowflake and HTTP endpoints. It buffers, optionally transforms and converts, then delivers - no consumers to write or shards to manage. Use it for ingestion into a lake or analytics store; use Kinesis Data Streams when you need custom real-time consumers or replay.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Sources:** Direct PUT (SDK `PutRecord`/`PutRecordBatch`, agent, many AWS services), Kinesis Data Streams, Amazon MSK.
- **Buffering:** buffer size (MB) and interval (seconds); delivery happens when either is reached. Exact defaults vary by destination [unverified]; Lambda transform buffer hint 0.2 to 3 MB (default 1 MB; 256 KB for Splunk/Snowflake).
- **Transformation:** Lambda invoked synchronously per batch, 6 MB request/response limit; return `recordId`, `result` (Ok, Dropped, ProcessingFailed) and base64 `data`.
- **Format conversion:** JSON to Parquet or ORC; requires an AWS Glue Data Catalog schema.
- **Dynamic partitioning:** partition S3 output by keys in the data; default 500 active partitions per stream.
- **Delivery:** at-least-once (duplicates possible, except S3, Iceberg, Snowflake destinations); failed records backed up to an S3 error bucket; Redshift loads via S3 + COPY; S3 concatenation has no delimiter unless newline delimiter is enabled.
- **Quotas:** 5,000 Firehose streams per Region in major Regions (100 in others); MSK source 10 MB/s per partition.
- **Pricing:** per GB ingested, plus format conversion, dynamic partitioning, VPC delivery, data transformation Lambda costs.

## 3. Architecture and integration patterns
- Kinesis Data Streams -> Firehose -> S3 (partitioned Parquet) -> Athena.
- CloudWatch Logs/WAF/IoT -> Firehose -> OpenSearch or Splunk.
- SNS can subscribe a Firehose delivery stream (5 per topic per subscription owner).
- Lambda transformation to mask PII, add fields or drop records before delivery.

## 4. Exam focus
- "deliver streaming data to S3/Redshift/OpenSearch/Splunk, minimal ops" -> Firehose
- "near real time", "buffer interval/size" -> Firehose
- "convert JSON to Parquet/ORC" -> Firehose + Glue table
- "partition by customer_id in S3" -> dynamic partitioning
- "transform records in flight" -> Lambda processor
- "custom consumer, replay, ordering" -> Kinesis Data Streams
**Firehose vs Data Streams:** managed delivery (seconds-minutes buffering, no replay) vs real-time processing with retention. **Firehose vs S3 PutObject:** Firehose batches many small records into larger objects.
**Traps:** Firehose is not real time; no consumer API; Lambda 6 MB cap; duplicates possible; delimiters not added by default; Redshift destination uses S3 staging.

## 5. Security, governance, cost, and performance
- IAM role for delivery; SSE/KMS; VPC delivery to OpenSearch; TLS in transit.
- Larger buffers = fewer, larger objects (cheaper S3 and Athena) but higher latency.
- Monitor DeliveryToS3.Success, error bucket prefix, Lambda errors.

## 6. Diagram
Shows sources into a buffer, optional Lambda transform and format conversion, delivery to the destination, and failures to an S3 error bucket.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html , basic-deliver.html
- https://docs.aws.amazon.com/firehose/latest/dev/data-transformation.html , record-format-conversion.html , dynamic-partitioning.html
- https://docs.aws.amazon.com/firehose/latest/dev/limits.html (quotas)
