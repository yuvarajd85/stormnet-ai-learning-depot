---
id: svc-aws-step-functions
kind: service
domain: services
title: "AWS Step Functions for GenAI workflows"
tasks: ["1.2", "1.6", "2.1", "2.4", "2.5"]
skills: []
services: ["AWS Step Functions"]
sources:
  - https://docs.aws.amazon.com/step-functions/latest/dg/connect-bedrock.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html
  - https://docs.aws.amazon.com/step-functions/latest/dg/state-map-distributed.html
  - https://aws.amazon.com/blogs/compute/designing-serverless-integration-patterns-for-large-language-models-llms/
  - https://aws.amazon.com/blogs/compute/using-the-circuit-breaker-pattern-with-aws-step-functions-and-amazon-dynamodb/
  - https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/workflow-orchestration-agents.html
diagram:
  nodes:
    - { id: start, label: "Start (API/EventBridge)", x: 0, y: 0, what: "Triggers a Standard workflow execution", why: "Entry point for a long-running GenAI job", tip: "Standard = exactly-once, up to 1 year" }
    - { id: circuit, label: "Check circuit (DynamoDB)", x: 220, y: 0, what: "Reads a CircuitStatus item with TTL", why: "Fail fast when the model/provider is degraded", tip: "Circuit breaker is a pattern you build, not a Step Functions feature" }
    - { id: invoke, label: "bedrock:invokeModel", x: 440, y: 0, what: "Optimized Bedrock integration task with Retry and Catch", why: "Call FM without a Lambda wrapper", tip: "Body up to 256 KiB, use Input/Output S3Uri beyond" }
    - { id: choice, label: "Choice (tool needed?)", x: 660, y: 0, what: "Branches on model output", why: "Implements the ReAct loop and stopping conditions", tip: "Add a loop counter to bound iterations" }
    - { id: tool, label: "Lambda tool", x: 660, y: 160, what: "Runs the requested tool, returns observation", why: "Stateless tool execution", tip: "Return to the invoke state with the observation" }
    - { id: human, label: "Approval (waitForTaskToken)", x: 440, y: 160, what: "Pauses until SendTaskSuccess or SendTaskFailure", why: "Human review before a sensitive action", tip: "Set HeartbeatSeconds to avoid stuck executions" }
    - { id: fallback, label: "Fallback model/response", x: 220, y: 160, what: "Catch target for degraded path", why: "Graceful degradation", tip: "Catch after Retry is exhausted" }
  edges:
    - { from: start, to: circuit }
    - { from: circuit, to: invoke, label: "closed" }
    - { from: circuit, to: fallback, label: "open" }
    - { from: invoke, to: choice }
    - { from: choice, to: tool, label: "tool_use" }
    - { from: tool, to: invoke, label: "observation" }
    - { from: choice, to: human, label: "needs approval" }
