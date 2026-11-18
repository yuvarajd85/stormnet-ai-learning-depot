---
id: svc-amazon-sns
kind: service
domain: services
title: "Amazon SNS for developers"
tasks: ["1.1"]
skills: []
services: ["Amazon SNS"]
sources:
  - https://docs.aws.amazon.com/sns/latest/dg/welcome.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-fifo-topics.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-dead-letter-queues.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html
  - https://docs.aws.amazon.com/general/latest/gr/sns.html
diagram:
  nodes:
    - { id: pub, label: "Publisher", x: 0, y: 100, what: "App, S3 event, CloudWatch alarm", why: "Sends one message", tip: "PublishBatch up to 10 entries" }
    - { id: topic, label: "SNS topic", x: 220, y: 100, what: "Standard or FIFO topic", why: "Push fan-out to all subscribers", tip: "Standard: 12.5M subscriptions per topic" }
    - { id: filt, label: "Filter policy", x: 440, y: 100, what: "Per-subscription JSON on attributes or body", why: "Subscribers get only relevant messages", tip: "No policy = receives everything" }
    - { id: sqs1, label: "SQS queue A", x: 660, y: 0, what: "Durable buffer per consumer", why: "Reliable async processing", tip: "Classic SNS to SQS fan-out" }
    - { id: lam, label: "Lambda / HTTPS / email", x: 660, y: 130, what: "Other subscriber types", why: "Immediate push", tip: "Lambda is invoked asynchronously" }
    - { id: dlq, label: "Subscription DLQ", x: 660, y: 260, what: "SQS queue for undeliverable messages", why: "Does not lose failed deliveries", tip: "Same account/Region as subscription" }
  edges:
    - { from: pub, to: topic, label: "Publish" }
    - { from: topic, to: filt, label: "evaluate" }
    - { from: filt, to: sqs1, label: "matches" }
    - { from: filt, to: lam, label: "matches" }
    - { from: filt, to: dlq, label: "delivery failed" }
quiz:
  - q: "An order service must notify billing, shipping, and analytics independently, and each must process messages even if it is down for an hour. Which design?"
    type: single
    options:
      - { text: "SNS topic with one SQS queue subscribed per consumer", correct: true, explain: "SNS fans out; each SQS queue durably buffers for its consumer." }
      - { text: "SNS topic with three HTTP subscribers only", correct: false, explain: "Retries are limited by delivery policy; no durable buffer beyond that." }
      - { text: "One SQS queue read by three consumers", correct: false, explain: "Consumers would compete for messages instead of each getting a copy." }
      - { text: "Kinesis shard per consumer", correct: false, explain: "Overkill; not fan-out notifications." }
    source: https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html
  - q: "A subscriber should receive only messages where the attribute eventType equals order_cancelled. Where is this configured?"
    type: single
    options:
      - { text: "A subscription filter policy", correct: true, explain: "Filter policies on the subscription match message attributes or body so only matching messages are delivered." }
      - { text: "A topic access policy", correct: false, explain: "Controls who can publish/subscribe." }
      - { text: "Message retention", correct: false, explain: "SNS does not retain messages." }
      - { text: "Visibility timeout", correct: false, explain: "An SQS concept." }
    source: https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html
  - q: "Ordered, deduplicated fan-out to several consumers is required. Which combination?"
    type: single
    options:
      - { text: "SNS FIFO topic with SQS FIFO queue subscribers", correct: true, explain: "FIFO topics deliver to SQS FIFO queues with ordering and deduplication." }
      - { text: "SNS standard topic with SQS standard queues", correct: false, explain: "No strict ordering/dedup." }
      - { text: "EventBridge default bus", correct: false, explain: "No ordering guarantee." }
      - { text: "SNS FIFO topic with HTTP subscribers", correct: false, explain: "FIFO topics support SQS FIFO (and SQS standard) subscriptions, not HTTP." }
    source: https://docs.aws.amazon.com/sns/latest/dg/sns-fifo-topics.html
  - q: "Choose TWO ways SNS handles failed deliveries."
    type: multi
    options:
      - { text: "It retries per the protocol's delivery policy with jitter", correct: true, explain: "Delivery policies define retries for server-side errors." }
      - { text: "An SQS dead-letter queue can be attached to the subscription", correct: true, explain: "After the policy is exhausted undelivered messages can go to the DLQ." }
      - { text: "It stores messages for 14 days for replay", correct: false, explain: "SNS does not retain messages; SQS does." }
      - { text: "It automatically converts the message to email", correct: false, explain: "No such behavior." }
      - { text: "Custom delivery policy is available for every protocol", correct: false, explain: "Only HTTP/S supports custom policies." }
    source: https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html
  - q: "A publisher needs to send a 600 KiB message through SNS. What should the developer do?"
    type: single
    options:
      - { text: "Raise the topic MaximumMessageSize attribute (up to 1 MiB) or use the SNS Extended Client Library", correct: true, explain: "Default is 256 KiB, configurable up to 1,048,576 bytes; beyond that use the extended client." }
      - { text: "Nothing; 600 KiB is allowed by default", correct: false, explain: "Default is 256 KiB." }
      - { text: "Switch to email", correct: false, explain: "Does not address size." }
      - { text: "Compress with KMS", correct: false, explain: "KMS is encryption." }
    source: https://docs.aws.amazon.com/general/latest/gr/sns.html
