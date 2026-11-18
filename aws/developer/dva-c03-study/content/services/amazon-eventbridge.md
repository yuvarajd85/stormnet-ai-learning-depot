---
id: svc-amazon-eventbridge
kind: service
domain: services
title: "Amazon EventBridge for developers"
tasks: ["1.1"]
skills: []
services: ["Amazon EventBridge"]
sources:
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-patterns.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-pipes.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
diagram:
  nodes:
    - { id: src, label: "Event sources", x: 0, y: 100, what: "AWS services, custom apps (PutEvents), SaaS partners", why: "Produce events", tip: "S3 needs EventBridge notifications enabled" }
    - { id: bus, label: "Event bus", x: 220, y: 100, what: "Default bus plus custom buses", why: "Receives and routes events", tip: "Cross-account via bus policy" }
    - { id: rule, label: "Rule + event pattern", x: 440, y: 100, what: "JSON pattern match (prefix, numeric, exists, anything-but)", why: "Content-based routing", tip: "Up to 5 targets per rule" }
    - { id: tgt, label: "Targets", x: 660, y: 0, what: "Lambda, SQS, SNS, Step Functions, API destinations...", why: "Act on events", tip: "Input transformer reshapes payload" }
    - { id: dlq, label: "Target DLQ", x: 660, y: 130, what: "SQS queue for undelivered events", why: "Retries 24 h / 185 times then drop", tip: "Configure per target" }
    - { id: arch, label: "Archive / replay", x: 440, y: 250, what: "Store matching events and replay later", why: "Recovery and testing", tip: "Replay to the originating bus" }
  edges:
    - { from: src, to: bus, label: "events" }
    - { from: bus, to: rule, label: "match" }
    - { from: rule, to: tgt, label: "deliver" }
    - { from: rule, to: dlq, label: "failure" }
    - { from: bus, to: arch, label: "archive" }