quiz:
  - q: "A workflow calls bedrock:invokeModel for summarisation. Prompts occasionally reach 400 KiB of text. How should the Task state pass the input with the Step Functions Bedrock optimized integration?"
    type: single
    options:
      - { text: "Put the prompt in the Body parameter; Step Functions streams large bodies automatically", correct: false, explain: "Body is limited to 256 KiB with the optimized integration; larger payloads should use Input." }
      - { text: "Store the prompt in S3 and reference it with the Input.S3Uri field instead of Body", correct: true, explain: "The optimized integration adds Input (S3Uri) and Output (S3Uri). You specify Body or Input, not both; Body is capped at 256 KiB." }
      - { text: "Split the prompt across two Body fields", correct: false, explain: "There is no multi-body field; Body and Input are mutually exclusive and Body is a single payload." }
      - { text: "Raise the Step Functions payload quota through Service Quotas", correct: false, explain: "The 256 KiB input/output size for a task, state or execution is documented as a hard quota that cannot be changed." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/connect-bedrock.html
  - q: "A compliance team requires a manager to approve a model-drafted customer refund before it is executed. The approval may take up to 3 days. Which design fits best?"
    type: single
    options:
      - { text: "Express workflow with a Wait state of 3 days", correct: false, explain: "Express workflows are capped at 5 minutes and do not support .waitForTaskToken." }
      - { text: "Standard workflow task with .waitForTaskToken that sends the token to the approver and a HeartbeatSeconds/TimeoutSeconds guard", correct: true, explain: "Callback tasks pause a Standard workflow until SendTaskSuccess or SendTaskFailure returns the token; heartbeat prevents indefinite waits." }
      - { text: "Lambda function that sleeps and polls for approval", correct: false, explain: "Lambda has a 900 second maximum timeout and you pay for idle wait; this is the anti-pattern the callback pattern removes." }
      - { text: "Synchronous Express workflow invoked from API Gateway", correct: false, explain: "Synchronous Express workflows are bounded by 5 minutes and cannot use callback tokens." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html
  - q: "Which statements about error handling for a Bedrock Task state are correct? Choose TWO."
    type: multi
    options:
      - { text: "Retry supports IntervalSeconds, MaxAttempts, BackoffRate, MaxDelaySeconds and JitterStrategy (FULL or NONE)", correct: true, explain: "These are the documented retrier fields; JitterStrategy defaults to NONE." }
      - { text: "States.ALL in a Catch also catches States.DataLimitExceeded and States.Runtime", correct: false, explain: "States.ALL cannot catch States.DataLimitExceeded (unless named explicitly) or States.Runtime." }
      - { text: "When both Retry and Catch exist, retriers are applied first and the catcher runs only if retries do not resolve the error", correct: true, explain: "Documented order: matching retriers first, then the matching catcher transition." }
      - { text: "States.TaskFailed matches every error including States.Timeout", correct: false, explain: "States.TaskFailed matches any known error name except States.Timeout." }
      - { text: "Retry attempts are free because they are not state transitions", correct: false, explain: "Retries are treated as state transitions for billing." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html
  - q: "A team must score 2 million documents in S3 with a Bedrock model. The per-execution history limit and 40-iteration concurrency of inline Map are insufficient. Which feature fits?"
    type: single
    options:
      - { text: "Inline Map state inside an Express workflow", correct: false, explain: "Inline Map is bounded by the 256 KiB payload and 25,000 history events for Standard; Distributed Map is meant for larger datasets." }
      - { text: "Distributed Map state in a Standard workflow with an S3 ItemReader and a MaxConcurrency matched to the model quota", correct: true, explain: "Distributed Map runs child workflow executions (up to 10,000 in parallel) and reads from S3; it is supported in Standard, not Express. Match concurrency to downstream limits." }
      - { text: "Parallel state with 2 million branches", correct: false, explain: "Parallel has a static set of branches and does not scale to dataset-driven fan-out." }
      - { text: "One Lambda function looping over all objects", correct: false, explain: "A single Lambda is limited to 900 seconds." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/state-map-distributed.html
  - q: "To implement a circuit breaker so a workflow skips a degraded model endpoint for a few minutes, what is the documented building block approach?"
    type: single
    options:
      - { text: "Enable the built-in CircuitBreaker field on the Task state", correct: false, explain: "There is no built-in circuit breaker field; it is a design pattern." }
      - { text: "Store an OPEN record with a TTL in DynamoDB after retries fail and check it at the start of the workflow", correct: true, explain: "The AWS blog pattern records an OPEN circuit item with an expiry TTL; if an unexpired item exists the workflow fails fast or takes the fallback path." }
      - { text: "Set MaxAttempts to 99,999,999", correct: false, explain: "That maximizes retries and does the opposite of failing fast." }
      - { text: "Use SQS visibility timeout", correct: false, explain: "Visibility timeout controls message redelivery and is unrelated to dependency health." }
    source: https://aws.amazon.com/blogs/compute/using-the-circuit-breaker-pattern-with-aws-step-functions-and-amazon-dynamodb/
  - q: "An agent loop is built in Step Functions with a Choice state after each model call. Which safeguards bound the loop? Choose TWO."
    type: multi
    options:
      - { text: "A counter in state data checked by the Choice state to stop after N iterations", correct: true, explain: "A deterministic stopping condition in the workflow prevents runaway loops and cost." }
      - { text: "TimeoutSeconds on Task states and a state machine level timeout", correct: true, explain: "Task and execution timeouts raise States.Timeout which can be caught; Standard executions are also bounded by a 1 year maximum." }
      - { text: "Rely on the 25,000-event history limit as the control", correct: false, explain: "That limit fails the execution and is a quota, not a designed safeguard." }
      - { text: "Switch to an Express workflow so loops cannot run long", correct: false, explain: "Express limits duration to 5 minutes but loses callbacks and exactly-once semantics; it is not a loop control." }
      - { text: "Set BackoffRate to 1", correct: false, explain: "BackoffRate controls retry spacing, not loop bounds." }
    source: https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html
---

## 1. What it is and when to use it
AWS Step Functions is the deterministic orchestrator for GenAI workloads: prompt chaining, parallel inference, ReAct-style loops, human approval and fallback paths. It calls Amazon Bedrock directly through an optimized integration (no Lambda glue) and gives you retries, catches, timeouts and a visual audit trail. Use it when the control flow must be explicit and auditable; use Bedrock Agents or Strands/AgentCore when the model should decide the control flow.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Bedrock optimized integration**: `bedrock:invokeModel` (and `CreateModelCustomizationJob` / `.sync`). Supports Request Response (Standard and Express), `.sync` and `.waitForTaskToken` (Standard only).
- **InvokeModel fields**: `ModelId` (required), `Body` (not validated by Step Functions, up to 256 KiB), `Input.S3Uri`, `Output.S3Uri` (response is replaced by an S3 reference), `ContentType`/`Accept`.
- **Other Bedrock APIs** (for example Converse) are reachable through AWS SDK integrations (200+ services, Request Response in Standard and Express, `.waitForTaskToken` Standard) `[unverified that Converse is listed]`.
- **Integration patterns**: Request Response (continue after HTTP response), `.sync` (wait for job), `.waitForTaskToken` (pause until `SendTaskSuccess/Failure`). Task tokens must be sent from principals in the same account.

| | Standard | Express |
|---|---|---|
| Max duration | 1 year | 5 minutes |
| Semantics | Exactly-once | Async: at-least-once; Sync: at-most-once |
| `.sync` / `.waitForTaskToken` | Yes | No |
| Distributed Map | Yes | No |
| Billing | State transitions | Executions, duration, memory |

- **Quotas**: 256 KiB input/output per task, state or execution; 25,000 history events per Standard execution; Distributed Map up to 10,000 parallel child executions (default if unspecified); execution history kept 90 days.
- **Retrier defaults**: IntervalSeconds 1, MaxAttempts 3, BackoffRate 2.0, JitterStrategy NONE. Retries count as state transitions.

## 3. Architecture and integration patterns
- **Prompt chaining**: sequential Task states; Standard billing is per transition so you do not pay for Lambda idle wait.
- **Parallel inference**: Parallel/Map states; the AWS blog reports a sample cut from 30.8 s to 19.2 s.
- **ReAct loop**: invoke model -> Choice on stop reason/tool request -> Lambda tool -> loop back, with an iteration counter and timeouts as stopping conditions.
- **Human approval**: `.waitForTaskToken` posts the token to SQS/SNS/API; approver or reviewer app calls `SendTaskSuccess`. Add `HeartbeatSeconds`.
- **Circuit breaker**: DynamoDB item with TTL marks a provider OPEN after retries fail; start of workflow checks it and routes to a fallback model/region or cached answer.
- **Bulk offline scoring**: Distributed Map with S3 ItemReader, `MaxConcurrency` sized to Bedrock token quotas, `ToleratedFailurePercentage`.
- Triggers: API Gateway, EventBridge, SQS via Pipes.

## 4. Exam focus
**Signal keywords -> answer**
- "pause for human approval", "days" -> Standard + `.waitForTaskToken`
- "stopping condition", "ReAct", "deterministic" -> Step Functions Choice loop with counter/timeout
- "circuit breaker" -> Step Functions + DynamoDB TTL record (pattern)
- "dataset > 256 KiB / thousands of parallel" -> Distributed Map
- "no code to call model" -> optimized Bedrock integration

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Step Functions vs Bedrock Agents | You need explicit, auditable flow | Model should plan which tools to call |
| Standard vs Express | Long, durable, callbacks | High-volume, short, idempotent |
| Inline Map vs Distributed Map | Small arrays | S3-scale data, >40 concurrency, large history |
| Step Functions vs SQS | Orchestrate steps with state | Decouple and buffer work |

**Traps**: Express cannot do callbacks; `States.ALL` does not catch `States.DataLimitExceeded`; Body is capped at 256 KiB; retry multiplies token spend, so cap `MaxAttempts` for throttling-prone calls and use jitter.

## 5. Security, governance, cost, and performance
- Execution role scoped to specific `foundation-model/...` or `provisioned-model/...` ARNs; docs advise avoiding wildcards. Customization jobs also need `iam:PassRole`.
- Distributed Map concurrency should not exceed downstream capacity (Lambda, Bedrock TPM).
- Throttling: use Retry with `JitterStrategy: FULL` for ThrottlingException-style errors.
- Cost: Standard bills per transition (retries count); Express per request and duration.
- `.sync` tasks that cannot be cancelled on abort can incur charges in the downstream service.

## 6. Diagram
Circuit-checked Bedrock call with a tool loop, a human-approval branch and a fallback path.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/step-functions/latest/dg/connect-bedrock.html (Bedrock APIs, Body/Input/Output, IAM)
- https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html (integration patterns, task tokens, heartbeat)
- https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html (duration, payload, history, Distributed Map limits)
- https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html (Retry, Catch, error names)
- https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html (Standard vs Express)
- https://docs.aws.amazon.com/step-functions/latest/dg/state-map-distributed.html (Distributed Map)
- https://aws.amazon.com/blogs/compute/designing-serverless-integration-patterns-for-large-language-models-llms/ (prompt chaining, parallel, timeouts)
- https://aws.amazon.com/blogs/compute/using-the-circuit-breaker-pattern-with-aws-step-functions-and-amazon-dynamodb/ (circuit breaker)
- https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/workflow-orchestration-agents.html (workflow orchestration agents)
