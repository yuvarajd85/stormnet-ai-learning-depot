---
id: svc-amazon-sqs
kind: service
domain: services
title: "Amazon SQS for developers"
tasks: ["1.1", "1.2"]
skills: []
services: ["Amazon SQS"]
sources:
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-delay-queues.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html
  - https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html
  - https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html
diagram:
  nodes:
    - { id: prod, label: "Producer", x: 0, y: 100, what: "App, API Gateway, SNS", why: "Sends work", tip: "SendMessageBatch up to 10" }
    - { id: q, label: "Source queue", x: 220, y: 100, what: "Standard or FIFO queue", why: "Buffers and decouples", tip: "Retention 4 days default, 14 max" }
    - { id: cons, label: "Consumer", x: 440, y: 0, what: "ReceiveMessage, process, DeleteMessage", why: "Does the work", tip: "Long poll up to 20 s" }
    - { id: vt, label: "Visibility timeout", x: 440, y: 200, what: "Message hidden while processing (30 s default)", why: "Prevents concurrent duplicates", tip: "Max 12 h; ChangeMessageVisibility extends" }
    - { id: dlq, label: "Dead-letter queue", x: 660, y: 100, what: "Receives after maxReceiveCount", why: "Isolates poison messages", tip: "Same account and Region; redrive to source" }
  edges:
    - { from: prod, to: q, label: "SendMessage" }
    - { from: q, to: cons, label: "Receive" }
    - { from: cons, to: vt, label: "in flight" }
    - { from: q, to: dlq, label: "redrive policy" }
