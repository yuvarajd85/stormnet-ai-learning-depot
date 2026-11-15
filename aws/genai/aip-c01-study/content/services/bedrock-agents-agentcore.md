---
id: svc-bedrock-agents-agentcore
kind: service
domain: services
title: "Amazon Bedrock AgentCore and Bedrock Agents"
tasks: ["2.1", "3.4", "5.1"]
skills: []
services: ["Amazon Bedrock AgentCore"]
sources:
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-types.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-supported-targets.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-how.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-memory.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/trace-events.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-action-create.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-classic-maintenance-mode.html
diagram:
  nodes:
    - { id: user, label: "Client / user", x: 0, y: 0, what: "Invokes the agent with a session id", why: "Inbound auth via Identity (JWT/IdP or IAM)", tip: "Each session gets its own microVM" }
    - { id: rt, label: "AgentCore Runtime", x: 220, y: 0, what: "Serverless host for agent code (any framework, any model)", why: "Session isolation, long-running, 100MB payloads", tip: "Up to 8 hours on microVMs" }
    - { id: mem, label: "AgentCore Memory", x: 440, y: -100, what: "Short-term events + long-term extracted records", why: "Context across turns and sessions", tip: "RetrieveMemoryRecords does semantic search" }
    - { id: gw, label: "AgentCore Gateway", x: 440, y: 0, what: "Turns APIs/Lambda into MCP tools; routes to other agents and models", why: "Single secured endpoint with semantic tool search", tip: "Inbound plus outbound auth in one service" }
    - { id: pol, label: "Policy", x: 660, y: -100, what: "Cedar-based policies evaluated at Gateway before tool call", why: "Deterministic guardrails outside agent code", tip: "Not the same as Bedrock Guardrails content filters" }
    - { id: tools, label: "Tools / APIs", x: 660, y: 0, what: "Lambda, OpenAPI, Smithy, MCP servers", why: "Business actions", tip: "Credentials injected per target" }
    - { id: obs, label: "Observability", x: 220, y: 140, what: "OTEL traces, CloudWatch metrics and dashboards", why: "Debug and audit agent steps", tip: "Evaluations build on traces" }
  edges:
    - { from: user, to: rt, label: "invoke" }
    - { from: rt, to: mem, label: "events/records" }
    - { from: rt, to: gw, label: "MCP tool calls" }
    - { from: gw, to: pol, label: "authorize" }
    - { from: gw, to: tools, label: "invoke" }
    - { from: rt, to: obs, label: "telemetry" }
