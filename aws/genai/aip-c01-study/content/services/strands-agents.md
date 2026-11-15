---
id: svc-strands-agents
kind: service
domain: services
title: "Strands Agents SDK"
tasks: ["2.1", "2.5"]
skills: []
services: ["Strands Agents"]
sources:
  - https://strandsagents.com/latest/documentation/docs/
  - https://strandsagents.com/latest/documentation/docs/user-guide/concepts/multi-agent/multi-agent-patterns/
  - https://strandsagents.com/latest/documentation/docs/user-guide/concepts/tools/mcp-tools/
  - https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-frameworks/strands-agents.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
diagram:
  nodes:
    - { id: user, label: "Client request", x: 0, y: 0, what: "Prompt arrives at the host (Lambda, Fargate, EKS, AgentCore)", why: "Strands is a library, so the host process runs the agent", tip: "No hosted Strands control plane exists" }
    - { id: orch, label: "Orchestrator Agent", x: 220, y: 0, what: "Agent loop: model call, tool call, repeat until done", why: "Model decides which specialist or tool to use", tip: "Agents-as-tools = simplest multi-agent pattern" }
    - { id: model, label: "Bedrock model", x: 440, y: 0, what: "Default model provider", why: "Reasoning for each loop turn", tip: "Swappable to other providers in one line" }
    - { id: spec, label: "Specialist agent (tool)", x: 220, y: 160, what: "An Agent passed to the orchestrator as a tool", why: "Separation of concerns and smaller prompts", tip: "Description drives routing" }
    - { id: mcp, label: "MCPClient tools", x: 440, y: 160, what: "Loads tools from an MCP server (stdio, Streamable HTTP, SSE)", why: "Standardized tool access", tip: "Use inside a with block or pass to Agent" }
    - { id: state, label: "Session manager", x: 0, y: 160, what: "File or S3 persistence of conversation and agent state", why: "Memory across invocations on stateless compute", tip: "Lambda needs external state" }
  edges:
    - { from: user, to: orch }
    - { from: orch, to: model, label: "reason" }
    - { from: orch, to: spec, label: "delegate" }
    - { from: orch, to: mcp, label: "call tool" }
    - { from: orch, to: state, label: "persist" }
quiz:
  - q: "A team wants an agent framework that runs inside their own Lambda function and Fargate service with no hosted control plane, defaults to Amazon Bedrock models, and supports MCP tools. Which fits?"
    type: single
    options:
      - { text: "Strands Agents SDK", correct: true, explain: "Strands is a library that runs in your own process; Bedrock is the default provider and MCP is natively supported." }
      - { text: "AWS Step Functions", correct: false, explain: "Step Functions is a managed deterministic orchestrator, not an in-process agent SDK." }
      - { text: "Amazon Bedrock Knowledge Bases", correct: false, explain: "Knowledge Bases provide managed RAG, not an agent loop framework." }
      - { text: "AWS AppConfig", correct: false, explain: "AppConfig delivers configuration and feature flags; it does not run agents." }
    source: https://strandsagents.com/latest/documentation/docs/
  - q: "An orchestrator agent should call a billing specialist and an HR specialist as if they were ordinary tools, selected by the specialists' descriptions. Which Strands pattern is this?"
    type: single
    options:
      - { text: "Agents as tools", correct: true, explain: "Pass one agent to another as a tool; the orchestrator reads each description and calls it when the query fits." }
      - { text: "Workflow", correct: false, explain: "Workflow is a fixed pre-defined task DAG run as a single reusable tool." }
      - { text: "Swarm", correct: false, explain: "Swarm uses autonomous handoffs between peers, not an orchestrator calling specialists." }
      - { text: "Graph", correct: false, explain: "Graph is a developer-defined flowchart with branching and loops." }
    source: https://strandsagents.com/latest/documentation/docs/user-guide/concepts/multi-agent/multi-agent-patterns/
  - q: "A repeatable nightly pipeline has fixed steps with independent tasks that should run in parallel and be exposed to other agents as one atomic tool. Which Strands pattern fits?"
    type: single
    options:
      - { text: "Workflow", correct: true, explain: "Workflow is a fixed task DAG executed as a single reusable tool; independent tasks run in parallel." }
      - { text: "Swarm", correct: false, explain: "Swarm is for dynamic, exploratory handoffs." }
      - { text: "Agents as tools", correct: false, explain: "It has no fixed DAG; the model chooses which agent to call." }
      - { text: "A single agent with no tools", correct: false, explain: "It cannot express parallel fixed steps." }
    source: https://strandsagents.com/latest/documentation/docs/user-guide/concepts/multi-agent/multi-agent-patterns/
  - q: "A Python developer uses Strands MCPClient and calls the agent after leaving the with block that opened the client. Tool calls fail. What is the cause and fix? Choose TWO."
    type: multi
    options:
      - { text: "Operations fail outside the context manager because the MCP session is closed", correct: true, explain: "The docs state operations fail when the agent is used outside the with block." }
      - { text: "Pass the MCPClient directly to the Agent constructor so lifecycle is managed automatically", correct: true, explain: "The managed integration handles lifecycle when MCPClient is passed to the Agent." }
      - { text: "MCPClient supports only stdio, so remote servers cannot be used", correct: false, explain: "Stdio, Streamable HTTP and SSE are supported." }
      - { text: "Increase the Bedrock model quota", correct: false, explain: "Unrelated to MCP session lifecycle." }
      - { text: "Convert the tools to Step Functions tasks", correct: false, explain: "Not required; this is a client lifecycle issue." }
    source: https://strandsagents.com/latest/documentation/docs/user-guide/concepts/tools/mcp-tools/
  - q: "A Strands agent runs on Lambda and must remember conversation history between invocations. What should the team use?"
    type: single
    options:
      - { text: "A session manager backed by durable storage such as S3", correct: true, explain: "Strands offers file, S3 or repository-based session persistence; Lambda memory does not persist between environments." }
      - { text: "Global Python variables in the handler", correct: false, explain: "Execution environments are recycled and not shared, so this is unreliable." }
      - { text: "Rely on the model to remember", correct: false, explain: "Models are stateless between calls." }
      - { text: "Increase Lambda memory", correct: false, explain: "Does not create persistence." }
    source: https://strandsagents.com/latest/documentation/docs/
  - q: "Which are documented deployment targets for Strands agents? Choose TWO."
    type: multi
    options:
      - { text: "AWS Lambda", correct: true, explain: "Listed as a production deployment target." }
      - { text: "Amazon Bedrock AgentCore", correct: true, explain: "Listed alongside Fargate, EKS and EC2." }
      - { text: "Only Amazon SageMaker endpoints", correct: false, explain: "Not a stated restriction." }
      - { text: "Only a Strands-hosted cloud service", correct: false, explain: "Strands is a library with no hosted control plane." }
      - { text: "Only local development", correct: false, explain: "Production targets are documented." }
    source: https://strandsagents.com/latest/documentation/docs/
