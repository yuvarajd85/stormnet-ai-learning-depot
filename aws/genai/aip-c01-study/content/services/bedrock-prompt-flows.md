---
id: svc-bedrock-prompt-flows
kind: service
domain: services
title: "Amazon Bedrock Prompt Flows"
tasks: ["1.6", "2.5", "3.4"]
skills: []
services: ["Amazon Bedrock Prompt Flows"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows-how-it-works.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows-create-async.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows-guardrails.html
diagram:
  nodes:
    - { id: in, label: "Input node", x: 0, y: 0, what: "Receives content from InvokeFlow", why: "Every flow starts with exactly one", tip: "Output name is document" }
    - { id: kb, label: "Knowledge base node", x: 220, y: 0, what: "Retrieve, or generate with modelId", why: "Ground the prompt", tip: "Guardrail only with RetrieveAndGenerate (modelId set)" }
    - { id: pr, label: "Prompt node", x: 440, y: 0, what: "Inline or Prompt Management prompt (promptArn)", why: "Calls the FM", tip: "Guardrail config supported here" }
    - { id: cond, label: "Condition node", x: 660, y: 0, what: "Routes by relational/logical expressions", why: "Branching logic", tip: "Evaluated in order; use default path" }
    - { id: lam, label: "Lambda node", x: 880, y: -80, what: "Business logic via Lambda", why: "Side effects, APIs", tip: "Inline code node is a no-internet alternative (preview)" }
    - { id: out, label: "Output node", x: 880, y: 80, what: "Returns result in flowOutputEvent", why: "Flow response", tip: "A flow can have several output nodes" }
  edges:
    - { from: in, to: kb, label: "query" }
    - { from: kb, to: pr, label: "context" }
    - { from: pr, to: cond, label: "completion" }
    - { from: cond, to: lam, label: "condition met" }
    - { from: cond, to: out, label: "default" }
quiz:
  - q: "A team needs a low-code workflow: take a request, retrieve context from a knowledge base, call a model with a managed prompt, then branch on the result to call a Lambda function. Which service fits?"
    type: single
    options:
      - { text: "Amazon Bedrock Flows (Prompt Flows) with KB, Prompt, Condition, and Lambda nodes", correct: true, explain: "Flows link prompts, FMs, knowledge bases, and Lambda via a visual builder with condition nodes for branching." }
      - { text: "Bedrock Model Evaluations", correct: false, explain: "Evaluates models; not a workflow engine." }
      - { text: "Bedrock Guardrails", correct: false, explain: "Safeguards, not orchestration." }
      - { text: "Provisioned Throughput", correct: false, explain: "Capacity." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html
  - q: "How should an application consume a tested flow so that rollback to an earlier release is just a routing change?"
    type: single
    options:
      - { text: "Publish an immutable version, create an alias pointing to it, and call InvokeFlow on the alias", correct: true, explain: "Aliases route to versions; changing the alias routing reverts or upgrades without code changes." }
      - { text: "Invoke the working draft in production", correct: false, explain: "Draft is mutable and for iterative testing." }
      - { text: "Copy the flow definition into Lambda", correct: false, explain: "Loses managed versioning." }
      - { text: "Use cross-Region inference profiles", correct: false, explain: "Not a flow deployment mechanism." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html
  - q: "A nightly flow summarizes thousands of documents and will take several hours. Which approach works? Choose TWO."
    type: multi
    options:
      - { text: "Use flow executions (StartFlowExecution), which allow up to 24 hours total", correct: true, explain: "Async executions: each node up to five minutes, entire flow up to 24 hours (preview)." }
      - { text: "Poll GetFlowExecution and read results with ListFlowExecutionEvents", correct: true, explain: "Statuses: Running, Succeeded, Failed, TimedOut, Aborted; output events carry flow outputs." }
      - { text: "Use InvokeFlow, which has no time limit", correct: false, explain: "InvokeFlow runs until finished or times out at one hour." }
      - { text: "Use an inline code node for the long work", correct: false, explain: "Inline code nodes are not supported in asynchronous flow execution." }
      - { text: "Use the iterator node to run items in parallel", correct: false, explain: "Iterator processes items one by one, not in parallel." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows-create-async.html
  - q: "In a flow, which design correctly processes each item of an array and then gathers the results into one array?"
    type: single
    options:
      - { text: "Iterator node followed by processing nodes, then a Collector node", correct: true, explain: "Iterator emits arrayItem and arraySize; Collector assembles collectedArray." }
      - { text: "Condition node with default path", correct: false, explain: "Branching only." }
      - { text: "DoWhile node with maxIterations", correct: false, explain: "Repeats a body while a condition holds, not per-array-item iteration." }
      - { text: "S3 retrieval node", correct: false, explain: "Reads an object." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html
  - q: "A security team wants unsafe model output blocked inside a flow. Where can a guardrail be attached, and with what constraint?"
    type: single
    options:
      - { text: "On Prompt nodes, and on Knowledge base nodes only when generating a response (modelId set)", correct: true, explain: "Guardrails on KB nodes require RetrieveAndGenerate, so a modelId must be included." }
      - { text: "On the Input node only", correct: false, explain: "Guardrails are configured on prompt and knowledge base nodes." }
      - { text: "On Condition nodes", correct: false, explain: "Not a supported guardrail location." }
      - { text: "Guardrails cannot be used with flows", correct: false, explain: "Flows integrate with Guardrails." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows-guardrails.html
  - q: "Which node would you use to write transformation code without deploying a Lambda function, and what limits apply?"
    type: single
    options:
      - { text: "Inline code node (Python 3.12), up to five per flow, no internet access, preview, not for async executions", correct: true, explain: "Documented limits include max five inline code nodes per flow and 25 running per account." }
      - { text: "Lex node", correct: false, explain: "Calls an Amazon Lex bot for intent." }
      - { text: "Agent node", correct: false, explain: "Calls a Bedrock agent alias." }
      - { text: "Storage node", correct: false, explain: "Writes to S3." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html
---

## 1. What it is and when to use it
The exam names it "Prompt Flows"; current docs call it Amazon Bedrock Flows. It is a visual (and API-defined) workflow builder that links prompts, foundation models, knowledge bases, agents, Lambda functions and other nodes into deployable GenAI workflows. Use it for deterministic multi-step prompt chains and branching without writing orchestration code; use Step Functions or agent frameworks for broader or code-first orchestration.

## 2. Key concepts, limits, quotas, pricing dimensions
- Lifecycle: create, prepare working draft, test, publish immutable **version**, create **alias**, call `InvokeFlow` on alias; change alias routing to roll back.
- Connections: Data (maps an output to an input via expression) and Conditional.
- Node types (docs): Input (exactly one), Output (many allowed), Condition (ordered evaluation, `default` path), Iterator, Collector, DoWhile loop (default `maxIterations` 10), Prompt, Agent, Knowledge base, S3 storage, S3 retrieval, Lambda function, Inline code (preview), Lex.
- Condition operators: `==`, `!=`, `>`, `>=`, `<`, `<=`, and/or/not.
- Inline code: Python 3.12, up to 5 per flow, 25 running per account, 5 MB, no internet, up to 5 inputs.
- Lex node: single utterance, no multi-turn.
- Guardrails on Prompt nodes; on KB nodes only with RetrieveAndGenerate.
- `InvokeFlow` runs up to 1 hour; flow executions (`StartFlowExecution`, preview): node up to 5 minutes, flow up to 24 hours, retained 90 days after ending.
- Pricing: no flow charge on its own; billed for the resources used (for example model invocation).

## 3. Architecture and integration patterns
- RAG chain: Input, KB node (retrieve), Prompt node (managed prompt), Output.
- Router: classify with Prompt node, Condition node routes to different KB/agent/Lambda branches.
- Batch/array: Iterator, per-item nodes, Collector.
- Agent hand-off: Agent node supports multi-turn when the agent needs more input.
- Async enterprise jobs: flow execution plus EventBridge or polling [unverified: EventBridge integration for flow executions not seen].

## 4. Exam focus
**Signal keywords**: "visual workflow", "chain prompts", "no-code/low-code orchestration", "condition node", "alias/version of workflow" -> Flows.

| Bedrock Flows | Step Functions | Bedrock Agents/AgentCore |
|---|---|---|
| Prompt/FM-centric nodes, visual | General AWS service orchestration, retries, human approval | LLM decides next action dynamically |
| Fixed graph | Fixed state machine | Non-deterministic loop |

| InvokeFlow | Flow execution |
|---|---|
| Sync, up to 1 hour | Async, up to 24 hours |

**Traps**
- Flow drafts are for testing; production uses version + alias.
- Iterator is sequential; DoWhile is not for array iteration.
- Inline code and async executions do not combine.
- Guardrails on KB node require a modelId.

## 5. Security, governance, cost, and performance
- Service role for the flow; optional KMS encryption of flow resources and execution data.
- Cross-account Lambda invocation is supported with additional setup (see docs topic).
- Governance via immutable versions and aliases; guardrails on nodes.
- Cost: sum of node resources; async limits control runaway time.

## 6. Diagram
A RAG-with-branching flow: Input, Knowledge base, Prompt, Condition, then Lambda or Output.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html (overview, lifecycle)
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html (node types, limits)
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows-create-async.html (flow executions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows-guardrails.html (guardrails)
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows-how-it-works.html (concept pointers)
