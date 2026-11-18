---
id: svc-amazon-dynamodb
kind: service
domain: services
title: "Amazon DynamoDB for developers"
tasks: ["1.2", "1.3"]
skills: []
services: ["Amazon DynamoDB"]
sources:
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ServiceQuotas.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Scan.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html
  - https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html
diagram:
  nodes:
    - { id: client, label: "App / Lambda", x: 0, y: 0, what: "SDK client calling GetItem, Query, PutItem", why: "Entry point for all data access", tip: "Reuse the SDK client outside the handler" }
    - { id: dax, label: "DAX cluster", x: 220, y: 0, what: "Write-through, DynamoDB-API-compatible in-memory cache", why: "Microsecond eventually consistent reads", tip: "Not for strongly consistent or write-heavy workloads" }
    - { id: table, label: "Table (PK + SK)", x: 440, y: 0, what: "Items partitioned by hash of the partition key", why: "Single-digit ms at any scale", tip: "High-cardinality partition key avoids hot partitions" }
    - { id: gsi, label: "GSI / LSI", x: 440, y: 120, what: "Alternate key schemas over the same items", why: "Additional Query access patterns", tip: "GSI = eventual reads only; LSI must exist at create time" }
    - { id: stream, label: "DynamoDB Streams", x: 660, y: 0, what: "24-hour ordered change log per item", why: "Triggers Lambda for reactions", tip: "Choose NEW_AND_OLD_IMAGES to diff" }
    - { id: fn, label: "Lambda consumer", x: 880, y: 0, what: "Event source mapping reads stream shards", why: "Aggregation, replication, audit", tip: "Failed batches retry until the record expires" }
  edges:
    - { from: client, to: dax, label: "DAX client" }
    - { from: dax, to: table, label: "miss" }
    - { from: table, to: gsi, label: "async projection" }
    - { from: table, to: stream, label: "changes" }
    - { from: stream, to: fn, label: "poll" }
