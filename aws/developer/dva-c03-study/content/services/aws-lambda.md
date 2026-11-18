---
id: svc-aws-lambda
kind: service
domain: services
title: "AWS Lambda for developers"
tasks: ["1.1", "1.2"]
skills: []
services: ["AWS Lambda"]
sources:
  - https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html
  - https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-sync.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-async.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html
  - https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html
  - https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-parameters.html
  - https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html
  - https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
  - https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html
  - https://docs.aws.amazon.com/lambda/latest/dg/chapter-layers.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
diagram:
  nodes:
    - { id: sync, label: "Synchronous caller", x: 0, y: 0, what: "API Gateway, ALB, SDK Invoke", why: "Needs result now", tip: "Caller handles retries; 6 MB payload" }
    - { id: async, label: "Asynchronous caller", x: 0, y: 130, what: "S3, SNS, EventBridge, Event invoke", why: "Fire and forget", tip: "Internal queue; 202; 1 MB payload; retries twice" }
    - { id: poll, label: "Event source mapping", x: 0, y: 260, what: "Lambda polls SQS, Kinesis, DynamoDB Streams", why: "Batches records", tip: "Free of caller code; you configure batch/failure" }
    - { id: env, label: "Execution environment", x: 260, y: 130, what: "Init (outside handler) then Invoke; reused when warm", why: "Cold start = init time", tip: "Create clients outside the handler" }
    - { id: fn, label: "Function (code + config)", x: 520, y: 130, what: "Memory 128-10,240 MB, timeout up to 900 s, layers, env vars", why: "What you author", tip: "CPU scales with memory" }
    - { id: dest, label: "Destinations / DLQ", x: 780, y: 130, what: "On-success/on-failure targets for async", why: "Chain and capture failures", tip: "Not for sync or ESM" }
  edges:
    - { from: sync, to: env, label: "RequestResponse" }
    - { from: async, to: env, label: "Event" }
    - { from: poll, to: env, label: "batch" }
    - { from: env, to: fn, label: "runs" }
    - { from: fn, to: dest, label: "result" }
