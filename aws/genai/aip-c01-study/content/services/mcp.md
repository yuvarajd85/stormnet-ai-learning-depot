---
id: svc-mcp
kind: service
domain: services
title: "Model Context Protocol on AWS"
tasks: ["1.5", "2.1"]
skills: []
services: ["Model Context Protocol (MCP)"]
sources:
  - https://modelcontextprotocol.io/specification/2025-06-18/basic/transports
  - https://github.com/awslabs/run-model-context-protocol-servers-with-aws-lambda
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - https://awslabs.github.io/mcp/
  - https://strandsagents.com/latest/documentation/docs/user-guide/concepts/tools/mcp-tools/
diagram:
  nodes:
    - { id: agent, label: "Agent + MCP client", x: 0, y: 0, what: "Strands or other framework with an MCP client", why: "Consistent tool access pattern", tip: "Client lists tools then calls them" }
    - { id: gw, label: "AgentCore Gateway", x: 220, y: 0, what: "Converts OpenAPI, Smithy, Lambda into MCP tools; handles inbound and outbound auth", why: "Single secured endpoint and semantic tool search", tip: "Use when tools already exist as APIs/Lambda" }
    - { id: lam, label: "Lambda MCP server", x: 440, y: 0, what: "Stateless lightweight tool via API Gateway, AgentCore Gateway or Function URL", why: "Cheap, scale-to-zero", tip: "No session state across invocations" }
    - { id: ecs, label: "ECS/Fargate MCP server", x: 440, y: 160, what: "Long-running containerized MCP server", why: "Complex or stateful tools, heavy dependencies", tip: "Skill 2.1.7 names ECS for complex tools" }
    - { id: rt, label: "AgentCore Runtime (MCP)", x: 220, y: 160, what: "Hosts an MCP server at 0.0.0.0:8000/mcp", why: "Managed hosting with OAuth/JWT inbound auth", tip: "Set serverProtocol to MCP" }
  edges:
    - { from: agent, to: gw, label: "Streamable HTTP" }
    - { from: gw, to: lam }
    - { from: agent, to: rt, label: "invoke" }
    - { from: agent, to: ecs, label: "direct HTTPS" }