quiz:
  - q: "A team has LangGraph agents and wants serverless hosting with per-session isolation, no framework rewrite, and the ability to run tasks lasting several hours. Which service fits?"
    type: single
    options:
      - { text: "Amazon Bedrock AgentCore Runtime", correct: true, explain: "Framework-agnostic; each session runs in a dedicated microVM; sessions can run up to 8 hours on microVMs." }
      - { text: "Amazon Bedrock Agents (Classic) with action groups", correct: false, explain: "A managed orchestration loop, not a host for arbitrary framework code; also closed to new customers from July 30, 2026." }
      - { text: "Bedrock Prompt Flows", correct: false, explain: "Visual workflow builder for prompt chains, not an agent hosting runtime." }
      - { text: "Bedrock Model Evaluations", correct: false, explain: "Evaluates models; does not host agents." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
  - q: "Existing REST APIs and Lambda functions must be exposed to agents as MCP-compatible tools with OAuth handled centrally and semantic tool search. What should you use?"
    type: single
    options:
      - { text: "AgentCore Gateway", correct: true, explain: "Gateway converts APIs/Lambda into MCP tools, handles inbound and outbound auth, and provides semantic tool selection." }
      - { text: "AgentCore Memory", correct: false, explain: "Stores conversational context, not tool exposure." }
      - { text: "AgentCore Code Interpreter", correct: false, explain: "Sandbox for executing code." }
      - { text: "AgentCore Observability", correct: false, explain: "Tracing and metrics." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - q: "A support agent must remember a customer's preferred shipping carrier across separate conversations next month. Which capability provides this?"
    type: single
    options:
      - { text: "AgentCore Memory long-term memory (extracted records, retrieved with RetrieveMemoryRecords)", correct: true, explain: "Long-term memory extracts and consolidates preferences/facts across sessions; retrieval is semantic search over memory records." }
      - { text: "AgentCore Memory short-term events only", correct: false, explain: "Short-term captures turn-by-turn raw interactions within a session context." }
      - { text: "Runtime session microVM state", correct: false, explain: "The microVM is terminated and memory sanitized when a session ends." }
      - { text: "Prompt caching", correct: false, explain: "A cost/latency optimization, not agent memory." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-types.html
  - q: "Security requires that an agent cannot call a refund tool for amounts above a threshold regardless of what the LLM decides, enforced outside the agent code. Which approach fits?"
    type: single
    options:
      - { text: "AgentCore Policy attached to the Gateway, with Cedar policies on tool input parameters", correct: true, explain: "Policy intercepts every tool call through Gateway and evaluates it deterministically against policies." }
      - { text: "Add the threshold to the system prompt", correct: false, explain: "Prompt instructions are probabilistic and can be bypassed by manipulation." }
      - { text: "Enable prompt caching", correct: false, explain: "Irrelevant to authorization." }
      - { text: "Use model invocation logging", correct: false, explain: "Logging records but does not block." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
  - q: "In Bedrock Agents (Classic), a developer wants the agent to elicit parameters but have the application, not Lambda, perform the action. What do they configure and how do results return? Choose TWO."
    type: multi
    options:
      - { text: "Set the action group executor to RETURN_CONTROL", correct: true, explain: "customControl RETURN_CONTROL returns invocationInputs in the InvokeAgent response." }
      - { text: "Send results in sessionState.returnControlInvocationResults with the same invocationId", correct: true, explain: "Results go back in another InvokeAgent request; inputText is ignored when these results are present." }
      - { text: "Attach a Lambda executor to the action group", correct: false, explain: "That is the alternative path where Lambda fulfills the action." }
      - { text: "Enable agent memory", correct: false, explain: "Memory retains session summaries; it does not control action fulfillment." }
      - { text: "Turn on post-processing", correct: false, explain: "Post-processing formats the final response." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html
  - q: "You must debug why a Bedrock agent (Classic) chose a particular knowledge base query. What do you enable?"
    type: single
    options:
      - { text: "Trace on InvokeAgent (enableTrace) and inspect the OrchestrationTrace rationale, invocationInput, and observation", correct: true, explain: "Trace exposes rationale, actions, KB queries, and observations per step." }
      - { text: "Model invocation logging only", correct: false, explain: "Captures model calls but not the agent's structured step reasoning." }
      - { text: "Agent memory", correct: false, explain: "Stores session summaries, not step traces." }
      - { text: "Cross-Region inference", correct: false, explain: "Routing feature, unrelated." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/trace-events.html
---

## 1. What it is and when to use it
AgentCore is the AWS platform for building, deploying, and operating agents at scale with any framework and any model: modular services (Runtime, Memory, Gateway, Identity, Observability, and more) usable together or independently. Bedrock Agents is the older fully managed orchestration service (action groups, knowledge bases, memory, trace); it is now "Amazon Bedrock Agents Classic" and is in maintenance mode (closed to new customers from July 30, 2026). The exam may still reference its concepts.

## 2. Key concepts, limits, quotas, pricing dimensions
**AgentCore services (as listed in the overview)**
| Service | Role |
|---|---|
| Harness | Managed agent loop; define model, prompt, tools inline; each session in an isolated microVM |
| Runtime | Serverless hosting for agents/tools; any framework/model; MCP and A2A; session microVM isolation; up to 8 hours on microVMs (up to 14 days on Instances); 100 MB payloads; consumption pricing |
| Memory | Short-term (events per session) and long-term (extracted, consolidated records across sessions) |
| Gateway | Converts APIs, Lambda, OpenAPI, Smithy into MCP tools; passthrough to agents/HTTP; inference routing; inbound and outbound auth; semantic tool search |
| Identity | Workload identities for agents; works with Cognito, Okta, Entra ID, Auth0; inbound JWT authorizer; outbound credential providers (OAuth/API key) |
| Code Interpreter / Browser | Sandboxed code execution; managed cloud browser |
| Observability | OTEL-compatible telemetry, CloudWatch dashboards, built-in metrics (sessions, latency, tokens, errors); CloudTrail audit for Gateway and Registry |
| Evaluations / Optimization | Automated agent quality assessment; recommendations and A/B testing |
| Policy | Deterministic Cedar-based (also Dogwood) authorization of tool calls at Gateway; natural-language authoring |
| Registry | Catalog of agents, MCP servers, tools, skills |
| Payments | Microtransactions via x402/MPP protocols |

**Memory details**: short-term via `CreateEvent`, `ListEvents`, `ListSessions`, `GetEvent`; event metadata is not encrypted with a customer managed key. Long-term generation is asynchronous (extraction then consolidation); read with `GetMemoryRecord`, `ListMemoryRecords`, `RetrieveMemoryRecords` (semantic).

**Bedrock Agents Classic**
- Build: FM + instructions + (action groups and/or knowledge bases) + prompt templates; then Prepare.
- Action group: OpenAPI schema or function details; executor is Lambda or `RETURN_CONTROL`.
- Runtime `InvokeAgent`: pre-processing, orchestration (rationale, action, observation loop), post-processing (off by default). Trace types include PreProcessing, Orchestration, PostProcessing, Guardrail, Routing classifier, Failure.
- Memory: session summaries retained 1 to 365 days (max 365), keyed by `memoryId`, written when `endSession` is true or `idleSessionTimeout` elapses.
- Multi-agent collaboration exists (supervisor/collaborators, routing).

## 3. Architecture and integration patterns
- Strands (or LangGraph, CrewAI) agent code deployed to AgentCore Runtime; tools behind Gateway; user identity via Identity; Memory for personalization; Observability for traces; Evaluations on traces.
- Migrating Classic: action groups become Gateway MCP tools; KBs fronted via Gateway or a retrieval tool; Guardrails stay on the model; agent policy via Gateway Policy. Stage-specific prompt overrides are not directly replicated in the harness; supervisor routing is limited (agent-as-tool pattern).

## 4. Exam focus
**Signal keywords**: "host any framework, isolated sessions" -> Runtime; "expose Lambda/OpenAPI as MCP tools" -> Gateway; "agent acts on behalf of user, OAuth to SaaS" -> Identity; "remember preferences across sessions" -> long-term Memory; "deterministic limits on tool calls" -> Policy; "trace agent steps" -> Observability / Agents trace.

| AgentCore | Bedrock Agents Classic |
|---|---|
| Any framework/model, code-defined or harness | AWS-managed loop, Bedrock models |
| Open to new customers | Closed to new customers from July 30, 2026 |
| Tools via Gateway (MCP) | Action groups (OpenAPI/function + Lambda) |
| Memory strategies, Policy, Evaluations | Session memory summaries, guardrail attachment |

| Return of control | Lambda executor |
|---|---|
| App performs the action, sends results via sessionState | Lambda performs action in AWS |

**Traps**
- Policy (Cedar at Gateway) is not Bedrock Guardrails (content filters); they complement each other.
- Runtime session memory vanishes at session end; use AgentCore Memory for persistence.
- Trace must be enabled per InvokeAgent call.
- With `returnControlInvocationResults`, `inputText` is ignored.

## 5. Security, governance, cost, and performance
- Isolation: per-session microVM, memory sanitized at end. Identity separates agent and user credentials; Gateway handles credential exchange so secrets stay out of agent code.
- Governance: Policy decisions logged to CloudWatch; CloudTrail data events for Gateway; Registry for approved resources.
- Cost: Runtime bills on consumed CPU and memory (I/O wait typically not billed); other services are consumption-based. See AgentCore pricing page [unverified numbers not captured].
- Performance: Gateway semantic search keeps prompts small with many tools; Runtime V2 snapshots for fast cold starts.

## 6. Diagram
AgentCore request path: client, Runtime, Memory, Gateway (with Policy) to tools, and Observability.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html (component list)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html (Runtime)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html and memory-types.html (Memory)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html and gateway-supported-targets.html (Gateway)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html (Identity)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html (Observability)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html (Policy)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-how.html (Agents Classic flow)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-memory.html (Agents memory)
- https://docs.aws.amazon.com/bedrock/latest/userguide/trace-events.html (trace)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-action-create.html (action groups)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html (return of control)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-classic-maintenance-mode.html (maintenance mode, migration mapping)