quiz:
  - q: "A function takes 4 minutes and is called by API Gateway. Users see 504 errors. What is the cause and best fix?"
    type: single
    options:
      - { text: "API Gateway integration timeout is 29 seconds by default; return 202 and process asynchronously", correct: true, explain: "REST API integration timeout range is 50 ms to 29 s; long work should be decoupled via async invocation or a queue." }
      - { text: "Lambda max timeout is 60 seconds", correct: false, explain: "Lambda max timeout is 900 seconds (15 minutes)." }
      - { text: "Memory is too low", correct: false, explain: "Memory does not cause gateway timeouts." }
      - { text: "Synchronous payload exceeded 6 MB", correct: false, explain: "The symptom is a timeout, not a payload error." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
  - q: "An S3 upload triggers a Lambda asynchronously, and the function throws on one object. What does Lambda do by default?"
    type: single
    options:
      - { text: "Retries the event up to two more times, then discards it unless a DLQ or on-failure destination is set", correct: true, explain: "Async invocation retries function errors twice by default; failed events go to the configured DLQ/destination." }
      - { text: "Returns the error to S3, which retries forever", correct: false, explain: "Async callers get 202; Lambda owns the retries." }
      - { text: "Retries indefinitely until it succeeds", correct: false, explain: "Retries are bounded by attempts and event age." }
      - { text: "Never retries", correct: false, explain: "It retries twice by default." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html
  - q: "A new function must not be able to consume more than 50 concurrent executions so it cannot overload an RDS database. Which feature?"
    type: single
    options:
      - { text: "Reserved concurrency set to 50", correct: true, explain: "Reserved concurrency is both the maximum and a guaranteed amount; no extra charge." }
      - { text: "Provisioned concurrency set to 50", correct: false, explain: "Provisioned concurrency pre-warms and does not cap total concurrency at 50." }
      - { text: "Timeout of 50 seconds", correct: false, explain: "Timeout is duration, not concurrency." }
      - { text: "Layer limit", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html
  - q: "Choose TWO quotas that are correct for AWS Lambda."
    type: multi
    options:
      - { text: "Synchronous request and response payloads are 6 MB each", correct: true, explain: "Quota table lists 6 MB for sync request/response." }
      - { text: "Asynchronous invocation payload is 1 MB", correct: true, explain: "Quota table lists 1 MB for asynchronous payloads." }
      - { text: "Timeout up to 60 minutes for all functions", correct: false, explain: "Standard maximum is 900 seconds." }
      - { text: "Up to 10 layers per function", correct: false, explain: "The limit is 5 layers." }
      - { text: "Environment variables up to 64 KB", correct: false, explain: "The limit is 4 KB total." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html
  - q: "A Java function has a 6-second cold start. The team wants lower startup latency without paying for always-on environments. What is the best option?"
    type: single
    options:
      - { text: "Enable Lambda SnapStart", correct: true, explain: "SnapStart resumes from a cached snapshot of the initialized environment; supported for Java 11+, Python 3.12+, .NET 8+." }
      - { text: "Add reserved concurrency", correct: false, explain: "Reserved concurrency does not remove cold starts." }
      - { text: "Move to a layer", correct: false, explain: "Layers do not reduce init time by themselves." }
      - { text: "Increase the timeout", correct: false, explain: "Timeout does not influence startup." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
  - q: "A Kinesis-triggered function falls behind and IteratorAge rises, but the function is healthy and shards are few. Which setting increases parallelism?"
    type: single
    options:
      - { text: "ParallelizationFactor up to 10 on the event source mapping", correct: true, explain: "It lets multiple concurrent batches process one shard while keeping per-partition-key order." }
      - { text: "Layers", correct: false, explain: "No effect on throughput." }
      - { text: "Raise the SQS batch window", correct: false, explain: "Not a Kinesis setting." }
      - { text: "Use async invocation", correct: false, explain: "Streams are polled by the ESM." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html
---

## 1. What it is and when to use it
AWS Lambda is serverless compute: you upload code, Lambda provisions execution environments, scales them, and bills per request and duration. Use it for event-driven glue, APIs behind API Gateway, queue/stream processors and short tasks (up to 15 minutes). Do not use it for long-running, stateful or very-large-memory jobs (use ECS/Fargate, EC2, Batch).

## 2. Key concepts, limits, quotas, pricing dimensions
| Item | Value |
|---|---|
| Timeout | max 900 s (15 min) |
| Memory | 128 to 10,240 MB; CPU proportional; 1,769 MB = 1 vCPU |
| Concurrency | 1,000 per Region account default (soft); scaling up to 1,000 new environments per 10 s per function |
| Payload | 6 MB sync request and response; 1 MB async; 200 MB streamed response |
| Env variables | 4 KB total |
| Layers | 5 per function (.zip only) |
| Package | 50 MB zipped (API/SDK), 250 MB unzipped incl. layers; container image 10 GB |
| /tmp | 512 to 10,240 MB |
| Code storage | 300 GB per Region (soft: not increasable, use S3) |

- **Execution lifecycle:** Init (extensions, runtime, code outside handler) -> Invoke -> Shutdown. Cold start = Init for a new environment; warm environments reuse globals and `/tmp`.
- **Invocation types:** synchronous (`RequestResponse`), asynchronous (`Event`, 202), event source mapping (Lambda polls).
- **Concurrency controls:** reserved (cap + guarantee, free) vs provisioned (pre-initialized, billed). Throttled sync calls get 429 `TooManyRequestsException`.
- **Versions/aliases:** immutable versions, aliases with weighted traffic shifting, used by CodeDeploy for canary/linear deployments.
- **Pricing:** requests + GB-seconds + provisioned concurrency + ephemeral storage > 512 MB; ARM64 is cheaper per GB-second.

## 3. Architecture and integration patterns
- API Gateway/ALB/Function URL -> Lambda (sync); S3/SNS/EventBridge -> Lambda (async).
- SQS/Kinesis/DynamoDB Streams -> ESM -> Lambda: batch size, batching window (SQS standard up to 5 min), filters, `ReportBatchItemFailures`, bisect on error, max retry/record age, on-failure destination.
- Async outputs: destinations on success/failure to SQS, SNS, Lambda, EventBridge (S3 on failure); legacy DLQ is standard SQS/SNS only.
- VPC access via Hyperplane ENIs; NAT gateway or VPC endpoints for outbound.
- Orchestrate multi-step logic in Step Functions rather than chaining Lambdas synchronously.
- Reuse SDK clients outside the handler; use RDS Proxy for relational connection pooling; Powertools for idempotency.

## 4. Exam focus
**Signal keywords**
- "run code without servers, event triggered" -> Lambda
- "cold start" -> provisioned concurrency, SnapStart (Java/Python/.NET), smaller package, init outside handler
- "limit concurrent executions to protect a database" -> reserved concurrency (or SQS ESM max concurrency)
- "more CPU" -> more memory
- "share code/dependencies" -> layers
- "process failures later" -> async destinations/DLQ
- "ordered shard processing stuck" -> stream ESM retry/bisect/age/destination
- "task longer than 15 minutes" -> Step Functions, ECS/Fargate, Batch

**Sync vs async vs ESM**
| | Sync | Async | ESM |
|---|---|---|---|
| Who calls | client | service/client (Event) | Lambda poller |
| Retry owner | caller | Lambda (2 retries) | Lambda per source rules |
| Failure capture | caller | DLQ/destinations | queue DLQ / ESM on-failure destination |
| Payload | 6 MB | 1 MB | batch of records |

**Traps:** DLQ for SQS goes on the queue; destinations only for async; reserved concurrency set to 0 throttles everything; provisioned concurrency incurs cost; you cannot exceed 15 minutes; a VPC function has no internet without NAT; layers unsupported for container images; at-least-once means idempotency.

## 5. Security, governance, cost, and performance
- Execution role (what the function can do) vs resource-based policy (who can invoke).
- KMS-encrypted env vars; Secrets Manager for credentials.
- Right-size memory, use ARM64, avoid long waits (pay for idle), batch records.
- Observability: CloudWatch Logs/metrics (Errors, Throttles, ConcurrentExecutions, IteratorAge), X-Ray.
- Deploy safely with aliases and weighted routing; SAM/CDK for IaC.

## 6. Diagram
Shows the three invocation paths (sync, async, event source mapping) into an execution environment and the destinations for async results.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html (quotas)
- https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html (concurrency)
- https://docs.aws.amazon.com/lambda/latest/dg/invocation-sync.html , invocation-async.html , invocation-retries.html (invocation models)
- https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html (destinations/DLQ)
- https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html , with-sqs.html , services-sqs-parameters.html , with-kinesis.html (ESM)
- https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html (SnapStart)
- https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html , chapter-layers.html
