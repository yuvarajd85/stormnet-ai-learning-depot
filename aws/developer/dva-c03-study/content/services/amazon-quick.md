---
id: svc-amazon-quick
kind: service
domain: services
title: "Amazon Quick for developers"
tasks: ["1.1", "2.3"]
skills: []
services: ["Amazon Quick"]
sources:
  - https://docs.aws.amazon.com/quick/latest/userguide/what-is.html
  - https://aws.amazon.com/quick/
  - https://docs.aws.amazon.com/quick/latest/userguide/security.html
  - https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html
  - https://docs.aws.amazon.com/quick/latest/userguide/sec-data-protection.html
  - https://docs.aws.amazon.com/quick/latest/userguide/guardrails.html
  - https://docs.aws.amazon.com/quick/latest/userguide/mcp-integration.html
  - https://docs.aws.amazon.com/quicksight/latest/user/embedded-analytics.html
diagram:
  nodes:
    - { id: user, label: "User / app", x: 0, y: 0, what: "Chat in web, desktop, Slack, Teams, Chrome or embedded in your app", why: "Natural-language entry point", tip: "Sign-up without an AWS account is possible for Free/Plus; org use goes via IAM Identity Center" }
    - { id: agent, label: "Quick agents and flows", x: 220, y: 0, what: "AI agents, Flows, Automate, Research, Apps", why: "Automate tasks and answer questions", tip: "Automated workflows run unattended with service-level credentials" }
    - { id: index, label: "Quick Index / knowledge bases", x: 440, y: 0, what: "Grounds answers in your documents", why: "Retrieval with document ACL sync when created with ACL support", tip: "ACL setting is permanent after creation" }
    - { id: mcp, label: "Action connectors and MCP", x: 440, y: 200, what: "Remote MCP servers and OpenAPI connectors register tools as actions", why: "Take actions in external systems", tip: "Remote only, HTTP streaming preferred, max 100 tools, 5-minute timeout" }
    - { id: hitl, label: "Human-in-the-loop task center", x: 220, y: 200, what: "Pauses a workflow until a person approves", why: "Gate sensitive actions in unattended flows", tip: "Optional, per workflow" }
    - { id: sight, label: "Quick Sight embedding", x: 660, y: 0, what: "Embedded dashboards via GenerateEmbedUrlForRegisteredUser / AnonymousUser", why: "BI inside your own application", tip: "Enterprise edition required" }
  edges:
    - { from: user, to: agent, label: "chat" }
    - { from: agent, to: index, label: "retrieval" }
    - { from: agent, to: mcp, label: "tool call" }
    - { from: agent, to: hitl, label: "approval" }
    - { from: index, to: sight, label: "data" }
