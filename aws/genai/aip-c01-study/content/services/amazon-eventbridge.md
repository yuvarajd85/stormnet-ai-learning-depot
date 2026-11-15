---
id: svc-amazon-eventbridge
kind: service
domain: services
title: "Amazon EventBridge for event-driven GenAI"
tasks: ["2.3"]
skills: []
services: ["Amazon EventBridge"]
sources:
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html
  - https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-pipes.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-eventbridge.html
  - https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/workflow-orchestration-agents.html
quiz:
  - q: "A company wants existing order, ticket and CRM systems to trigger a GenAI summarisation pipeline without tight coupling, with one event fanning out to several consumers (Lambda, Step Functions, an audit queue). Which service is the best router?"
    type: single
    options:
      - { text: "Amazon EventBridge event bus with rules and targets", correct: true, explain: "Event buses route events from many sources to many targets with filtering and optional transformation." }
      - { text: "EventBridge Pipes", correct: false, explain: "Pipes are point-to-point: one source to one target with filter/enrichment." }
      - { text: "Amazon SQS standard queue", correct: false, explain: "A queue is consumed by competing consumers; it does not fan out one event to many independent targets." }
      - { text: "Step Functions Express workflow", correct: false, explain: "An orchestrator, not an event router." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html
  - q: "A Bedrock model customization job and a batch inference job finish at unpredictable times. The team must start a validation workflow when a job completes without polling Get APIs. What should they do?"
    type: single
    options:
      - { text: "Create an EventBridge rule on Bedrock job state change events that targets Step Functions or Lambda", correct: true, explain: "Bedrock emits state-change events for model customization and batch inference jobs to EventBridge (best effort, near real time), avoiding polling and API rate limits." }
      - { text: "Poll GetModelCustomizationJob every second from Lambda", correct: false, explain: "Polling wastes compute and can hit API rate limits; events are the documented alternative." }
      - { text: "Use SNS to subscribe to the Bedrock console", correct: false, explain: "No such subscription; job events come through EventBridge." }
      - { text: "Use CloudFront signed URLs", correct: false, explain: "Irrelevant to job notifications." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-eventbridge.html
  - q: "A rule target (Lambda) is intermittently unavailable and events must not be lost. Which statements are correct for the Classic event bus rules? Choose TWO."
    type: multi
    options:
      - { text: "By default EventBridge retries for 24 hours and up to 185 times with exponential backoff and jitter", correct: true, explain: "Documented default retry policy, configurable per target." }
      - { text: "Attach a dead-letter queue to the target; it must be a standard SQS queue in the same Region as the rule", correct: true, explain: "DLQs are standard SQS queues only (no FIFO) and must be in the rule's Region." }
      - { text: "Failed events are automatically archived forever", correct: false, explain: "After retries are exhausted the event is dropped unless a DLQ is configured." }
      - { text: "A FIFO queue can be used as the DLQ", correct: false, explain: "FIFO queues are not supported for EventBridge DLQs." }
      - { text: "Permission errors are retried for 24 hours", correct: false, explain: "Errors such as missing permissions or a nonexistent target go straight to the DLQ with no retries." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html
  - q: "An SQS queue of customer messages must be filtered, enriched with data from an API destination, and delivered to one Step Functions state machine. Minimal code is desired. Which feature?"
    type: single
    options:
      - { text: "EventBridge Pipes (source SQS, filter, API destination enrichment, Step Functions target)", correct: true, explain: "Pipes are point-to-point with optional filtering and enrichment, and the docs give this exact SQS -> API destination -> Step Functions example." }
      - { text: "EventBridge Scheduler", correct: false, explain: "Scheduler invokes targets on a schedule." }
      - { text: "Custom event bus with five rules", correct: false, explain: "Buses are many-to-many routers; they do not poll SQS as a source or enrich." }
      - { text: "Schema registry", correct: false, explain: "Stores event schemas, no delivery." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-pipes.html
  - q: "A nightly job must invoke a Bedrock-backed Lambda at 02:00 and also one-time follow-ups at specific timestamps, with retry limits for failed invocations. Which EventBridge capability fits?"
    type: single
    options:
      - { text: "EventBridge Scheduler (cron, rate and one-time schedules, retry limits, retention for failed invocations)", correct: true, explain: "Scheduler supports recurring and one-time schedules, flexible windows and retry/retention settings." }
      - { text: "EventBridge Pipes", correct: false, explain: "Pipes need an event source." }
      - { text: "API destinations", correct: false, explain: "Outbound HTTP targets, not a scheduler." }
      - { text: "Archive and replay", correct: false, explain: "Replays past events; not a scheduler." }
    source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html
---

## 1. What it is and when to use it
EventBridge is the serverless event router for loosely coupled GenAI integrations: SaaS and internal application events trigger inference pipelines, Bedrock job completion events trigger downstream workflows, and schedules drive recurring batch inference or evaluation. It has event buses (many-to-many), Pipes (point-to-point with enrichment) and Scheduler.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Two buses** in current docs: *Custom Event Bus* (new; subscribers, retention 1-365 days, ordered delivery, replay) and *Custom Event Bus - Classic* (rules + targets). New apps are advised to start with the Custom Event Bus.
- **Classic**: up to 5 targets per rule; rules per bus 300 in most Regions (adjustable); PutEvents and invocation throttles are Regional and adjustable; rules containing wildcards 30 per bus.
- **Retry**: default 24 hours and 185 attempts with backoff and jitter; per-target retry policy. **DLQ**: standard SQS in the same Region; not FIFO; no-retry errors (missing permissions, target not found) go straight to the DLQ.
- **Custom Event Bus fixed limits**: `PutEvents` up to 100 entries per call; `MaxRetryAttempts` 0-185 (default 5); `MaxEventAgeInSeconds` 60-86,400 (default 300); Lambda/Step Functions/API Gateway target invocation timeout 1-30 s (default 30); batch up to 500.
- **API destinations**: default 300 invocations per second per destination; throttled invocations are delayed.
- **Pipes**: source -> optional filter -> optional enrichment -> target; billed only for events matching the filter.
- **Scheduler**: cron/rate/one-time, flexible windows, retry limits.
- **Bedrock events**: model customization and batch inference state changes, best-effort, no cost to receive.

## 3. Architecture and integration patterns
- **Event-driven enhancement**: app emits `OrderCreated` -> bus rule -> Step Functions workflow that calls Bedrock -> result event back to the bus.
- **Job completion**: Bedrock state-change event -> rule -> Lambda/Step Functions to evaluate or deploy the custom model.
- **Ingestion**: S3 object events (via EventBridge) -> Lambda chunking -> Knowledge Base sync.
- **Pipes**: SQS -> filter -> enrichment (Lambda/API destination) -> Step Functions.
- **Agents**: the AWS agentic-patterns guide lists EventBridge or Step Functions for workflow composition.

## 4. Exam focus
**Signal keywords -> answer**
- "decouple", "fan out to many consumers", "SaaS events" -> event bus + rules
- "point-to-point with enrichment/filter" -> Pipes
- "cron / one-time schedule" -> Scheduler
- "job state change notification" (Bedrock) -> EventBridge rule
- "no event lost" -> target DLQ (SQS standard) + retry policy

| X vs Y | Choose X | Choose Y |
|---|---|---|
| EventBridge vs SNS | Content-based filtering across many sources, SaaS/AWS events, replay | Simple high-fanout pub/sub push to subscribers |
| EventBridge vs SQS | Route and filter to multiple targets | Buffer and rate-limit one consumer group |
| Bus vs Pipes | Many-to-many | One source to one target, enrichment |

**Traps**: EventBridge is not a buffer for rate-limited model calls (put SQS in front); DLQ cannot be FIFO; Bedrock events are best-effort (do not rely on them as the only completion signal for critical flows); Step Functions/Lambda/API Gateway targets have a 30 s max invocation timeout on the new bus.

## 5. Security, governance, cost, and performance
- Resource policies on bus and DLQ (`events.amazonaws.com` with `aws:SourceArn`), cross-account/Region delivery needs explicit permission.
- Pay per event published/matched; filtered Pipes events only.
- Monitor `InvocationsSentToDLQ` and `InvocationsFailedToBeSentToDLQ`.

## 6. Diagram
No diagram: routing semantics are simple and best learned from the decision tables above.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html (buses, Pipes, Scheduler)
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html (quotas and fixed limits)
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html (default retries)
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html (DLQ)
- https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-pipes.html (Pipes)
- https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-eventbridge.html (Bedrock job events)
- https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/workflow-orchestration-agents.html (agent orchestration with EventBridge/Step Functions)
