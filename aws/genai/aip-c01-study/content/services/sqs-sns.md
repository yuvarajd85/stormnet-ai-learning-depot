---
id: svc-sqs-sns
kind: service
domain: services
title: "Amazon SQS and Amazon SNS for GenAI"
tasks: ["2.4"]
skills: []
services: ["Amazon SQS", "Amazon SNS"]
sources:
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
  - https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-vs-fifo.html
  - https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html
  - https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html
  - https://docs.aws.amazon.com/sns/latest/dg/sns-fifo-topics.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html
quiz:
  - q: "Thousands of document-summary requests arrive in bursts; the Bedrock tokens-per-minute quota is the bottleneck and throttling errors waste retries. Which design smooths the load?"
    type: single
    options:
      - { text: "Buffer requests in SQS and consume with Lambda using a capped maximum concurrency on the event source mapping", correct: true, explain: "SQS decouples producers from the model call; max concurrency (2 to 1,000) caps parallel invokes so you stay under the TPM quota." }
      - { text: "Publish requests to an SNS topic with Lambda subscribers", correct: false, explain: "SNS pushes immediately to all subscribers; it does not buffer, so bursts reach the model unthrottled." }
      - { text: "Increase Lambda memory", correct: false, explain: "Does not limit call rate." }
      - { text: "Use a FIFO queue with a single MessageGroupId for speed", correct: false, explain: "A single group serializes processing and lowers throughput; it does not match a TPM target." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html
  - q: "A batch of 10 SQS messages is processed by Lambda; two prompts fail. How do you avoid reprocessing the 8 successful ones?"
    type: single
    options:
      - { text: "Enable ReportBatchItemFailures and return the failed messageIds in batchItemFailures", correct: true, explain: "Partial batch responses make only the failed messages visible again; throwing an exception fails the whole batch." }
      - { text: "Delete the 8 messages manually from the function and throw", correct: false, explain: "Throwing marks the entire batch as failed; the pattern is the documented partial batch response." }
      - { text: "Set maxReceiveCount to 1", correct: false, explain: "Would move messages to the DLQ after one failed receive; does not prevent reprocessing the successful ones." }
      - { text: "Switch to SNS", correct: false, explain: "SNS retry semantics differ and do not give per-message batch handling." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html
  - q: "Which statements about SQS dead-letter queues are correct? Choose TWO."
    type: multi
    options:
      - { text: "maxReceiveCount in the redrive policy defines how many receives before a message moves to the DLQ", correct: true, explain: "Redrive policy sets maxReceiveCount; too low a value moves messages after a single failed receive." }
      - { text: "The DLQ must be in the same account and Region as the source queue", correct: true, explain: "Documented requirement." }
      - { text: "Set the DLQ retention shorter than the source queue so poison messages expire sooner", correct: false, explain: "Best practice is the opposite: DLQ retention longer than the source, since the original enqueue timestamp is preserved for standard queues." }
      - { text: "A DLQ guarantees ordering is kept for FIFO queues", correct: false, explain: "Docs warn not to use a DLQ with FIFO if you must preserve exact order." }
      - { text: "Lambda DLQ configuration is required for SQS event sources", correct: false, explain: "For SQS event sources the DLQ is configured on the source queue, not the function." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
  - q: "One uploaded document event must be delivered to a chunking queue, an audit queue and a PII scan queue, and the PII queue should only get messages with attribute sensitivity=high. Which design?"
    type: single
    options:
      - { text: "SNS topic with three SQS subscriptions and a filter policy on the PII subscription", correct: true, explain: "SNS to SQS fanout with subscription filter policies (on message attributes or body) is the standard pattern." }
      - { text: "One SQS queue read by three Lambdas", correct: false, explain: "Consumers compete for messages, so each message is processed by only one." }
      - { text: "Three FIFO queues written by the producer", correct: false, explain: "Pushes fan-out logic into the producer; no filtering." }
      - { text: "EventBridge Scheduler", correct: false, explain: "Schedules, not fan-out." }
    source: https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html
  - q: "A prompt payload is 3 MiB. How can it be sent through SQS?"
    type: single
    options:
      - { text: "Use the SQS Extended Client Library to store the payload in S3 and send a reference", correct: true, explain: "Max SQS message is 1 MiB (1,048,576 bytes); the extended client libraries (Java, Python) support payloads up to 2 GB via S3." }
      - { text: "Raise the SQS message size quota to 5 MiB", correct: false, explain: "The documented maximum is 1 MiB." }
      - { text: "Enable long polling", correct: false, explain: "Unrelated to size." }
      - { text: "Compress with a FIFO queue", correct: false, explain: "FIFO queues share the 1 MiB limit." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html
  - q: "Which workloads need an SQS FIFO queue rather than a standard queue? Choose TWO."
    type: multi
    options:
      - { text: "Chat turns for one conversation must be processed in order (MessageGroupId = conversationId)", correct: true, explain: "FIFO guarantees order within a message group and different groups run in parallel." }
      - { text: "A billing-affecting action must not be applied twice within the dedup window", correct: true, explain: "FIFO provides deduplication (5-minute window) for exactly-once processing semantics." }
      - { text: "Maximum unlimited throughput for embedding jobs with no ordering need", correct: false, explain: "Standard queues offer nearly unlimited throughput with at-least-once delivery." }
      - { text: "Broadcast one event to 20 services", correct: false, explain: "Use SNS or EventBridge for fan-out." }
      - { text: "Store messages for 30 days", correct: false, explain: "Retention max is 14 days for either queue type." }
    source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-vs-fifo.html
---

## 1. What it is and when to use it
SQS is a message queue that buffers work and lets consumers pull at their own pace; SNS is push-based pub/sub that fans a message out to many subscribers. In GenAI systems, SQS is the shock absorber in front of token-quota-limited models and slow batch jobs, and SNS (often plus SQS) distributes document or result events to independent pipelines.

## 2. Key concepts, limits, quotas, pricing dimensions
**SQS**
- Message size max 1 MiB (1,048,576 bytes); Extended Client Library (Java, Python, synchronous clients) to S3 up to 2 GB.
- Retention default 4 days, 60 s to 14 days. Visibility timeout default 30 s, max 12 h. Delay up to 15 min. Batch up to 10 messages.
- Standard: at-least-once, best-effort ordering, nearly unlimited throughput. FIFO: ordering per `MessageGroupId` (required), deduplication within 5 minutes, 300 TPS per API action per partition (3,000 msgs/s with batching) in default mode; high-throughput mode raises this by Region.
- DLQ: redrive policy `maxReceiveCount`; DLQ must be same account and Region; set DLQ retention longer than source.
- Lambda event source mapping (standard queue): starts with 5 concurrent batches, +300 concurrency per minute up to 1,250; `MaximumConcurrency` 2-1,000 (cannot combine with provisioned mode); `ReportBatchItemFailures` for partial batches; FIFO concurrency capped by message groups.

**SNS**
- Subscription filter policies on message attributes or message body (JSON).
- SNS to SQS fanout; queue policy must allow SNS.
- Delivery policy for Lambda/SQS: 100,015 attempts over 23 days; HTTP/S customizable up to 3,600 s total retry time; attach a DLQ to subscriptions to keep undeliverable messages.
- SNS FIFO topics pair with SQS FIFO queues for ordering and dedup.

Pricing dimensions: requests (SQS API calls, batching reduces cost), per publish and delivery (SNS) `[unverified exact rates]`.

## 3. Architecture and integration patterns
- **Async inference**: API -> SQS -> Lambda (max concurrency + partial batch) -> Bedrock -> S3/DynamoDB result -> SNS/WebSocket notification. Producers get 202 immediately.
- **Fanout**: S3/app event -> SNS -> {chunking SQS, PII-scan SQS (filtered), audit SQS}.
- **Callback**: Step Functions `sendMessage.waitForTaskToken` to SQS; external worker returns token.
- **Back-pressure**: queue depth (ApproximateAgeOfOldestMessage) drives autoscaling or alarms.
- **Backoff**: pair with SDK exponential backoff for ThrottlingException; Bedrock counts max_tokens up front against TPM, so smaller reservations raise throughput.

## 4. Exam focus
**Signal keywords -> answer**
- "smooth bursts", "rate-limit calls to FM", "asynchronous processing" -> SQS (+ Lambda max concurrency)
- "one event to many consumers" -> SNS (+ SQS subscribers)
- "in order per conversation" -> SQS FIFO with MessageGroupId
- "poison message" -> DLQ with maxReceiveCount
- "payload > 1 MiB" -> Extended Client Library / S3 pointer

| X vs Y | Choose X | Choose Y |
|---|---|---|
| SQS vs SNS | Buffer/pull, retry, throttle consumers | Push fan-out to many |
| SQS vs EventBridge | Rate-limit one worker pool | Rich routing/filtering across sources |
| Standard vs FIFO | Throughput, idempotent work | Ordering, dedup |
| SQS vs Step Functions | Simple decoupling | Stateful multi-step with branching |

**Traps**: SNS does not buffer; FIFO DLQ can break ordering; DLQ on Lambda function vs source queue; visibility timeout shorter than function timeout causes duplicate processing `[unverified ratio; docs recommend sizing it above function timeout]`; max concurrency above reserved concurrency leads to throttling.

## 5. Security, governance, cost, and performance
- Queue and topic resource policies; SSE with KMS (see KMS page); Access Analyzer can flag external access to queues and topics.
- Batch API calls and use long polling to cut cost.
- Monitor `NumberOfMessagesDeleted` and `ApproximateAgeOfOldestMessage` to confirm partial batch responses work.

## 6. Diagram
No diagram: patterns are linear and covered by the integration bullets.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html (SQS limits)
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html (DLQ)
- https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-vs-fifo.html (standard vs FIFO)
- https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html (Lambda scaling, max concurrency)
- https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html (partial batch)
- https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html (filter policies)
- https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html (fanout to SQS)
- https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html (SNS retries)
- https://docs.aws.amazon.com/sns/latest/dg/sns-fifo-topics.html (SNS FIFO)
- https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html (token quota behavior)
