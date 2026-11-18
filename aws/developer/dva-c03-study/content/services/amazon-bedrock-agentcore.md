---
id: svc-amazon-bedrock-agentcore
kind: service
domain: services
title: "Amazon Bedrock AgentCore for developers"
tasks: ["1.1", "2.3", "4.2"]
skills: []
services: ["Amazon Bedrock AgentCore"]
sources:
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-how-it-works.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-inbound-auth.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-vpc.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-permissions.html
diagram:
  nodes:
    - { id: client, label: "Client app", x: 0, y: 0, what: "Backend that authenticates the user and calls the agent", why: "Owns the user-to-session mapping", tip: "Generate a unique runtimeSessionId per user" }
    - { id: gw, label: "AgentCore Gateway", x: 220, y: 0, what: "Single endpoint that turns APIs, Lambda and MCP servers into MCP tools", why: "Inbound auth (JWT or IAM) and outbound credential injection", tip: "Supported tool inputs are OpenAPI, Smithy, Lambda" }
    - { id: pol, label: "Policy engine (Cedar)", x: 440, y: 0, what: "Evaluates every tool call before execution, outside agent code", why: "Deterministic authorization for non-deterministic agents", tip: "Natural-language policy authoring is supported" }
    - { id: rt, label: "AgentCore Runtime", x: 220, y: 200, what: "Serverless host for agent code in per-session microVMs", why: "True session isolation", tip: "Sessions up to 8 h on microVMs; 15 min idle default" }
    - { id: id, label: "AgentCore Identity", x: 440, y: 200, what: "Workload identities and credential providers for OAuth to third parties", why: "Agent acts on behalf of a user without storing secrets in code", tip: "Prefer JWT path over the user-id header in production" }
    - { id: mem, label: "AgentCore Memory", x: 660, y: 200, what: "Short-term (session turns) and long-term (cross-session facts) memory", why: "Runtime session state is ephemeral", tip: "Do not rely on microVM disk for durability" }
    - { id: obs, label: "Observability", x: 660, y: 0, what: "OTEL-compatible traces, metrics, logs in CloudWatch", why: "Debug and audit agent steps", tip: "CloudTrail records API activity" }
  edges:
    - { from: client, to: gw, label: "JWT / SigV4" }
    - { from: gw, to: pol, label: "tool call" }
    - { from: client, to: rt, label: "InvokeAgentRuntime" }
    - { from: rt, to: id, label: "workload token" }
    - { from: rt, to: mem, label: "read/write" }
    - { from: rt, to: obs, label: "telemetry" }
