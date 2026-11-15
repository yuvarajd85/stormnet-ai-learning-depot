---
id: svc-aws-lambda
kind: service
domain: services
title: "AWS Lambda for GenAI workloads"
tasks: ["1.2", "1.3", "1.5", "2.1", "2.2", "2.3", "2.4", "2.5"]
skills: []
services: ["AWS Lambda"]
sources:
  - https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html
  - https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html
  - https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html
  - https://docs.aws.amazon.com/lambda/latest/dg/config-rs-write-functions.html
  - https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html
  - https://docs.aws.amazon.com/lambda/latest/dg/invocation-async.html
  - https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html
  - https://aws.amazon.com/blogs/compute/designing-serverless-integration-patterns-for-large-language-models-llms/
  - https://aws.amazon.com/blogs/containers/deploying-model-context-protocol-mcp-servers-on-amazon-ecs/
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "Browser or app", why: "Needs tokens as they are generated", tip: "Streaming improves time to first byte, not total time" }
    - { id: entry, label: "Function URL or API Gateway (STREAM)", x: 220, y: 0, what: "HTTP entry that supports response streaming", why: "Avoid buffered 6 MB / 29 s limits", tip: "Function URLs do not stream inside a VPC" }
    - { id: fn, label: "Lambda (RESPONSE_STREAM)", x: 440, y: 0, what: "Node.js handler wrapped in awslambda.streamifyResponse", why: "Pipes Bedrock chunks to the client", tip: "Set read_timeout below the function timeout" }
    - { id: br, label: "Bedrock InvokeModelWithResponseStream", x: 660, y: 0, what: "Streaming inference API", why: "Incremental tokens", tip: "Billed for full function duration even if client drops" }
  edges:
    - { from: client, to: entry, label: "HTTPS" }
    - { from: entry, to: fn, label: "InvokeWithResponseStream" }
    - { from: fn, to: br, label: "SDK call" }
