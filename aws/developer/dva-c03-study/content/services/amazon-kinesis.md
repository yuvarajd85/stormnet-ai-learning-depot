---
id: svc-amazon-kinesis
kind: service
domain: services
title: "Amazon Kinesis Data Streams for developers"
tasks: ["1.1", "1.2"]
skills: []
services: ["Amazon Kinesis"]
sources:
  - https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html
  - https://docs.aws.amazon.com/streams/latest/dev/service-sizes-and-limits.html
  - https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html
  - https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html
  - https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html
diagram:
  nodes:
    - { id: prod, label: "Producers", x: 0, y: 100, what: "Apps, KPL, SDK PutRecord(s), agents", why: "Write records with a partition key", tip: "Hot key = hot shard" }
    - { id: stream, label: "Data stream (shards)", x: 220, y: 100, what: "Ordered per shard; 24 h to 365 d retention", why: "Durable, replayable stream", tip: "1 MB/s or 1,000 rec/s write per shard" }
    - { id: shared, label: "Shared consumer", x: 440, y: 0, what: "GetRecords poll, 2 MB/s per shard shared", why: "Simple consumers (KCL)", tip: "ProvisionedThroughputExceeded when over" }
    - { id: efo, label: "Enhanced fan-out", x: 440, y: 130, what: "Dedicated 2 MB/s per consumer per shard, pushed", why: "Many consumers, low latency", tip: "Up to 20 registered consumers (Standard)" }
    - { id: lam, label: "Lambda ESM", x: 660, y: 0, what: "Polls shards, batches, retries", why: "Serverless processing", tip: "Failed batch blocks the shard" }
    - { id: fh, label: "Firehose", x: 660, y: 130, what: "Reads the stream, delivers to S3/Redshift/OpenSearch", why: "No-code delivery", tip: "Near real time" }
  edges:
    - { from: prod, to: stream, label: "PutRecords" }
    - { from: stream, to: shared, label: "GetRecords" }
    - { from: stream, to: efo, label: "SubscribeToShard" }
    - { from: shared, to: lam, label: "ESM" }
    - { from: efo, to: fh, label: "push" }