---

## 1. What it is and when to use it
Amazon SNS is a managed pub/sub service: publishers send a message to a topic and SNS pushes copies to all subscribers (SQS, Lambda, HTTP/S, email, SMS, mobile push, Firehose). Use it for fan-out, alarms/notifications and application-to-application messaging. SNS does not retain messages; pair with SQS when you need durability.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Topic types:** Standard (best-effort ordering, at-least-once) and FIFO (ordering and deduplication, SQS subscribers).
- **Quotas:** standard topics 100,000 per account; FIFO 1,000; subscriptions 12,500,000 per topic (standard), 100 per topic (FIFO); message 256 KiB default (up to 1 MiB with `MaximumMessageSize`); `PublishBatch` 10 entries; 200 filter policies per topic.
- **Filtering:** filter policy scope `MessageAttributes` or `MessageBody`; no policy means every message.
- **Delivery:** protocol-specific policies with jittered retries; only HTTP/S allows custom policy (total retry under 3,600 s); subscription DLQ (SQS, same account/Region).
- **Pricing:** per million publishes plus per-delivery by protocol (SMS, mobile push, HTTP cost differs); data transfer.

## 3. Architecture and integration patterns
- SNS -> SQS fan-out ("one event, many queues"): durable and independently scalable consumers; enable raw message delivery to skip the SNS envelope.
- S3 events and CloudWatch alarms publish to SNS.
- Lambda subscriber = asynchronous invocation (inherits Lambda retries/destinations).
- FIFO topic + FIFO queues for ordered financial or inventory events.
- Cross-account via topic access policy.

## 4. Exam focus
- "fan-out", "one message to many" -> SNS (+ SQS)
- "push notification to email/SMS/mobile" -> SNS
- "only some subscribers get some messages" -> filter policy
- "ordered fan-out" -> SNS FIFO + SQS FIFO
- "message > 256 KiB" -> MaximumMessageSize (<=1 MiB) or Extended Client Library
- "subscriber down, avoid loss" -> SQS subscriber or subscription DLQ
**SNS vs SQS vs EventBridge:** SNS push, no retention, many subscribers; SQS pull, buffered, one consumer group; EventBridge content-based routing with 5 targets per rule, schemas, SaaS and AWS sources, archive/replay.
**Traps:** SNS cannot replay; not a queue; FIFO topics do not support all protocols; DLQ is per subscription, not per topic; SMS has spend thresholds.

## 5. Security, governance, cost, and performance
- Topic policies, IAM, SSE with KMS (publisher and subscriber permissions on key), VPC endpoints.
- Filter at SNS to avoid paying for useless deliveries; batch publishing.
- Monitor NumberOfNotificationsFailed and DLQ depth.

## 6. Diagram
Shows publisher to topic to per-subscription filter to SQS, Lambda or other subscribers, with a DLQ for failures.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/sns/latest/dg/welcome.html , sns-sqs-as-subscriber.html (overview and fan-out)
- https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html , sns-fifo-topics.html
- https://docs.aws.amazon.com/sns/latest/dg/sns-dead-letter-queues.html , sns-message-delivery-retries.html
- https://docs.aws.amazon.com/general/latest/gr/sns.html (quotas)