quiz:
  - q: "A security team allows Amazon Quick but wants every newly released AI capability blocked until an administrator reviews it. Which control provides this?"
    type: single
    options:
      - { text: "Custom permissions with the deny-by-default option for the AI capability category", correct: true, explain: "Deny by default restricts all AI capabilities, current and future, so new ones are denied on launch day until an admin explicitly allows them; custom permissions need an Enterprise subscription." }
      - { text: "A service control policy that denies AI features in the console", correct: false, explain: "SCPs act on AWS API operations and sign-up, not on which AI features users see in the product." }
      - { text: "Blocked words and phrases", correct: false, explain: "That filters chat text (up to 50 entries, 36 characters each); it does not gate capabilities." }
      - { text: "VPC security groups", correct: false, explain: "Network controls do not control feature availability." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html
  - q: "A developer connects a Quick assistant to a company MCP server. Which statements describe MCP integration limits? Choose TWO."
    type: multi
    options:
      - { text: "Only remote MCP servers are supported; local stdio connections are not", correct: true, explain: "The docs say MCP integration supports remote servers only, with HTTP streaming preferred over SSE." }
      - { text: "A maximum of 100 tools per MCP server connection is registered", correct: true, explain: "If a server exposes more than 100 tools only the first 100 are registered." }
      - { text: "MCP operations can run up to 30 minutes", correct: false, explain: "MCP operations have a fixed 5-minute timeout, after which they fail with HTTP 424." }
      - { text: "Custom HTTP headers are forwarded to the MCP server", correct: false, explain: "Custom headers are not supported; only standard system headers are sent." }
      - { text: "MCP integration is available on every subscription tier", correct: false, explain: "MCP integrations require an Enterprise subscription." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/mcp-integration.html
  - q: "A scheduled Quick workflow updates records in a SaaS system overnight. Auditors worry no one reviews its actions. What does the documentation recommend to add a review step?"
    type: single
    options:
      - { text: "Use the human-in-the-loop task center to pause the workflow and collect approval before the action executes", correct: true, explain: "Automated workflows run non-interactively with service-level authentication; the task center adds an optional per-workflow approval gate." }
      - { text: "Switch the workflow to user credentials by enabling blocked words", correct: false, explain: "Blocked words do not change authentication or add approvals." }
      - { text: "Add the workflow to a VPC connection", correct: false, explain: "A VPC connection controls network reachability, not approvals." }
      - { text: "Nothing: automated workflows always run with the creator's permissions", correct: false, explain: "They authenticate at service level and are not bounded by an individual user's connector permissions." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html
  - q: "A SaaS company wants to show customers interactive dashboards inside its web app, including to visitors who are not Quick users. Which API operations are the current way to get an embed URL?"
    type: single
    options:
      - { text: "GenerateEmbedUrlForAnonymousUser and GenerateEmbedUrlForRegisteredUser", correct: true, explain: "These are the newer embedding APIs with the latest capabilities; GetDashboardEmbedUrl and GetSessionEmbedUrl remain but lack newer features. Enterprise edition is required, and anonymous access needs session pack capacity pricing." }
      - { text: "InvokeModel with a dashboard prompt", correct: false, explain: "Bedrock inference is unrelated to embedding." }
      - { text: "CreateDashboardShareLink for the public internet", correct: false, explain: "Not the documented embedding mechanism." }
      - { text: "Amazon CloudFront signed URLs", correct: false, explain: "CloudFront does not generate Quick embed URLs." }
    source: https://docs.aws.amazon.com/quicksight/latest/user/embedded-analytics.html
  - q: "A privacy officer asks whether content that employees put into Amazon Quick chat is used to train or improve the underlying LLMs. What does AWS documentation state?"
    type: single
    options:
      - { text: "AWS Quick does not use customer data for training or improving underlying LLMs", correct: true, explain: "The Quick data protection page states this explicitly." }
      - { text: "It is used unless an admin opts out in Manage Quick", correct: false, explain: "No such default is documented for Quick." }
      - { text: "Only data in Quick Flows is used", correct: false, explain: "Not documented." }
      - { text: "Only for Free plan users", correct: false, explain: "The statement is not tier-restricted in the docs; do not confuse with Kiro's tier-based policy." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/sec-data-protection.html
  - q: "A knowledge base was created in Quick without ACL support, and later the team wants document-level permissions enforced on retrieval. What is true?"
    type: single
    options:
      - { text: "ACL configuration is permanent and cannot be changed after creation, so a new knowledge base with ACL support is needed", correct: true, explain: "Document-level ACL enforcement applies only to knowledge bases created with ACL support, and that setting cannot be changed later." }
      - { text: "Toggle ACL enforcement in the existing knowledge base settings", correct: false, explain: "Not possible; the setting is permanent." }
      - { text: "An SCP can retroactively add document ACLs", correct: false, explain: "SCPs do not manage document permissions." }
      - { text: "Document ACLs are always enforced for every knowledge base", correct: false, explain: "Only for those created with ACL support." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html
---

## 1. What it is and when to use it
AWS Quick (listed in the exam guide as **Amazon Quick**; evolved from Amazon QuickSight and appears in some AWS material as *Quick Suite*) is a managed, AI-powered workspace: chat with agents, Flows, Automate (business process automation), Index (grounding in your documents), Research (cited reports), Apps (build web apps in natural language) and **Quick Sight** (BI dashboards, embedded analytics). Developers meet it as a fully managed consumer of AI (no models to host) and as an integration target: MCP and action connectors, embedded dashboards, and APIs. Existing QuickSight APIs continue to work.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Access**: sign up at the Quick site with email/social login (no AWS account needed; Free and Plus plans), or provision in the console with IAM Identity Center or IAM federation (per-user subscriptions, standard AWS billing).
- **Plans (aws.amazon.com/quick, as fetched)**: Free; Plus (teams up to 300, $20/user/month annual); Max; organizational Essentials ($3/user/month + $250 infra fee per account), Professional ($20), Enterprise ($40) with monthly agent hours and pooled storage tiers `[verify current prices]`. Enterprise adds author features, human-in-the-loop orchestration and certified assets.
- **Surfaces**: web, desktop app, Chrome, Slack, Microsoft Teams and Microsoft 365 apps.
- **MCP integration** (Enterprise): remote MCP servers only (HTTP streaming preferred over SSE; no stdio); each tool becomes an action; OAuth with PKCE (S256) and Resource Indicators (RFC 8707), Dynamic Client Registration when supported; private servers via Quick VPC connections (resource-server and auth-server connections are independent); 5-minute operation timeout (HTTP 424 after); max 100 tools per server; no custom HTTP headers; no step-up authorization; custom connectors need manual **Sync** to refresh tools; tool `inputSchema` must be JSON Schema Draft 7+.
- **Guardrails in Quick**: built-in Bedrock Guardrails and Quick safeguards screen requests (hate, insults, sexual, violence, misconduct, prompt attacks); admin **blocked words and phrases** for chat agents and flows: up to 50 entries, 36 characters each, none by default.
- **Embedded analytics (Quick Sight, Enterprise edition)**: `GenerateEmbedUrlForRegisteredUser` and `GenerateEmbedUrlForAnonymousUser` (preferred over `GetDashboardEmbedUrl`/`GetSessionEmbedUrl`); your app must be able to assume the IAM role used for the API call; anonymous viewers need session pack capacity pricing.

## 3. Architecture and integration patterns
- **Tool access**: remote MCP server (for example on AgentCore Runtime or Lambda behind API Gateway with OAuth) -> Quick action connector -> assistant invokes tools. Host private MCP servers in a VPC reachable through a Quick VPC connection (DNS via Route 53 Resolver inbound endpoints).
- **Embedding**: backend (Lambda/ECS) assumes an IAM role, calls `GenerateEmbedUrlForRegisteredUser`, returns a short-lived URL to the front end.
- **Grounding**: S3, Google Drive, SharePoint, Confluence, OneDrive knowledge bases with synced document ACLs.
- **Governance at scale**: AWS Organizations SCPs restrict Quick sign-up options and management API operations (agents, flows, spaces, knowledge bases); custom permissions restrict capabilities (cannot add capabilities users lack; user overrides role overrides account).

## 4. Exam focus
**Signal keywords -> answer**
- "no-code AI workspace/agents for business users, connected apps" -> **Amazon Quick**
- "embed BI dashboards in an application" -> **Quick Sight embedding APIs**
- "connect assistant to custom tools" -> **MCP integration / action connectors**
- "block new AI features until reviewed" -> **custom permissions, deny by default**
- "approval before unattended workflow acts" -> **human-in-the-loop task center**
- "prevent accounts from signing up for Quick" -> **SCP**

| X vs Y | X | Y |
|---|---|---|
| Quick vs Bedrock | Finished managed workspace, no model code | Build your own app on model APIs |
| Quick vs Kiro | Business productivity/analytics agents | Developer IDE agent for coding |
| SCP vs custom permissions | Org-wide API and sign-up limits (admins cannot override) | Per-role/user AI feature access (account admins can change) |
| On-demand action vs automated workflow | Acts as invoking user, person present | Service-level credentials, unattended |

**Traps**: MCP stdio not supported; SCPs do not toggle AI features; ACL support is permanent at KB creation; Kiro, not Quick, is the AWS agentic coding IDE; naming (QuickSight -> Quick) may appear in scenarios.

## 5. Security, governance, cost, and performance
- Two-condition model: harm requires reading untrusted content AND taking a consequential action; narrow either (limit connectors, require approval).
- Five human-oversight gates: capability approval (deny by default), build-time consent for app integrations, share approval for flows, runtime task center, per-action desktop control (Always allow / Ask each time / Always deny).
- Data protection: TLS 1.2+, KMS, no customer data used for LLM training, CloudTrail auditing, RBAC, VPC connections.
- Cost: per-user subscription plus agent-hour allotments and infrastructure fees on organizational plans.

## 6. Diagram
Quick flow: users/apps -> agents and flows -> Index retrieval, MCP/action connectors, human-in-the-loop approval, and Quick Sight embedding.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/quick/latest/userguide/what-is.html (features, access, QuickSight relationship)
- https://aws.amazon.com/quick/ (plans and pricing as published)
- https://docs.aws.amazon.com/quick/latest/userguide/security.html (security overview)
- https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html (agent security, deny by default, HITL, ACL)
- https://docs.aws.amazon.com/quick/latest/userguide/sec-data-protection.html (no training on customer data)
- https://docs.aws.amazon.com/quick/latest/userguide/guardrails.html (guardrails, blocked words)
- https://docs.aws.amazon.com/quick/latest/userguide/mcp-integration.html (MCP limits)
- https://docs.aws.amazon.com/quicksight/latest/user/embedded-analytics.html (embedding APIs)