quiz:
  - q: "A rule must trigger only when an S3 Object Created event has a key starting with images/ . What should be used?"
    type: single
    options:
      - { text: "An event pattern with a prefix match on the object key", correct: true, explain: "Event patterns support content filtering such as prefix, numeric, exists and anything-but." }
      - { text: "A Lambda function that filters in code only", correct: false, explain: "Works but wastes invocations; the rule can filter first." }
      - { text: "SNS message attributes", correct: false, explain: "Not part of EventBridge routing." }
      - { text: "Kinesis partition keys", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-patterns.html
  - q: "A target Lambda throttles and EventBridge cannot deliver. By default, what happens and how is loss avoided?"
    type: single
    options:
      - { text: "It retries for up to 24 hours and 185 times with backoff and jitter; configure a dead-letter queue to keep failed events", correct: true, explain: "Default retry policy per docs; after exhaustion the event is dropped without a DLQ." }
      - { text: "It retries forever", correct: false, explain: "Bounded by 24 h / 185 attempts." }
      - { text: "It does not retry", correct: false, explain: "Retries by default." }
      - { text: "It stores events in S3", correct: false, explain: "Not by default." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html
  - q: "After a bug fix, a team wants to re-run last week's events through the corrected rule. Which feature?"
    type: single
    options:
      - { text: "Archive and replay", correct: true, explain: "Archives store events matching a pattern for a retention period and can be replayed to the originating bus." }
      - { text: "Dead-letter queue redrive", correct: false, explain: "Only for failed deliveries." }
      - { text: "Input transformer", correct: false, explain: "Reshapes events." }
      - { text: "Schema registry", correct: false, explain: "Stores schemas." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html
  - q: "A point-to-point integration must read from an SQS queue, filter, enrich with a Lambda, and send to a Step Functions state machine with minimal code. Which feature?"
    type: single
    options:
      - { text: "EventBridge Pipes", correct: true, explain: "Pipes connect a source to a target with optional filtering and enrichment." }
      - { text: "EventBridge rule on the default bus", correct: false, explain: "Rules route events from buses, not poll queues." }
      - { text: "SNS subscription filter", correct: false, explain: "Not for queue source integration." }
      - { text: "Kinesis Firehose", correct: false, explain: "Delivery to storage, not workflow." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-pipes.html
  - q: "Choose TWO true facts about EventBridge rules."
    type: multi
    options:
      - { text: "A rule can have up to 5 targets", correct: true, explain: "Quota: targets per rule is 5 and fixed." }
      - { text: "Retry policy defaults to 24 hours and 185 attempts", correct: true, explain: "Documented default." }
      - { text: "Rules can have 50 targets", correct: false, explain: "Limit is 5." }
      - { text: "Events are retained on the bus for 14 days", correct: false, explain: "Buses do not retain; archives optionally do." }
      - { text: "S3 sends events to EventBridge with no configuration", correct: false, explain: "EventBridge notifications must be enabled on the bucket." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html
---

## 1. What it is and when to use it
Amazon EventBridge is a serverless event bus. Producers (AWS services, your apps via `PutEvents`, SaaS partners) send JSON events; rules match event patterns and route to targets. Use it for event-driven architectures, scheduled jobs, cross-account/cross-service routing and reacting to AWS state changes.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Components:** event bus (default, custom, partner), rule, event pattern, target, input transformer, archive/replay, schema registry, Pipes, Scheduler. Note: current docs distinguish the new "Custom Event Bus" (subscriber-based, retains events for replay) from "Custom Event Bus - Classic" (rules/targets); the exam still centers on classic rules and targets.
- **Quotas (Classic rules):** 5 targets per rule; 300 rules per bus in most Regions; event pattern size 2,048 characters; `PutEvents` up to 100 entries per request (Custom Event Bus quotas page) and throttled per Region.
- **Retry policy (per target):** default 24 hours and up to 185 attempts, exponential backoff with jitter; configurable `MaximumEventAgeInSeconds` and `MaximumRetryAttempts`; then dropped unless a DLQ (SQS) is set.
- **Patterns:** exact match, prefix, numeric ranges, `exists`, `anything-but` (suffix, wildcard, `$or` also exist [unverified]).
- **Pricing:** per million custom events published; AWS-service events on the default bus are free [unverified]; extra for archive, replay, Pipes requests, API destinations, Scheduler invocations.

## 3. Architecture and integration patterns
- S3 -> EventBridge (enable bucket EventBridge notifications) -> rules -> Lambda/SQS FIFO/Step Functions.
- Schedule rules/Scheduler (cron, rate) replace cron servers: invoke Lambda periodically.
- Cross-account: bus resource policy allows other accounts to send; forward to target bus.
- Pipes: SQS/Kinesis/DynamoDB Streams source -> filter -> enrich (Lambda, API) -> target.
- API destinations send events to any HTTP endpoint with connection auth and rate limits.
- Input transformer, `InputPath`, constant input customize what targets receive.

## 4. Exam focus
- "react to AWS service state change (EC2 stopped, CodePipeline failed)" -> EventBridge rule
- "route by event content" -> event pattern
- "schedule/cron" -> EventBridge Scheduler or scheduled rule
- "SaaS partner events" -> partner event source
- "replay past events" -> archive and replay
- "source to target with enrichment" -> Pipes
- "send to third-party HTTP API with retries/rate control" -> API destination
**EventBridge vs SNS:** EventBridge = content-based routing, many AWS/SaaS sources, schema, archive; SNS = high-fan-out push pub/sub, SMS/email, filter on attributes. **vs SQS:** buses push, queues buffer.
**Traps:** a rule has max 5 targets (use SNS or multiple rules for more); failed events are dropped after retries unless DLQ; S3 to EventBridge needs enabling; ordering is not guaranteed; at-least-once delivery.

## 5. Security, governance, cost, and performance
- IAM role per target, resource policies for cross-account, KMS encryption of events, CloudTrail for management events.
- Filter in the pattern, not in code; use DLQs and monitor FailedInvocations, ThrottledRules.
- Cost scales with custom events; avoid chatty publishers; batch PutEvents.

## 6. Diagram
Shows sources into a bus, rule pattern matching, targets with DLQ, and the archive/replay branch.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html , eb-event-bus.html , eb-event-patterns.html
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html , eb-archive.html , eb-pipes.html , eb-quota.html
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html (S3 events to EventBridge)