quiz:
  - q: "A team must expose a lightweight, stateless lookup tool to agents over MCP at minimal cost with scale-to-zero. Which hosting fits best?"
    type: single
    options:
      - { text: "An AWS Lambda function hosting the MCP server", correct: true, explain: "Lambda is the documented fit for stateless MCP servers; the awslabs library states only stateless servers are a good fit." }
      - { text: "An always-on EC2 instance", correct: false, explain: "Not required for stateless tools and does not scale to zero." }
      - { text: "Amazon EKS with GPU nodes", correct: false, explain: "Oversized for a lightweight tool." }
      - { text: "Amazon Bedrock Knowledge Bases", correct: false, explain: "That is managed RAG, not an MCP hosting option." }
    source: https://github.com/awslabs/run-model-context-protocol-servers-with-aws-lambda
  - q: "An MCP server needs persistent in-process state, large dependencies and long-running tasks. Which hosting is the best match?"
    type: single
    options:
      - { text: "A container on Amazon ECS (for example on Fargate)", correct: true, explain: "Skill 2.1.7 pairs Lambda with lightweight tools and ECS with complex tools; containers can hold long-lived server state." }
      - { text: "Lambda wrapping a stdio server", correct: false, explain: "The Lambda library keeps no state or sessions across invocations." }
      - { text: "AWS AppConfig", correct: false, explain: "Delivers configuration, not hosting." }
      - { text: "Amazon S3 static hosting", correct: false, explain: "Cannot run an MCP server." }
    source: https://github.com/awslabs/run-model-context-protocol-servers-with-aws-lambda
  - q: "Which statements about the MCP Streamable HTTP transport (spec 2025-06-18) are correct? Choose TWO."
    type: multi
    options:
      - { text: "The server exposes a single MCP endpoint path that supports POST and GET", correct: true, explain: "The spec requires one endpoint supporting both methods." }
      - { text: "A server may assign an Mcp-Session-Id at initialization; clients must then send it on later requests", correct: true, explain: "Session management is optional for the server, mandatory for the client once issued." }
      - { text: "The HTTP+SSE transport is the current standard transport", correct: false, explain: "Streamable HTTP replaces HTTP+SSE from version 2024-11-05." }
      - { text: "Servers need not validate the Origin header", correct: false, explain: "Servers MUST validate Origin to prevent DNS rebinding." }
      - { text: "Streamable HTTP forbids returning plain JSON", correct: false, explain: "The server may return application/json or text/event-stream." }
    source: https://modelcontextprotocol.io/specification/2025-06-18/basic/transports
  - q: "You deploy an MCP server to Amazon Bedrock AgentCore Runtime. What does the service expect?"
    type: single
    options:
      - { text: "The server reachable at 0.0.0.0:8000/mcp, with serverProtocol set to MCP", correct: true, explain: "Documented requirement; without the MCP protocol setting the runtime uses plain HTTP." }
      - { text: "A stdio process reading standard input", correct: false, explain: "Runtime expects an HTTP server, not stdio." }
      - { text: "Port 443 with path /sse only", correct: false, explain: "Default is port 8000 and path /mcp." }
      - { text: "An x86 image only", correct: false, explain: "The container deployment example builds an ARM64 image." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html
  - q: "An enterprise has hundreds of REST APIs and Lambda functions it wants agents to use as MCP tools, with OAuth in front and tool search to keep prompts small. Which service?"
    type: single
    options:
      - { text: "Amazon Bedrock AgentCore Gateway", correct: true, explain: "Gateway converts OpenAPI, Smithy and Lambda into MCP tools with inbound/outbound auth and semantic tool selection." }
      - { text: "Amazon ECR", correct: false, explain: "Stores images only." }
      - { text: "AWS Fargate alone", correct: false, explain: "Compute only; no tool conversion or auth layer." }
      - { text: "AWS AppConfig", correct: false, explain: "Not a tool gateway." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - q: "Which connection methods are documented for a Lambda-hosted MCP server in the awslabs project? Choose TWO."
    type: multi
    options:
      - { text: "API Gateway with OAuth for off-the-shelf MCP clients", correct: true, explain: "Documented Streamable HTTP route with Cognito or third-party OAuth." }
      - { text: "Lambda Function URL with SigV4 for service-to-service calls", correct: true, explain: "Documented custom Streamable HTTP with IAM auth." }
      - { text: "SMTP", correct: false, explain: "Not a transport." }
      - { text: "Direct SSH tunnel", correct: false, explain: "Not documented." }
      - { text: "Persistent WebSocket held across invocations", correct: false, explain: "The library keeps no state across invocations." }
    source: https://github.com/awslabs/run-model-context-protocol-servers-with-aws-lambda
---

## 1. What it is and when to use it
Model Context Protocol (MCP) is an open protocol that standardizes how LLM applications reach tools and data. A client in the agent app connects to MCP servers, lists tools, and calls them. On the exam it appears as: stateless MCP servers on Lambda (lightweight tools), MCP servers on ECS (complex tools), MCP clients for consistent access, and MCP clients for vector queries in retrieval (1.5.6).

## 2. Key concepts, limits, quotas, pricing dimensions
- **Transports (spec 2025-06-18)**: stdio (client launches server as subprocess) and Streamable HTTP (single endpoint, POST and GET, optional SSE streaming). HTTP+SSE from 2024-11-05 is replaced.
- **Sessions**: server may issue `Mcp-Session-Id`; client must echo it; expired session returns 404, client re-initializes. Servers MUST validate `Origin`.
- **Lambda hosting (awslabs library)**: wraps stdio servers per invocation; no state across invocations; Python and TypeScript; connection via API Gateway (OAuth), AgentCore Gateway (OAuth), Function URL (SigV4) or Lambda Invoke API (IAM).
- **AgentCore Runtime**: server at `0.0.0.0:8000/mcp`; `serverProtocol=MCP`; supports stateless and stateful Streamable HTTP (stateless mode for basic servers on protocol versions up to 2025-11-25); inbound auth via OAuth/JWT; container (ARM64, ECR) or direct code deployment.
- **AgentCore Gateway**: turns OpenAPI, Smithy and Lambda into MCP tools; inbound and outbound auth; semantic tool selection; works with Strands, LangGraph, CrewAI, LlamaIndex.
- **Pricing**: no MCP fee; pay for Lambda/ECS/AgentCore compute and API Gateway.

## 3. Architecture and integration patterns
- **Lightweight tool** -> Lambda MCP server behind API Gateway or AgentCore Gateway.
- **Complex tool** (long-running, heavy deps, state) -> ECS/Fargate container (or AgentCore Runtime).
- **Client side**: Strands `MCPClient` (stdio, Streamable HTTP, SSE; tool filtering and name prefixing) gives consistent access across servers.
- **Retrieval**: vector search exposed as an MCP tool so any agent queries it uniformly.
- Many AWS-provided MCP servers exist (63 listed by awslabs, covering ECS, EKS, Lambda, DynamoDB, Bedrock Knowledge Bases and more), local or remote.

## 4. Exam focus
**Signal keywords -> answer**
- "stateless, lightweight tool access" -> Lambda MCP server
- "complex tools, long-running, stateful" -> MCP server on ECS
- "consistent access pattern, standard tool interface" -> MCP client library
- "convert existing APIs/Lambda to agent tools, auth, tool search" -> AgentCore Gateway

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Lambda vs ECS MCP server | Stateless, bursty, small | Stateful, heavy, long-lived |
| Gateway vs self-hosted server | Wrap existing APIs with managed auth | Custom protocol logic or bespoke tools |
| stdio vs Streamable HTTP | Local development | Remote, multi-client, production |
| MCP vs function calling | Reusable tools across agents | Single-app inline tool schema |

**Traps**: Lambda cannot keep MCP session state; SSE transport is superseded; AgentCore Runtime needs `serverProtocol: MCP` or it behaves as plain HTTP; MCP is a protocol, not a hosted AWS service.

## 5. Security, governance, cost, and performance
- Authenticate every remote endpoint: OAuth (Cognito/third party) or SigV4/IAM; Runtime uses a JWT authorizer.
- Validate Origin; bind local servers to localhost.
- Filter exposed tools on the client; use least-privilege roles per tool.
- Cost: Lambda per-invocation vs always-on containers; each Lambda call starts the wrapped server process (cold-start latency).
- Remote AWS MCP servers support CloudTrail auditing.

## 6. Diagram
Agent MCP client reaching Lambda, ECS and AgentCore-hosted MCP servers directly or through AgentCore Gateway.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://modelcontextprotocol.io/specification/2025-06-18/basic/transports (transports, sessions)
- https://github.com/awslabs/run-model-context-protocol-servers-with-aws-lambda (Lambda hosting, limits)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html (AgentCore Runtime MCP)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html (AgentCore Gateway)
- https://awslabs.github.io/mcp/ (AWS MCP servers)
- https://strandsagents.com/latest/documentation/docs/user-guide/concepts/tools/mcp-tools/ (MCP client)