quiz:
  - q: "A chatbot Lambda calls a Bedrock model that sometimes takes 90 seconds. The function times out at the default setting. What must change at minimum for the call to succeed?"
    type: single
    options:
      - { text: "Raise the function timeout above the model latency and ensure the SDK read timeout is also long enough", correct: true, explain: "Lambda default timeout is 3 seconds (max 900), and the Boto3 default read timeout is 60 seconds, so both must be set for long generations (or use streaming)." }
      - { text: "Only raise the function memory", correct: false, explain: "Memory scales CPU but does not change the timeout." }
      - { text: "Switch to asynchronous invocation, which has no timeout", correct: false, explain: "Async invocation still runs under the function timeout (max 900 s)." }
      - { text: "Add provisioned concurrency", correct: false, explain: "Provisioned concurrency removes cold starts, it does not extend duration." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html
  - q: "Which constraints apply to Lambda response streaming? Choose TWO."
    type: multi
    options:
      - { text: "Native support is documented for Node.js managed runtimes; other languages use a custom runtime or the Lambda Web Adapter", correct: true, explain: "The streaming docs list Node.js managed runtimes and point to custom runtimes/Lambda Web Adapter for others such as Python." }
      - { text: "Streamed responses can reach 200 MB, with the first 6 MB uncapped and a 2 MBps cap after that", correct: true, explain: "Quota table: 200 MB per streamed response; bandwidth uncapped for first 6 MB, then 2 MBps." }
      - { text: "Function URLs support response streaming inside a VPC", correct: false, explain: "Function URLs do not support streaming in a VPC; use InvokeWithResponseStream through an interface endpoint for Lambda." }
      - { text: "A dropped client connection stops billing immediately", correct: false, explain: "Streamed responses are not interrupted when the client disconnects and you are billed for the full duration." }
      - { text: "Streaming raises the function timeout above 900 seconds", correct: false, explain: "Timeout max remains 900 seconds for standard functions." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html
  - q: "A team hosts a stateless MCP server (tool endpoints for an agent) with bursty, unpredictable traffic and few dependencies. Which hosting choice does AWS guidance favour?"
    type: single
    options:
      - { text: "AWS Lambda, because it fits lightweight stateless tool endpoints with bursty traffic", correct: true, explain: "The AWS containers blog lists Lambda for stateless, bursty, minimal-dependency tool endpoints; Streamable HTTP can run in stateless mode." }
      - { text: "ECS on Fargate, because Lambda cannot serve HTTP", correct: false, explain: "Lambda can serve HTTP via function URL or API Gateway; Fargate is preferred for long-lived, session-heavy or streaming servers." }
      - { text: "An EC2 instance behind an NLB", correct: false, explain: "Not needed for stateless bursty tools; adds management overhead." }
      - { text: "Step Functions Express workflow", correct: false, explain: "Step Functions orchestrates; it does not host an MCP server." }
    source: https://aws.amazon.com/blogs/containers/deploying-model-context-protocol-mcp-servers-on-amazon-ecs/
  - q: "A Lambda function that calls Bedrock is throttled during traffic peaks, starving other functions in the account. Which control caps this function and protects others?"
    type: single
    options:
      - { text: "Reserved concurrency on the function", correct: true, explain: "Reserved concurrency sets the max (and guarantees the min) concurrency for a function so it cannot consume the unreserved pool; no extra charge." }
      - { text: "Provisioned concurrency", correct: false, explain: "It pre-initialises environments to reduce cold starts and costs extra; it is not the isolation control." }
      - { text: "Increase memory", correct: false, explain: "Does not govern concurrency." }
      - { text: "Lambda layers", correct: false, explain: "Layers package code and have no effect on concurrency." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html
  - q: "Lambda consumes from an SQS queue and calls a Bedrock model with strict tokens-per-minute quota. How do you limit invocation rate without throttling the whole account?"
    type: single
    options:
      - { text: "Set maximum concurrency on the SQS event source mapping (and keep reserved concurrency at or above it)", correct: true, explain: "Max concurrency (2 to 1,000) limits concurrent invokes per event source; do not set it higher than the function's reserved concurrency or messages may be throttled." }
      - { text: "Lower the queue message retention", correct: false, explain: "Retention only controls how long messages are kept." }
      - { text: "Disable long polling", correct: false, explain: "Polling mode does not bound invocation concurrency." }
      - { text: "Use a FIFO queue without message groups", correct: false, explain: "FIFO ordering is not a rate control, and FIFO requires MessageGroupId." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html
  - q: "A synchronous API invokes a Lambda that returns a 12 MB generated report in the response body. What is the issue and a documented fix? Choose TWO."
    type: multi
    options:
      - { text: "Buffered synchronous responses are limited to 6 MB", correct: true, explain: "Invocation payload quota: 6 MB each for synchronous request and response." }
      - { text: "Use response streaming (up to 200 MB) or write the report to S3 and return a link", correct: true, explain: "Streamed responses allow up to 200 MB; returning an S3 reference avoids the payload limit altogether." }
      - { text: "Asynchronous invocation raises the response limit to 100 MB", correct: false, explain: "Async payload is 1 MB." }
      - { text: "Raise the limit via Service Quotas", correct: false, explain: "Payload size is a fixed function quota." }
      - { text: "Increase /tmp storage", correct: false, explain: "Ephemeral storage does not change payload limits." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html
---

## 1. What it is and when to use it
Lambda is the glue compute in GenAI stacks: webhook handlers, pre/post-processing, chunking and embedding batches, tool functions for agents, stateless MCP servers, and on-demand Bedrock invocation. It is event-driven and scales per request, but it is bounded by duration (900 s), synchronous payload size (6 MB) and idle-wait cost, which shapes how you call slow foundation models.

## 2. Key concepts, limits, quotas, pricing dimensions
| Item | Value (per docs) |
|---|---|
| Timeout | default 3 s, max 900 s (15 min) |
| Memory | 128 to 10,240 MB; 1,769 MB ~ 1 vCPU |
| Sync payload | 6 MB request and response |
| Async payload | 1 MB |
| Streamed response | up to 200 MB; first 6 MB uncapped, then 2 MBps |
| Concurrency | 1,000 per Region default; RPS limit = 10 x concurrency |
| Scaling | 1,000 new execution environments per function every 10 s |
| /tmp | 512 to 10,240 MB |
| Container image | 10 GB uncompressed |
| Deployment zip | 50 MB zipped, 250 MB unzipped |

- **Reserved concurrency**: max and min for a function, free, carves it out of the pool. **Provisioned concurrency**: pre-initialised environments (cold start fix), extra charge.
- **Invoke modes**: `BUFFERED` (default) vs `RESPONSE_STREAM` via `InvokeWithResponseStream`, Function URLs, or API Gateway REST proxy streaming.
- **Async invoke** (`InvocationType=Event`) queues the event and returns 202.
- Pricing dimensions: requests, GB-seconds (duration x memory), provisioned concurrency, streaming bytes `[unverified: streaming charge details]`.

## 3. Architecture and integration patterns
- **Direct Bedrock call**: set Lambda timeout above model latency; Boto3 default read timeout is 60 s, so set `read_timeout` lower than the function timeout and prefer streaming for long generations.
- **Streaming chat**: Node.js handler wrapped in `awslambda.streamifyResponse`, using `pipeline()` to write chunks; entry via Function URL (not in VPC) or API Gateway REST `STREAM` mode.
- **VPC streaming**: call `InvokeWithResponseStream` with an interface VPC endpoint for Lambda.
- **Async GenAI**: API Gateway -> SQS -> Lambda (max concurrency, `ReportBatchItemFailures`, DLQ on source queue) -> Bedrock -> result store.
- **Orchestrated**: Step Functions calling Lambda tools; EventBridge/S3 events starting ingestion Lambdas (chunking, batch embeddings, normalisation, validation).
- **Dynamic config**: AppConfig Agent Lambda extension serves model IDs and parameters from `localhost:2772`.
- **MCP**: stateless Streamable HTTP MCP servers on Lambda for lightweight tools; ECS/Fargate for session-heavy, streaming or dependency-heavy servers.

## 4. Exam focus
**Signal keywords -> answer**
- "response exceeds 6 MB", "tokens as generated" -> response streaming (200 MB) or S3 link
- "stateless MCP server, bursty" -> Lambda; "long-lived, persistent connections" -> ECS/Fargate
- "protect other functions from a noisy one" -> reserved concurrency
- "cold start sensitive" -> provisioned concurrency
- "timeout mechanism for FM calls" -> Lambda timeout + SDK timeout + Step Functions TimeoutSeconds

| X vs Y | Choose X | Choose Y |
|---|---|---|
| Lambda vs Fargate for tools | Short, stateless, bursty | Long-lived, warm cache, dependency-heavy, persistent streams |
| Function URL vs API Gateway | Simple streaming endpoint | Throttling, WAF, usage plans, authorizers needed |
| Reserved vs provisioned | Cap/guarantee capacity | Remove cold starts |
| Sync vs async | Caller needs the answer | Fire-and-forget; add destinations/DLQ |

**Traps**: API Gateway's 29 s default integration timeout is shorter than Lambda's 900 s; Python managed runtimes do not natively stream; streaming does not stop billing on client disconnect; max concurrency on SQS must not exceed reserved concurrency.

## 5. Security, governance, cost, and performance
- Execution role: least-privilege `bedrock:InvokeModel*` on specific model/inference-profile ARNs.
- In a VPC, add interface endpoints (Bedrock runtime, Lambda for streaming) rather than NAT where privacy is required.
- Cost: long waits on synchronous model calls burn GB-seconds; use Step Functions Standard callbacks or streaming; stream length drives duration billing.
- Performance: more memory = more CPU and network; keep SDK clients outside the handler; batch embeddings.

## 6. Diagram
A streaming chat path: client -> streaming-capable HTTP entry -> Lambda -> Bedrock streaming API.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html (quotas)
- https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html (timeout)
- https://docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html (streaming, VPC)
- https://docs.aws.amazon.com/lambda/latest/dg/config-rs-write-functions.html (streaming handler)
- https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html (reserved vs provisioned)
- https://docs.aws.amazon.com/lambda/latest/dg/invocation-async.html (async invoke)
- https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-scaling.html (SQS scaling, max concurrency)
- https://aws.amazon.com/blogs/compute/designing-serverless-integration-patterns-for-large-language-models-llms/ (LLM timeouts, streaming)
- https://aws.amazon.com/blogs/containers/deploying-model-context-protocol-mcp-servers-on-amazon-ecs/ (MCP hosting)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html (API Gateway streaming)