quiz:
  - q: "A Lambda function must increment a page-view counter in DynamoDB from many concurrent invocations without losing updates. What is the simplest approach?"
    type: single
    options:
      - { text: "UpdateItem with the expression SET views = views + :inc", correct: true, explain: "UpdateItem applies the arithmetic atomically on the server, so concurrent updates do not overwrite each other." }
      - { text: "GetItem, add one in code, then PutItem", correct: false, explain: "Classic read-modify-write race; concurrent invocations overwrite each other." }
      - { text: "Use a strongly consistent GetItem before PutItem", correct: false, explain: "Still not atomic between the read and the write." }
      - { text: "Use a Scan to compute the value", correct: false, explain: "Scan is expensive and does not update anything." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html
  - q: "Two users edit the same item. The application must reject a save if the item changed since it was read. Which feature implements optimistic locking?"
    type: single
    options:
      - { text: "A version attribute checked with a ConditionExpression on the write", correct: true, explain: "A conditional write fails with ConditionalCheckFailedException if the version no longer matches." }
      - { text: "Strongly consistent reads", correct: false, explain: "They return the latest data but do not prevent a later conflicting write." }
      - { text: "DynamoDB Streams", correct: false, explain: "Streams report changes after the fact." }
      - { text: "A local secondary index", correct: false, explain: "Indexes do not provide locking." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html
  - q: "A Query on a 10 GB table returns only part of the expected matching items and the response contains LastEvaluatedKey. What does this mean and what should the code do?"
    type: single
    options:
      - { text: "The 1 MB result page limit was hit; call Query again passing ExclusiveStartKey set to LastEvaluatedKey", correct: true, explain: "Query and Scan return up to 1 MB per call; LastEvaluatedKey indicates more data to paginate." }
      - { text: "The table is corrupt and must be restored", correct: false, explain: "Not an error condition." }
      - { text: "The read capacity is exhausted; switch to on-demand", correct: false, explain: "Throttling returns ProvisionedThroughputExceededException, not LastEvaluatedKey." }
      - { text: "Strong consistency is required to see all items", correct: false, explain: "Consistency does not change page size." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html
  - q: "A banking function must debit one account item and credit another item in a different table, both succeeding or both failing. Which API?"
    type: single
    options:
      - { text: "TransactWriteItems", correct: true, explain: "Groups up to 100 actions across tables in one all-or-nothing, idempotent operation (4 MB aggregate)." }
      - { text: "BatchWriteItem", correct: false, explain: "Batch writes are not atomic; some may succeed while others are unprocessed." }
      - { text: "Two PutItem calls with retries", correct: false, explain: "No atomicity across calls." }
      - { text: "UpdateItem with a ReturnValues setting", correct: false, explain: "Single-item operation." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html
  - q: "A table receives bursty, unpredictable traffic from a new mobile app and the team does not want to manage capacity. Which setting fits?"
    type: single
    options:
      - { text: "On-demand capacity mode", correct: true, explain: "Pay per request with no capacity planning; suited to unpredictable workloads." }
      - { text: "Provisioned mode with 1 RCU and 1 WCU", correct: false, explain: "Would throttle under bursts." }
      - { text: "Provisioned mode with reserved capacity only", correct: false, explain: "Reserved capacity is a billing discount for steady provisioned usage." }
      - { text: "Add DAX in front of the table", correct: false, explain: "Does not help writes or capacity planning." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html
  - q: "Which TWO are true about DynamoDB Streams? Choose TWO."
    type: multi
    options:
      - { text: "Stream records are retained for 24 hours", correct: true, explain: "The log is subject to a 24-hour lifetime." }
      - { text: "A stream view type can include both the old and new item image", correct: true, explain: "NEW_AND_OLD_IMAGES is one of four view types." }
      - { text: "Streams retain records for 7 days by default", correct: false, explain: "Retention is 24 hours." }
      - { text: "Records are ordered across the whole table", correct: false, explain: "Ordering is guaranteed per item (per key), within shards." }
      - { text: "Streams deliver changes by synchronously blocking the write", correct: false, explain: "Stream capture is asynchronous." }
    source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
---

## 1. What it is and when to use it
DynamoDB is a fully managed, serverless key-value and document NoSQL database with single-digit millisecond latency at any scale. Use it when access patterns are known and keyed (sessions, carts, user profiles, IoT, game state). It does not do joins or ad hoc SQL; for those use RDS/Aurora, and for analytics on exports use Athena.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Table, item, attribute**. Primary key = partition key (hash) or partition + sort key (composite). Item size max 400 KB `[unverified]`.
- **Capacity modes**: on-demand (pay per read/write request, no planning, unpredictable traffic) or provisioned (RCU/WCU, optional auto scaling, steady traffic, reserved capacity discounts). Table class Standard vs Standard-IA `[unverified]`.
- **RCU/WCU math**: 1 RCU = 1 strongly consistent read/s up to 4 KB; eventually consistent = 0.5 RCU; transactional read = 2 RCU. 1 WCU = 1 write/s up to 1 KB; transactional write = 2 WCU. Round item size up to the next 4 KB (reads) / 1 KB (writes).
- **Read consistency**: eventually consistent (default), strongly consistent (`ConsistentRead=true`; table and LSI only), transactional. GSI and Streams reads are always eventually consistent.
- **Indexes**: LSI up to 5 per table, not adjustable, created at table creation; GSI 20 per table by default (adjustable via support). GSIs have their own throughput and are updated asynchronously. Projection: KEYS_ONLY, INCLUDE, ALL.
- **Query**: requires partition key equality, optional sort key condition (`=`, `<`, `between`, `begins_with`). **Scan**: reads everything; up to 1 MB per call; filter applied after read (capacity consumed for scanned data). Paginate with `LastEvaluatedKey` -> `ExclusiveStartKey`. Parallel scan with `Segment`/`TotalSegments`.
- **Batch**: `BatchGetItem`, `BatchWriteItem` (not atomic, handle `UnprocessedItems` with exponential backoff). **Transactions**: up to 100 actions, 4 MB aggregate, same account/Region, idempotent with client token.
- **Condition expressions**: `attribute_not_exists(pk)` for insert-only, version checks for optimistic locking; failure raises `ConditionalCheckFailedException`. Update expressions: `SET`, `REMOVE`, `ADD`, `DELETE`; atomic counters.
- **TTL**: Number attribute, Unix epoch seconds; deletion within a few days, no WCU consumed; expired-but-present items still show up in reads so filter them.
- **Streams**: 24 h retention, view types KEYS_ONLY / NEW_IMAGE / OLD_IMAGE / NEW_AND_OLD_IMAGES.
- **DAX**: in-memory write-through cache, microsecond latency for eventually consistent reads, DynamoDB-compatible API (use the DAX client).
- **Global tables** (multi-Region, multi-active), **PITR** and on-demand backups, **export/import to S3**.

## 3. Architecture and integration patterns
- API Gateway -> Lambda -> DynamoDB (core serverless pattern); API Gateway can also integrate directly with DynamoDB via mapped requests.
- Stream -> Lambda (event source mapping with batch size, bisect on error, DLQ/on-failure destination) for aggregation, search indexing into OpenSearch, or cross-store replication.
- TTL + Streams to archive expired items to S3.
- Single-table design: overload PK/SK and GSIs to serve multiple entity access patterns without joins.
- Write sharding: append a random/calculated suffix to a hot partition key; scatter-gather on read.
- Large payloads: store in S3, keep pointer plus metadata in the item.

## 4. Exam focus
**Signal keywords -> answer**
- "hot partition / throttled on one key" -> high-cardinality key, write sharding
- "unpredictable traffic, no capacity planning" -> on-demand
- "latest data" -> strongly consistent read; "cheapest reads" -> eventually consistent
- "different sort key, same partition key, strong reads" -> LSI (must be created with table)
- "query by another attribute later" -> GSI
- "all-or-nothing multi-item" -> TransactWriteItems
- "prevent overwrite / only if not exists" -> ConditionExpression
- "react to item changes" -> Streams + Lambda
- "automatic expiry" -> TTL
- "microsecond cache without code redesign" -> DAX
- "ProvisionedThroughputExceededException" -> retry with exponential backoff (SDK does it), raise capacity or use on-demand, fix hot keys

| X vs Y | X | Y |
|---|---|---|
| Query vs Scan | Key based, cheap | Full read, avoid in hot paths |
| GetItem vs BatchGetItem | One item | Up to many keys in one call, partial failure possible |
| BatchWriteItem vs TransactWriteItems | Throughput, not atomic | Atomic, 2x WCU cost |
| LSI vs GSI | Create-time, strong reads, shared capacity | Anytime, eventual, own capacity |
| DAX vs ElastiCache | DynamoDB-only, transparent | General purpose, manual cache logic |

**Traps**: FilterExpression does not reduce RCU; strongly consistent read is not allowed on GSI; TTL is not immediate; a transaction costs double; Scan with a filter is still a Scan; Streams retention is 24 hours not 7 days; DAX does not cache strongly consistent reads (passes through).

## 5. Security, governance, cost, and performance
- IAM identity policies; fine-grained access with `dynamodb:LeadingKeys` and `dynamodb:Attributes` condition keys; VPC gateway endpoint for private access.
- Encryption at rest is always on (AWS owned, AWS managed or customer managed KMS key); TLS in transit.
- Cost: on-demand for spiky, provisioned plus auto scaling for steady; project only needed attributes to indexes; keep items small; TTL to prune.
- Performance: uniform key distribution, `Query` not `Scan`, batch calls, exponential backoff with jitter, DAX for read-heavy hot items.

## 6. Diagram
App reads through DAX to a table with GSIs; table changes flow into Streams and a Lambda consumer.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ServiceQuotas.html (index quotas)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html (consistency)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html (TTL)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html (Streams)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html (key design)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html (indexes)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html (Query)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Scan.html (Scan)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html (capacity modes)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html (DAX)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html (transactions)
- https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html (conditions)
