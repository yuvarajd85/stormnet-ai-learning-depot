---
id: svc-aws-step-functions
kind: service
domain: services
title: "AWS Step Functions for developers"
tasks: ["1.1"]
skills: []
services: ["AWS Step Functions"]
sources:
  - https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/integrate-optimized.html
diagram:
  nodes:
    - { id: start, label: "StartExecution", x: 0, y: 100, what: "API Gateway, EventBridge, SDK, another workflow", why: "Begins a run", tip: "Standard has exactly-once semantic; Express at-least-once" }
    - { id: task, label: "Task state", x: 220, y: 100, what: "Calls Lambda or 200+ AWS services via SDK integrations", why: "Does work", tip: ".sync waits for job; .waitForTaskToken waits for callback" }
    - { id: choice, label: "Choice / Parallel / Map", x: 440, y: 0, what: "Branching, fan-out, iterate arrays", why: "Control flow", tip: "Distributed Map up to 10,000 parallel children" }
    - { id: retry, label: "Retry + Catch", x: 440, y: 200, what: "Backoff retries and fallback states", why: "Fault tolerance in the workflow, not in code", tip: "States.ALL wildcard; must be alone in a Catcher" }
    - { id: end, label: "Succeed / Fail", x: 660, y: 100, what: "Terminal states", why: "Ends execution", tip: "Standard history kept 90 days after close" }
  edges:
    - { from: start, to: task, label: "input JSON" }
    - { from: task, to: choice, label: "output" }
    - { from: task, to: retry, label: "error" }
    - { from: choice, to: end, label: "done" }
    - { from: retry, to: end, label: "fallback" }