---

## 1. What it is and when to use it
Strands Agents is an open-source, model-first agent SDK (Python and TypeScript) originally released by AWS. It is a library that runs in your own process: the agent loop calls a model, executes tools, and iterates until done. Use it when the model should plan and choose tools (autonomous agents); use Step Functions when control flow must be explicit and auditable.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Agent loop**: model call -> tool calls -> repeat. Amazon Bedrock is the default provider; others (Anthropic, OpenAI, Google, Ollama) swap in with a small change.
- **Tools**: custom function tools, MCP tools (`MCPClient`), vended utilities (shell, file, HTTP).
- **Multi-agent patterns**: agents-as-tools, Swarm, Graph, Workflow; A2A protocol for cross-service agents.
- **State**: session persistence via file, S3 or repository managers; Graph and Swarm share context via invocation state hidden from the model.
- **Observability**: OpenTelemetry tracing, metrics, logging.
- **Pricing**: the SDK is free; you pay for the host compute and model tokens.

## 3. Architecture and integration patterns
- Host on Lambda (short tasks), Fargate/EKS (long or streaming), or Bedrock AgentCore (managed runtime).
- Tools through MCP servers; AgentCore Gateway can front APIs and Lambda as MCP tools and works with Strands.
- Combine with Step Functions: Strands inside a Lambda task for the reasoning step, Step Functions for guardrailed pipeline and retries.
- Persist sessions in S3 when compute is stateless.

## 4. Exam focus
**Signal keywords -> answer**
- "open-source SDK, model-first, MCP, multi-agent, runs in my container" -> Strands Agents
- "orchestrator calls specialists" -> agents-as-tools; "autonomous handoffs" -> Swarm; "conditional branching with loops" -> Graph; "fixed DAG as a tool" -> Workflow
- "custom behavior / standardized function definitions via Strands API" -> task 2.1.6

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Strands vs Agent Squad | Model-driven agent loop, MCP tools, AWS-native patterns | Classifier routes each query to one specialist agent |
| Strands vs Step Functions | Model plans the steps | Steps are fixed and auditable |
| Strands vs Bedrock Agents | Code-level control, any host | Fully managed agent configured in console/API |

**Traps**: Strands is not a hosted service; MCPClient needs a live context; Lambda-hosted agents lose in-memory state; Swarm and Graph are not the same (autonomous handoff vs developer-defined flow).

## 5. Security, governance, cost, and performance
- Least-privilege IAM on the host role for Bedrock and tools; filter MCP tools with allowed/rejected lists and prefix names to avoid collisions.
- Bound the loop (timeouts, max iterations) to control token cost `[unverified: specific parameter names not fetched]`.
- Use OpenTelemetry for traceability of tool calls.
- MCP over Streamable HTTP supports OAuth or AWS IAM authentication.

## 6. Diagram
Orchestrator agent delegating to specialist agents, MCP tools, a Bedrock model and a session manager.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://strandsagents.com/latest/documentation/docs/ (overview, state, deployment targets)
- https://strandsagents.com/latest/documentation/docs/user-guide/concepts/multi-agent/multi-agent-patterns/ (patterns)
- https://strandsagents.com/latest/documentation/docs/user-guide/concepts/tools/mcp-tools/ (MCPClient)
- https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-frameworks/strands-agents.html (AWS guidance, features)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html (Gateway framework compatibility)