quiz:
  - q: "A team has agent code built with LangGraph and wants to deploy it serverlessly with each user conversation isolated from others, without managing servers. Which AWS capability is purpose-built for this?"
    type: single
    options:
      - { text: "Amazon Bedrock AgentCore Runtime", correct: true, explain: "Runtime is a serverless host for agents and tools that works with any open-source framework and gives each session a dedicated microVM." }
      - { text: "AWS Lambda behind API Gateway with a global variable for state", correct: false, explain: "Lambda environments are not per-user isolated sessions and have a 900-second limit; global state risks cross-user leakage." }
      - { text: "Amazon Bedrock Guardrails", correct: false, explain: "Guardrails filter content; they do not host agents." }
      - { text: "Amazon Bedrock Knowledge Bases", correct: false, explain: "That is managed retrieval, not an agent host." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
  - q: "A company has existing REST APIs described by OpenAPI specs and Lambda functions that agents should call as MCP tools with OAuth handled for them. Which AgentCore component fits?"
    type: single
    options:
      - { text: "AgentCore Gateway", correct: true, explain: "Gateway converts APIs (OpenAPI, Smithy) and Lambda functions into MCP-compatible tools and handles inbound and outbound authentication, including token refresh and credential injection." }
      - { text: "AgentCore Memory", correct: false, explain: "Memory stores conversation context and learned facts." }
      - { text: "AgentCore Code Interpreter", correct: false, explain: "It is a sandbox for executing code." }
      - { text: "AgentCore Observability", correct: false, explain: "It traces agent behavior; it does not expose tools." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
  - q: "Developers worry an agent could be talked into calling a payments tool with amounts above a limit, and prompt instructions have proven unreliable. Which approach gives deterministic enforcement?"
    type: single
    options:
      - { text: "Policy in AgentCore: Cedar policies on a policy engine attached to the Gateway evaluate each tool call and its input parameters", correct: true, explain: "Policy intercepts all agent traffic through Gateway and enforces permit/forbid rules outside the agent's code, using principal, tool, resource and input parameters." }
      - { text: "Add 'never exceed the limit' to the system prompt", correct: false, explain: "Prompts are probabilistic and can be overridden by prompt injection." }
      - { text: "Increase the Runtime idle timeout", correct: false, explain: "Unrelated to authorization." }
      - { text: "Enable CloudWatch Logs only", correct: false, explain: "Logging detects but does not prevent." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
  - q: "A developer stores a user's shopping preferences in a file on the Runtime microVM disk so the agent remembers them next week. After a day the preferences are gone. Why, and what is the fix?"
    type: single
    options:
      - { text: "Session compute is ephemeral and terminated after idle timeout or max lifetime; use AgentCore Memory (long-term) for durable cross-session knowledge", correct: true, explain: "After termination the microVM is destroyed and memory sanitized; the docs direct durable context to AgentCore Memory." }
      - { text: "Files on disk are encrypted and unreadable after midnight", correct: false, explain: "Not a documented behavior." }
      - { text: "The Gateway deleted them", correct: false, explain: "Gateway does not manage the Runtime filesystem." }
      - { text: "Raise the VPC quota", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
  - q: "An agent request must run for up to 20 minutes of background work and the client should not hold a connection that long. Which Runtime facts apply? Choose TWO."
    type: multi
    options:
      - { text: "Synchronous requests are limited to 15 minutes", correct: true, explain: "The quota table lists a 15-minute request timeout (not adjustable) for synchronous requests." }
      - { text: "Asynchronous jobs can run up to 8 hours on microVMs", correct: true, explain: "Async job maximum duration is 8 hours on microVMs (14 days on Instances)." }
      - { text: "Streaming connections can last up to 8 hours", correct: false, explain: "Streaming maximum duration is 60 minutes." }
      - { text: "Request and response payloads are limited to 6 MB", correct: false, explain: "That is Lambda's synchronous limit; Runtime allows up to 100 MB." }
      - { text: "Sessions are never terminated by inactivity", correct: false, explain: "Default idle timeout is 15 minutes (configurable up to 8 hours)." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html
  - q: "A hosted agent must read from a private RDS database in the company VPC. What does AgentCore create to make that possible?"
    type: single
    options:
      - { text: "Elastic network interfaces in the subnets you specify, using a service-linked role, controlled by your security groups", correct: true, explain: "VPC connectivity makes AgentCore create ENIs in your subnets via the AWSServiceRoleForBedrockAgentCoreNetwork role; security groups on the ENIs control reachable resources." }
      - { text: "A VPC peering connection to the AgentCore service account", correct: false, explain: "Peering is not used." }
      - { text: "A NAT gateway in your VPC", correct: false, explain: "Not created by AgentCore; internet egress is a separate concern." }
      - { text: "A public IP on the RDS instance", correct: false, explain: "The feature exists to avoid that." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-vpc.html
  - q: "An agent in production needs to call a third-party SaaS on behalf of the signed-in user via OAuth. Which AgentCore approach is recommended for production authentication of the user identity?"
    type: single
    options:
      - { text: "Validate the user's JWT from your identity provider so AgentCore Identity issues workload access tokens from the verified token", correct: true, explain: "The JWT path validates issuer, signature and expiry; the user-id header path is intended for development or customer-managed identifiers." }
      - { text: "Pass the X-Amzn-Bedrock-AgentCore-Runtime-User-Id header with any string", correct: false, explain: "That header is not backed by cryptographic proof of identity; the docs recommend JWT for production." }
      - { text: "Embed the SaaS client secret in the agent container image", correct: false, explain: "Secrets belong in credential providers, not images." }
      - { text: "Use the account root user's access keys", correct: false, explain: "Never." }
    source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html
---

## 1. What it is and when to use it
Amazon Bedrock AgentCore is an agentic platform of modular services for building, deploying and operating agents at scale with any framework (CrewAI, LangGraph, LlamaIndex, Strands Agents, Google ADK, OpenAI Agents SDK) and any model (inside or outside Bedrock). It is infrastructure for agents; it is not itself a model or a no-code agent builder. Use it when an agent needs isolated sessions, managed tool access, identity and memory.

## 2. Key concepts, limits, quotas, pricing dimensions
| Service | What it does |
|---|---|
| **Runtime** | Serverless host for agents/tools; per-session microVM; MCP and A2A protocols; versions and endpoints (DEFAULT + custom, up to 10 endpoints per agent) |
| **Harness** | Managed agent loop via a single API call (model, system prompt, tools inline); each session in an isolated microVM |
| **Gateway** | Turns APIs (OpenAPI, Smithy), Lambda and existing MCP servers into MCP tools; also passthrough and model routing; inbound + outbound auth; semantic tool search |
| **Identity** | Workload identities, credential providers (Cognito, Okta, Entra ID, Auth0...), OAuth on behalf of users |
| **Memory** | Short-term (turns in a session) and long-term (facts/preferences across sessions) |
| **Code Interpreter** | Isolated sandbox (Python, JavaScript, TypeScript) |
| **Browser** | Managed cloud browser for web interaction (Playwright, BrowserUse) |
| **Observability** | OTEL-compatible traces, metrics, logs in CloudWatch; CloudTrail for API audit |
| **Policy** | Cedar-based deterministic tool-call authorization at the Gateway |
| **Evaluations, Registry, Payments, Optimization** | Quality scoring, governed catalog, agent micropayments, A/B config tuning (newer capabilities; breadth only) |

**Runtime quotas (per docs)**: sync request timeout 15 min; payload 100 MB; streaming chunk 10 MB; streaming duration 60 min; async job 8 h (microVMs) or 14 days (Instances); idle session timeout default 15 min (max 8 h); session lifetime up to 8 h on microVMs; default 2 vCPU/8 GB per session (up to 8 vCPU/32 GB with resource configuration, V2); container image 2 GB (V1) or 10 GB (V2); direct code zip 250 MB zipped/750 MB unzipped; env vars 4 KB; 1,000 agents and 1,000 versions per account; 5,000 active session workloads in us-east-1/us-west-2 (2,500 elsewhere). Platform version V1 default, V2 snapshot-based faster consistent cold starts.

**Pricing**: consumption-based, no upfront or minimums; V2 charges for what the agent actively uses `[unverified: per-unit rates]`.

## 3. Architecture and integration patterns
- **Secure agent platform**: client authenticates user (Cognito/IdP) -> Runtime (JWT inbound auth or SigV4) -> agent calls tools via Gateway (JWT/IAM inbound, outbound credentials) -> Policy engine evaluates Cedar -> tool Lambda or API.
- **Inbound auth options**: IAM SigV4 (default, `bedrock-agentcore:InvokeAgentRuntime`, `InvokeGateway`) or OAuth JWT bearer tokens; Gateway also supports offloaded authorization (policy engine, interceptor Lambda).
- **Private resources**: VPC mode makes ENIs in your subnets (service-linked role `AWSServiceRoleForBedrockAgentCoreNetwork`), ENIs may persist up to 8 hours after agent deletion; add AgentCore VPC endpoints for private API calls.
- **Persistence**: session state ephemeral; optional session storage for filesystem persistence; durable knowledge in Memory.
- **Deployment**: AgentCore CLI (CDK/CloudFormation under the hood), Python SDK, or AWS SDK (`bedrock-agentcore-control` `create-agent-runtime`).

## 4. Exam focus
**Signal keywords -> answer**
- "agent hosting, framework-agnostic, session isolation, microVM" -> **AgentCore Runtime**
- "expose existing APIs/Lambda as tools for agents, MCP" -> **AgentCore Gateway**
- "agent accesses third-party OAuth resources on behalf of user" -> **AgentCore Identity**
- "remember user preferences across sessions" -> **AgentCore Memory (long-term)**
- "run model-generated code safely" -> **Code Interpreter**; "browse websites" -> **Browser**
- "deterministic guardrail on which tools/params an agent may use" -> **Policy (Cedar)**
- "trace agent steps" -> **Observability** (OTEL, CloudWatch)

| X vs Y | X | Y |
|---|---|---|
| AgentCore vs Bedrock Agents | Code-first, any framework/model, isolation, MCP | Console-configured managed agents (action groups, KBs) |
| Runtime vs Lambda | Long-running (up to 8 h), stateful session microVM | Short stateless functions (900 s) |
| Guardrails vs Policy | Content/PII filtering of text | Authorization of tool calls |
| Session state vs Memory | Ephemeral per microVM | Durable cross-session |

**Traps**: AgentCore does not map users to sessions for you; the user-id header is not proof of identity; `BedrockAgentCoreFullAccess` is broad (includes `GetWorkloadAccessTokenForUserId`) so prefer custom policies and deny it in production when JWTs exist; Guardrails do not evaluate tool arguments.

## 5. Security, governance, cost, and performance
- Isolation: dedicated microVM per session, sanitized on termination.
- Least-privilege execution role for the runtime; resource-based policies available; CloudTrail logs API activity.
- Keep credentials in Identity credential providers, not in code.
- Cost control: configurable iteration/timeout/token caps for harness invocations; pay for active consumption.
- Performance: V2 snapshot cold starts; reuse sessions for multi-step workflows.

## 6. Diagram
Agent platform flow: client -> Gateway (auth) -> Policy engine; client -> Runtime with Identity, Memory and Observability.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html (service list)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-how-it-works.html (versions, endpoints, platform versions)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html (isolation, lifecycle)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html (quotas)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html (Gateway)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-inbound-auth.html (inbound auth)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html (Identity)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html (Memory)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html (Policy)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-vpc.html (VPC)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html (observability)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html (JWT vs user-id header)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-permissions.html (IAM permissions)