quiz:
  - q: "A workflow includes a payment charge that must not run twice and may wait days for human approval. Which workflow type and integration?"
    type: single
    options:
      - { text: "Standard workflow with the waitForTaskToken (callback) pattern", correct: true, explain: "Standard runs up to one year with exactly-once semantics; callback pauses until a task token is returned." }
      - { text: "Express workflow with Request Response", correct: false, explain: "Express is max 5 minutes and at-least-once." }
      - { text: "Lambda function with sleep loop", correct: false, explain: "Lambda max is 15 minutes." }
      - { text: "SQS delay queue", correct: false, explain: "Max delay is 15 minutes and no approval workflow." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html
  - q: "A Task state calling a flaky API should retry 3 times with doubling intervals and then route to a cleanup state. What is used?"
    type: single
    options:
      - { text: "Retry (IntervalSeconds, BackoffRate, MaxAttempts) and Catch in the state definition", correct: true, explain: "Retriers and catchers are available on Task, Parallel and Map states." }
      - { text: "A Lambda DLQ", correct: false, explain: "Not part of a Step Functions task error handling." }
      - { text: "EventBridge DLQ", correct: false, explain: "Unrelated." }
      - { text: "Increase the SQS visibility timeout", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html
  - q: "Process 5 million S3 objects in parallel with up to thousands of concurrent child executions. Which feature?"
    type: single
    options:
      - { text: "Distributed Map state", correct: true, explain: "Distributed mode runs each iteration as a child workflow execution with up to 10,000 parallel children." }
      - { text: "Inline Map state", correct: false, explain: "Inline supports up to 40 concurrent iterations and shares execution history." }
      - { text: "Parallel state", correct: false, explain: "Fixed branches, not dynamic datasets." }
      - { text: "Choice state", correct: false, explain: "Branching only." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
  - q: "A high-volume streaming ingest transformation runs under 1 minute per item and is idempotent. Which type is the best fit and why?"
    type: single
    options:
      - { text: "Express workflow; high-rate short idempotent work, billed by executions and duration", correct: true, explain: "Express suits high-volume event processing up to 5 minutes using an at-least-once model." }
      - { text: "Standard workflow because it is cheaper per transition at high rates", correct: false, explain: "Standard bills per state transition and is built for long-running, auditable runs." }
      - { text: "Neither can be used for streaming", correct: false, explain: "Express is designed for streaming data processing." }
      - { text: "Lambda with 24 hour timeout", correct: false, explain: "Max 15 minutes." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html
  - q: "Choose TWO true statements about Step Functions quotas."
    type: multi
    options:
      - { text: "Input/output of a state is limited to 256 KiB", correct: true, explain: "Documented task/state/execution payload quota." }
      - { text: "Standard executions can run up to one year", correct: true, explain: "Maximum execution time for Standard." }
      - { text: "Express executions can run for 1 hour", correct: false, explain: "Maximum is 5 minutes." }
      - { text: "Payload limit is 6 MB", correct: false, explain: "That is Lambda; Step Functions is 256 KiB." }
      - { text: "Standard history limit is unlimited", correct: false, explain: "Standard history is capped at 25,000 events." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html
---

## 1. What it is and when to use it
AWS Step Functions is a serverless workflow orchestrator. You define a state machine in Amazon States Language (JSON) with states (Task, Choice, Parallel, Map, Wait, Pass, Succeed, Fail). It handles state, retries, error handling and visibility so your Lambda functions stay small and stateless.

## 2. Key concepts, limits, quotas, pricing dimensions
| | Standard | Express |
|---|---|---|
| Max duration | 1 year | 5 minutes |
| Semantics | exactly-once (non-idempotent safe) | at-least-once (idempotent) |
| History | up to 25,000 events; kept 90 days after close; visible in console/API | CloudWatch Logs only |
| Billing | per state transition | executions + duration + memory |
| Integration patterns | Request Response, .sync, .waitForTaskToken | Request Response only |
| Start rate (N. Virginia) | 300/s refill, bucket 1,300 | 6,000/s |
- Type is immutable after creation. Payload 256 KiB per state.
- Integrations: optimized (Lambda, SQS, SNS, DynamoDB, ECS, Glue, Bedrock...) and AWS SDK integrations for 200+ services.
- Patterns: Request Response (continue after HTTP response), Run a Job `.sync` (wait for completion), Callback `.waitForTaskToken` (wait for external token; SDK integrations support it on Standard).
- Map: Inline (up to 40 concurrent) vs Distributed (up to 10,000 child executions, S3/CSV/JSON datasets). Parallel runs fixed branches. Choice evaluates conditions. Wait delays.
- Error names: `States.ALL`, `States.Timeout`, `States.TaskFailed`, `States.DataLimitExceeded`, Lambda service errors.

## 3. Architecture and integration patterns
- API Gateway/EventBridge -> Step Functions (start) -> Lambda/SQS/DynamoDB/Bedrock tasks.
- Saga/compensation with Catch routing to undo states.
- Human approval: `.waitForTaskToken` posts a token to SQS/SNS; approver calls `SendTaskSuccess`/`SendTaskFailure`.
- Replace Lambda-calls-Lambda chains and polling loops with a state machine; use `TimeoutSeconds` and `HeartbeatSeconds` on tasks.
- Synchronous Express via API Gateway for request/response orchestration (<5 min).

## 4. Exam focus
- "orchestrate multiple Lambdas, branching, retries, visual" -> Step Functions
- "wait for human/callback" -> `.waitForTaskToken` (Standard)
- "long-running, up to a year, auditable" -> Standard
- "high rate, short, idempotent" -> Express
- "process large dataset in parallel from S3" -> Distributed Map
- "retry with backoff on specific errors" -> Retry (ErrorEquals, IntervalSeconds, BackoffRate, MaxAttempts)
- "fallback on failure" -> Catch
**Step Functions vs Lambda:** Lambda = a unit of code (15 min); Step Functions = coordination across steps. **vs SQS/SNS/EventBridge:** those move messages; Step Functions manages workflow state.
**Traps:** 256 KiB payload (store large data in S3 and pass references); Express has no exactly-once and no .sync/.waitForTaskToken; workflow type cannot change; catchers do not cover top-level execution failures; `States.ALL` must stand alone in its Catcher.

## 5. Security, governance, cost, and performance
- Execution role per state machine with least privilege to integrated services; resource policies for invoking.
- Log to CloudWatch Logs (needed to see Express history); X-Ray tracing.
- Cost: minimize state transitions in Standard; use Express for high volume.
- Use JSONata or intrinsic functions to reduce Pass/Lambda glue states.

## 6. Diagram
Shows start, Task with SDK integration, control-flow states, and the Retry/Catch error path to terminal states.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html , choosing-workflow-type.html
- https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html , connect-to-resource.html , state-map.html
- https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html , integrate-optimized.html