quiz:
  - q: "A worker takes up to 5 minutes per message, but messages are processed twice. The queue uses defaults. What is the cause and fix?"
    type: single
    options:
      - { text: "Visibility timeout (30 s default) is shorter than processing time; increase it above 5 minutes or extend it with ChangeMessageVisibility", correct: true, explain: "Undeleted messages become visible again when the visibility timeout expires." }
      - { text: "Retention period is too short", correct: false, explain: "Retention governs how long unconsumed messages are kept." }
      - { text: "Delay queue is disabled", correct: false, explain: "Delay postpones first delivery." }
      - { text: "The queue is not FIFO", correct: false, explain: "FIFO is not required; deduplication on send differs from re-delivery on timeout." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
  - q: "A consumer's empty ReceiveMessage calls inflate cost. What reduces them?"
    type: single
    options:
      - { text: "Enable long polling (WaitTimeSeconds up to 20)", correct: true, explain: "Long polling queries all servers and waits for messages, reducing empty and false-empty responses." }
      - { text: "Use short polling", correct: false, explain: "Short polling is the default and returns immediately even if empty." }
      - { text: "Decrease visibility timeout to 0", correct: false, explain: "Does not affect empty receives." }
      - { text: "Increase message retention", correct: false, explain: "Not related." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html
  - q: "Messages that fail repeatedly must be isolated after 5 attempts for later analysis. What configuration?"
    type: single
    options:
      - { text: "A dead-letter queue with a redrive policy and maxReceiveCount = 5", correct: true, explain: "maxReceiveCount is the number of receives before moving to the DLQ, which must be in the same account and Region." }
      - { text: "Delay queue of 5 seconds", correct: false, explain: "Only delays delivery." }
      - { text: "Retention of 5 days", correct: false, explain: "Retention deletes messages after expiry." }
      - { text: "Visibility timeout 5", correct: false, explain: "Only hides messages temporarily." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
  - q: "Payment events for each account must be processed strictly in order, while different accounts can run in parallel. Which design?"
    type: single
    options:
      - { text: "SQS FIFO queue using accountId as MessageGroupId", correct: true, explain: "FIFO orders messages within a message group; different groups are processed in parallel." }
      - { text: "Standard queue", correct: false, explain: "Standard queues give best-effort ordering and at-least-once delivery." }
      - { text: "SNS standard topic", correct: false, explain: "No ordering guarantee." }
      - { text: "One standard queue per message", correct: false, explain: "Not practical and no ordering." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html
  - q: "Choose TWO true statements about SQS message limits."
    type: multi
    options:
      - { text: "Maximum message size is 1 MiB (1,048,576 bytes)", correct: true, explain: "Larger payloads use the Extended Client Library (S3 pointer)." }
      - { text: "Retention can be set from 60 seconds to 14 days; default 4 days", correct: true, explain: "Documented message retention range." }
      - { text: "Maximum long polling wait is 5 minutes", correct: false, explain: "Max is 20 seconds." }
      - { text: "A batch request can include 100 messages", correct: false, explain: "Max 10 messages per batch." }
      - { text: "Visibility timeout max is 24 hours", correct: false, explain: "Max is 12 hours." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html
  - q: "A Lambda function processes SQS batches. One bad message causes the entire batch to retry. What minimal change returns only the bad message to the queue?"
    type: single
    options:
      - { text: "Enable ReportBatchItemFailures and return batchItemFailures", correct: true, explain: "Partial batch response limits retries to failed messages." }
      - { text: "Reduce the batch size to 1 permanently only", correct: false, explain: "Works but loses batching efficiency; not minimal as the documented feature." }
      - { text: "Set DLQ on the Lambda function", correct: false, explain: "Lambda DLQ is for async invocation; configure the DLQ on the queue." }
      - { text: "Use FIFO", correct: false, explain: "Does not solve partial failure." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html
---

## 1. What it is and when to use it
Amazon SQS is a fully managed message queue for decoupling producers and consumers. Use it to buffer work, smooth traffic spikes, and let consumers scale independently. Standard queues offer nearly unlimited throughput with at-least-once delivery and best-effort ordering; FIFO queues give ordered, deduplicated processing per message group.

## 2. Key concepts, limits, quotas, pricing dimensions
| Item | Value |
|---|---|
| Message size | 1 byte to 1 MiB; larger via Extended Client Library (S3) |
| Retention | default 4 days; 60 s to 14 days |
| Visibility timeout | default 30 s; max 12 h from first receive |
| Long polling | WaitTimeSeconds up to 20 s |
| Delay | per-queue up to 15 min; per-message delay supported on standard |
| Batch | up to 10 messages per Send/Delete/Receive batch |
| In-flight (standard) | about 120,000 |
| Attributes | up to 10 per message |
| FIFO throughput | 300 TPS per API action per partition (3,000 msgs/s with batching); high-throughput mode far higher by Region |
| MessageGroupId | required for FIFO; up to 128 characters |
- Standard: at-least-once, may be out of order. FIFO: exactly-once processing via deduplication ID (dedup interval 5 minutes [unverified]) and message groups.
- DLQ: same account/Region; `maxReceiveCount` in redrive policy; DLQ type must match source (standard to standard, FIFO to FIFO); redrive back to source supported.
- Pricing: per request (64 KB chunks bill as one request [unverified]); long polling and batching cut cost. SSE with SQS-managed keys or KMS.

## 3. Architecture and integration patterns
- API Gateway -> SQS -> Lambda/ECS workers (queue-based load leveling).
- SNS topic -> multiple SQS queues (fan-out); EventBridge target SQS.
- Lambda ESM: batch size default 10 (standard max 10,000; FIFO 10), batching window up to 5 min for standard, `ReportBatchItemFailures`, max concurrency setting, queue visibility timeout greater than function timeout.
- Scale consumers on `ApproximateNumberOfMessagesVisible`; temporary queues/request-reply patterns.

## 4. Exam focus
- "decouple", "buffer", "absorb spikes", "worker pool" -> SQS
- "strict order" / "exactly once" -> FIFO (+ MessageGroupId, MessageDeduplicationId)
- "process in parallel but ordered per customer" -> FIFO with many group IDs
- "messages processed twice" -> visibility timeout too short or no idempotency
- "poison message", "failed repeatedly" -> DLQ with redrive policy
- "reduce empty receives/cost" -> long polling
- "delay delivery of each message" -> delay queue / DelaySeconds
- "payload over 1 MiB" -> Extended Client Library (S3 pointer)
**Traps:** do not use a DLQ on FIFO if order must be preserved; S3 event notifications cannot target FIFO queues directly (use EventBridge); visibility timeout is per receive, not retention; consumers must DeleteMessage; SQS is pull (use SNS/EventBridge for push); FIFO and standard DLQ types must match.

## 5. Security, governance, cost, and performance
- Queue policy for cross-account/service senders (SNS, S3, EventBridge), IAM for consumers, encryption (SSE-SQS/KMS), VPC endpoints.
- Batch operations, long polling, horizontal consumers; FIFO high-throughput mode for scale.
- Monitor `ApproximateAgeOfOldestMessage`, DLQ depth alarm.

## 6. Diagram
Shows producer, queue, consumer with visibility timeout, and DLQ via the redrive policy.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html (quotas)
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html , sqs-dead-letter-queues.html , sqs-short-and-long-polling.html , sqs-delay-queues.html , standard-queues.html , FIFO-queues-understanding-logic.html
- https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html , services-sqs-errorhandling.html (Lambda integration)
