---
id: svc-agent-squad
kind: service
domain: services
title: "AWS Agent Squad"
tasks: ["2.1", "2.5"]
skills: []
services: ["AWS Agent Squad"]
sources:
  - https://github.com/awslabs/agent-squad
  - https://raw.githubusercontent.com/awslabs/agent-squad/main/README.md
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
quiz:
  - q: "A support platform has separate billing, tech-support and sales agents. For each user message the system must pick exactly one best agent using the message, agent descriptions and conversation history, and keep context across turns. Which framework component does the routing?"
    type: single
    options:
      - { text: "The Agent Squad classifier", correct: true, explain: "The classifier analyzes input, selects the best agent from descriptions and history, and the orchestrator maintains context." }
      - { text: "A Step Functions Choice state", correct: false, explain: "Deterministic rules, not an LLM intent classifier with conversation history." }
      - { text: "Amazon Route 53 weighted routing", correct: false, explain: "DNS routing is unrelated to intent routing." }
      - { text: "AWS AppConfig feature flag", correct: false, explain: "Feature flags toggle behavior; they do not classify intent." }
    source: https://raw.githubusercontent.com/awslabs/agent-squad/main/README.md
  - q: "A request needs billing and technical information at once, answered coherently. Which Agent Squad capability suits this?"
    type: single
    options:
      - { text: "SupervisorAgent coordinating a team of specialist agents in parallel with shared context", correct: true, explain: "SupervisorAgent delegates subtasks (agent-as-tools architecture) and merges results." }
      - { text: "Classifier alone, selecting a single agent", correct: false, explain: "The classifier routes to one agent per request." }
      - { text: "Amazon Lex agent only", correct: false, explain: "Lex agent handles Lex bots, not team coordination." }
      - { text: "GroundedAgent", correct: false, explain: "GroundedAgent is an anti-hallucination pattern using two LLMs." }
    source: https://github.com/awslabs/agent-squad
  - q: "Which runtimes does Agent Squad support according to its README? Choose TWO."
    type: multi
    options:
      - { text: "Python", correct: true, explain: "Python 3.11+ is supported." }
      - { text: "TypeScript (Node.js)", correct: true, explain: "A Node.js/TypeScript runtime is supported." }
      - { text: "Go", correct: false, explain: "Not listed." }
      - { text: "Rust", correct: false, explain: "Not listed." }
      - { text: "COBOL", correct: false, explain: "Not listed." }
    source: https://raw.githubusercontent.com/awslabs/agent-squad/main/README.md
  - q: "A team needs the orchestrator to run on AWS with minimal servers. Which hosting is documented for Agent Squad?"
    type: single
    options:
      - { text: "AWS Lambda or containers", correct: true, explain: "The README states it runs anywhere, including AWS Lambda and containers." }
      - { text: "Only on-premises servers", correct: false, explain: "Not a restriction." }
      - { text: "Only Amazon SageMaker notebooks", correct: false, explain: "Not a documented requirement." }
      - { text: "Only Amazon Lex", correct: false, explain: "Lex is one agent type, not the host." }
    source: https://raw.githubusercontent.com/awslabs/agent-squad/main/README.md
  - q: "Compared with a Strands Agents swarm, what is the defining difference of Agent Squad?"
    type: single
    options:
      - { text: "A classifier selects the specialist agent per query and the orchestrator maintains conversation context", correct: true, explain: "Agent Squad is classifier-routed; Strands Swarm uses autonomous handoffs between agents." }
      - { text: "It requires Step Functions", correct: false, explain: "No such dependency is stated." }
      - { text: "It only supports a single agent", correct: false, explain: "It is a multi-agent framework." }
      - { text: "It trains the models", correct: false, explain: "Model training is out of exam scope and not its function." }
    source: https://github.com/awslabs/agent-squad
---

## 1. What it is and when to use it
Agent Squad (formerly `multi-agent-orchestrator`) is an open-source framework for managing multiple AI agents and conversations. A classifier picks the best agent per query, the chosen agent responds, and the orchestrator keeps conversation context. Use it for multi-domain assistants (support, sales, tech) where intent routing is the core problem. The exam names it with Strands Agents for multi-agent systems and AWS-native orchestration.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Flow**: Classifier -> Agent -> Orchestrator maintains context.
- **Classifier**: LLM-based routing (Bedrock shown in examples; other providers supported); README also promotes a JevClassifier option.
- **Agents**: Bedrock LLM agents, Anthropic/OpenAI agents, Amazon Lex agent, Lambda agent, GroundedAgent, and SupervisorAgent.
- **SupervisorAgent**: coordinates specialists in parallel with shared context (agent-as-tools architecture).
- **Runtimes**: Python 3.11+, Node.js, Swift. Streaming and non-streaming responses.
- **Storage**: conversation history across sessions; specific AWS backends such as DynamoDB are `[unverified]` here.
- **Project status**: README says the repo moved from AWS Labs to 2FastLabs ownership. No pricing: you pay for compute and model tokens.

## 3. Architecture and integration patterns
- Lambda or container host behind API Gateway or a chat front end.
- Bedrock models for classifier and agents; Lambda agent to call business logic; Lex agent for existing bots.
- Add Strands Agents or MCP tools inside specialist agents `[unverified: integration details not fetched]`.
- AgentCore Gateway can expose APIs and Lambda as MCP tools to agents.

## 4. Exam focus
**Signal keywords -> answer**
- "route each request to the best specialist agent, retain context" -> Agent Squad classifier
- "team of agents in parallel, one coherent answer" -> SupervisorAgent
- "multi-agent, AWS native" with "Strands" -> 2.1.1 and 2.5.5 examples

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Agent Squad vs Strands | Intent routing among many specialists | Model-driven loop, MCP tools, graph/swarm/workflow patterns |
| Agent Squad vs Step Functions | LLM chooses the route | Deterministic, auditable flow |
| Classifier vs SupervisorAgent | One agent per query | Multiple agents per query |

**Traps**: Agent Squad is a library, not a managed AWS service; classifier routing adds an extra LLM call (latency and cost); do not confuse GroundedAgent with a supervisor.

## 5. Security, governance, cost, and performance
- Extra classifier call per turn raises latency and tokens; use a small fast model for classification `[unverified recommendation]`.
- Least-privilege IAM on the host role; Bedrock Guardrails apply at the model call level.
- Keep agent descriptions precise: routing quality depends on them.

## 6. Diagram
No diagram: the flow (classifier, agent, orchestrator) is three steps and is described in section 2.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://github.com/awslabs/agent-squad (overview, components, runtimes)
- https://raw.githubusercontent.com/awslabs/agent-squad/main/README.md (history, agent types, deployment)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html (Gateway as MCP tool layer)