quiz:
  - q: "A producer receives ProvisionedThroughputExceededException on a provisioned stream while only one shard is busy. Traffic is keyed by customer ID and one customer dominates. What is the best approach?"
    type: single
    options:
      - { text: "Improve partition key distribution (for example add a suffix) and retry with backoff; add shards if overall load is high", correct: true, explain: "A hot partition key concentrates records on one shard, which supports 1 MB/s or 1,000 records/s writes." }
      - { text: "Increase retention to 365 days", correct: false, explain: "Retention does not change write throughput." }
      - { text: "Use enhanced fan-out", correct: false, explain: "Affects read, not write." }
      - { text: "Switch to GetRecords with larger Limit", correct: false, explain: "Read-side." }
    source: https://docs.aws.amazon.com/streams/latest/dev/service-sizes-and-limits.html
  - q: "Four applications must each read the same stream with dedicated throughput and ~70 ms latency. Which feature?"
    type: single
    options:
      - { text: "Enhanced fan-out consumers", correct: true, explain: "Each consumer gets its own 2 MB/s per shard push pipe, independent of others." }
      - { text: "Shared throughput with GetRecords", correct: false, explain: "The 2 MB/s per shard is shared across all consumers." }
      - { text: "Larger retention", correct: false, explain: "Not about throughput." }
      - { text: "Firehose", correct: false, explain: "Not a custom consumer mechanism." }
    source: https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html
  - q: "A Lambda consumer keeps failing on one record, and the stream's IteratorAge climbs. What do stream event source mappings do by default?"
    type: single
    options:
      - { text: "Retry the entire batch and block the affected shard until success or the record expires", correct: true, explain: "Repeated errors block processing of the shard; set bisect/max attempts/max age/on-failure destination." }
      - { text: "Skip the record after 3 tries", correct: false, explain: "No default skipping." }
      - { text: "Send the record to SQS automatically", correct: false, explain: "Only if you configure a destination." }
      - { text: "Drop the batch silently", correct: false, explain: "Not default." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html
  - q: "Choose TWO true facts about Kinesis Data Streams."
    type: multi
    options:
      - { text: "Default retention is 24 hours and can be extended to 365 days", correct: true, explain: "Documented retention range." }
      - { text: "Each shard supports up to 2 MB/s read via GetRecords", correct: true, explain: "Shared read limit per shard." }
      - { text: "Records are ordered across the whole stream", correct: false, explain: "Ordering is per shard (partition key)." }
      - { text: "Retention is fixed at 7 days", correct: false, explain: "Default 24 h; configurable." }
      - { text: "Max record payload is 1 MB", correct: false, explain: "Docs state up to 10 MiB per record." }
    source: https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html
  - q: "Traffic is unpredictable and the team does not want to manage shard counts. Which capacity mode?"
    type: single
    options:
      - { text: "On-demand mode", correct: true, explain: "On-demand scales shards automatically and charges for throughput used." }
      - { text: "Provisioned mode with manual UpdateShardCount", correct: false, explain: "Requires capacity management." }
      - { text: "Firehose buffer", correct: false, explain: "Different service." }
      - { text: "Increase the partition key size", correct: false, explain: "Not a scaling control." }
    source: https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html
---

## 1. What it is and when to use it
Amazon Kinesis Data Streams (the "Amazon Kinesis" exam entry) is a managed, ordered, replayable stream for real-time data (clickstreams, logs, IoT, CDC). Multiple consumers read the same data; records persist for 24 hours to 365 days. Related: Amazon Data Firehose (delivery), Managed Service for Apache Flink (analytics) - see their pages.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Shard:** unit of capacity; write 1 MB/s or 1,000 records/s; read 2 MB/s (shared) or 2,000 records/s; `GetRecords` up to 10 MB / 10,000 records per call, 5 reads per second per shard.
- **Record:** sequence number (assigned by Kinesis), partition key (hashed to pick shard), data blob up to 10 MiB.
- **Capacity modes:** provisioned (set shards, `UpdateShardCount`) vs on-demand (auto scaling; default 4 MB/s write, 8 MB/s read, scales to 10 GB/s write in main Regions). Switch twice per 24 h.
- **Retention:** 24 h default, up to 8,760 h (365 days).
- **Consumers:** shared throughput (GetRecords, KCL) or enhanced fan-out (SubscribeToShard push, dedicated 2 MB/s per consumer per shard; up to 20 registered consumers on Standard on-demand and provisioned, 50 on On-demand Advantage).
- **Errors:** `ProvisionedThroughputExceededException` -> backoff + retry, better partition keys, more shards.
- **Producers:** SDK `PutRecord`/`PutRecords`, KPL (aggregation, retries), Kinesis Agent. **Consumers:** KCL (checkpointing in DynamoDB), Lambda, Firehose, Flink.
- **Pricing:** provisioned = shard-hours + PUT payload units; on-demand = per GB in/out; enhanced fan-out per consumer-shard-hour and per GB retrieved; extended retention extra.

## 3. Architecture and integration patterns
- Producers -> stream -> Lambda (ESM: batch size, window, `ParallelizationFactor` 1 to 10, bisect, max retry/age, on-failure destination, tumbling windows).
- Stream -> Firehose -> S3/Redshift/OpenSearch for no-code delivery.
- Stream -> KCL app on ECS/EC2 with checkpoints.
- Use idempotent processing; at-least-once reads on retries.

## 4. Exam focus
- "real-time, ordered per key, replay, multiple consumers" -> Data Streams
- "partition key" ordering -> same key same shard
- "hot shard" -> better key distribution
- "multiple consumers, low latency" -> enhanced fan-out
- "stream consumer lag" -> IteratorAge / GetRecords.IteratorAgeMilliseconds
- "no shards to manage" -> on-demand
- "load into S3/Redshift, no custom code" -> Firehose (not Data Streams)
**Data Streams vs SQS:** stream = ordered, replay, many consumers, retention up to 365 d, shard capacity; SQS = queue, per-message delete, no replay. **vs Firehose:** custom processing and replay vs managed delivery with buffering.
**Traps:** ordering only within a shard; shared read throughput; Lambda poison record blocks a shard; on-demand mode still has throughput limits; Firehose cannot be read by consumers.

## 5. Security, governance, cost, and performance
- Server-side encryption with KMS, IAM per stream, VPC endpoints.
- Use PutRecords batching/KPL aggregation, random-enough keys, monitor `WriteProvisionedThroughputExceeded`, `IteratorAge`.
- On-demand for spiky, provisioned for steady and cheaper.

## 6. Diagram
Shows producers writing to shards, shared and enhanced fan-out consumers, and Lambda/Firehose downstream.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html , service-sizes-and-limits.html
- https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html , kinesis-extended-retention.html
- https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html , invocation-retries.html
