---
id: svc-kiro
kind: service
domain: services
title: "Kiro agentic IDE for developers"
tasks: ["1.1", "2.3"]
skills: []
services: ["Kiro"]
sources:
  - https://kiro.dev/docs/
  - https://kiro.dev/docs/specs/
  - https://kiro.dev/docs/specs/feature-specs/
  - https://kiro.dev/docs/steering/
  - https://kiro.dev/docs/hooks/
  - https://kiro.dev/docs/hooks/types/
  - https://kiro.dev/docs/mcp/
  - https://kiro.dev/docs/permissions/
  - https://kiro.dev/docs/kiroignore/
  - https://kiro.dev/docs/powers/
  - https://kiro.dev/docs/privacy-and-security/
  - https://kiro.dev/docs/privacy-and-security/data-protection/
  - https://kiro.dev/docs/privacy-and-security/vpc-endpoints/
  - https://kiro.dev/pricing/
diagram:
  nodes:
    - { id: dev, label: "Developer", x: 0, y: 0, what: "Prompts in IDE, CLI, Web or Mobile", why: "One agent harness behind every surface", tip: ".kiro/ config travels with the repo" }
    - { id: steer, label: "Steering (.kiro/steering)", x: 220, y: 0, what: "Markdown files with persistent project knowledge (product.md, tech.md, structure.md)", why: "Consistent code without repeating conventions", tip: "Inclusion modes: always, fileMatch, manual, auto; workspace wins over global" }
    - { id: spec, label: "Spec (requirements, design, tasks)", x: 440, y: 0, what: "Three-phase spec-driven workflow producing requirements.md, design.md, tasks.md", why: "Turns an idea into trackable implementation tasks", tip: "Bugfix specs use bugfix.md; design-first variant exists" }
    - { id: agent, label: "Kiro agent", x: 660, y: 0, what: "Edits files, runs commands, calls tools within permissions", why: "Executes tasks, can run independent tasks in parallel waves", tip: "Autopilot vs Supervised changes review workflow, not permissions" }
    - { id: hooks, label: "Hooks (.kiro/hooks)", x: 440, y: 200, what: "JSON triggers (PostFileSave, PreToolUse, Stop...) running a command or injecting a prompt", why: "Automate lint, tests, gates", tip: "PreToolUse can gate dangerous tool calls" }
    - { id: mcp, label: "MCP servers / Powers", x: 660, y: 200, what: "External tools and context via Model Context Protocol", why: "Connect AWS docs, APIs, SaaS", tip: "Only install servers you trust" }
    - { id: sec, label: "Permissions + .kiroignore", x: 220, y: 200, what: "Capability rules (allow, ask, deny) and ignore patterns for secrets", why: "Limit what the agent can read, write, run", tip: "Deny beats ask beats allow" }
  edges:
    - { from: dev, to: steer, label: "context" }
    - { from: steer, to: spec, label: "guides" }
    - { from: spec, to: agent, label: "tasks" }
    - { from: agent, to: hooks, label: "events" }
    - { from: agent, to: mcp, label: "tools" }
    - { from: sec, to: agent, label: "limits" }
quiz:
  - q: "A team wants Kiro to produce a requirements document with acceptance criteria, then a technical design with sequence diagrams, then a checklist of implementation tasks for a new feature. Which Kiro feature is built for this?"
    type: single
    options:
      - { text: "Specs (feature spec: requirements.md, design.md, tasks.md)", correct: true, explain: "Specs follow a three-phase workflow that generates requirements, design and tasks files, with trackable task status." }
      - { text: "Steering files", correct: false, explain: "Steering gives persistent project conventions; it does not generate a phased plan." }
      - { text: "Hooks", correct: false, explain: "Hooks react to events with commands or prompts." }
      - { text: "MCP servers", correct: false, explain: "MCP connects external tools and context." }
    source: https://kiro.dev/docs/specs/
  - q: "Every API handler in a repository should follow the same logging format and error structure without repeating the rules in each chat. What is the most direct Kiro mechanism?"
    type: single
    options:
      - { text: "A steering file under .kiro/steering/ (for example tech.md or a custom file with inclusion fileMatch for the API folder)", correct: true, explain: "Steering stores persistent project knowledge in markdown, loaded always or by file pattern, so conventions apply automatically." }
      - { text: "A PostFileSave hook that rewrites every file", correct: false, explain: "Possible for enforcement, but steering is the direct way to give the agent standing guidance." }
      - { text: "Add the rules to the Lambda environment variables", correct: false, explain: "Unrelated to the agent." }
      - { text: "Run Kiro in Supervised mode", correct: false, explain: "That changes review workflow, not guidance." }
    source: https://kiro.dev/docs/steering/
  - q: "A team wants ESLint to run automatically every time the agent saves a TypeScript file, and a gate that blocks a risky tool call unless a precondition is met. Which pair of hook triggers fits?"
    type: single
    options:
      - { text: "PostFileSave with a file-path regex matcher, and PreToolUse", correct: true, explain: "Hooks are JSON files in .kiro/hooks with a trigger, optional matcher and an action (shell command or agent prompt); PreToolUse is documented for gating dangerous operations." }
      - { text: "Manual and Session End", correct: false, explain: "Those do not fire on file saves or gate tool use." }
      - { text: "Prompt Submit and Pre Compaction", correct: false, explain: "Not tied to file saves or tool gating." }
      - { text: "File Delete and Agent Stop", correct: false, explain: "Unrelated to linting on save." }
    source: https://kiro.dev/docs/hooks/
  - q: "A developer wants to keep .env files and private keys out of what the Kiro agent can read. Which feature does the documentation recommend?"
    type: single
    options:
      - { text: "A .kiroignore file with gitignore-style patterns (and permission deny rules)", correct: true, explain: ".kiroignore prevents Kiro from reading matching files; permissions.yaml deny rules can additionally block fs_read or fs_write on paths such as *.env and *.pem." }
      - { text: "Supervised mode", correct: false, explain: "The Kiro docs say supervised mode is a code review workflow, not a security control." }
      - { text: "Steering file saying 'do not read secrets'", correct: false, explain: "Instructions are not enforcement." }
      - { text: "Switching to Autopilot", correct: false, explain: "Autopilot applies changes immediately and does not restrict reading." }
    source: https://kiro.dev/docs/kiroignore/
  - q: "Which statements about Kiro permissions are correct? Choose TWO."
    type: multi
    options:
      - { text: "Rules are defined per capability (for example fs_read, fs_write, shell, mcp) with match patterns and an effect of allow, ask or deny", correct: true, explain: "The capability-based permissions system uses declarative rules in YAML." }
      - { text: "When rules conflict, deny takes priority over ask, which takes priority over allow", correct: true, explain: "Documented priority is deny > ask > allow > evaluate for tool actions." }
      - { text: "Supervised mode sandboxes the agent so it cannot write files", correct: false, explain: "In both modes the agent writes to disk; supervised mode tags changes for review and is not an isolation boundary." }
      - { text: "Workspace permissions cannot restrict shell commands", correct: false, explain: "Shell is a capability; example rules deny rm -rf * and sudo *." }
      - { text: "The agent always asks before any action regardless of rules", correct: false, explain: "Allowed rules proceed silently." }
    source: https://kiro.dev/docs/permissions/
  - q: "A company must keep Kiro API traffic from its VPC off the public internet. What does Kiro documentation say to create?"
    type: single
    options:
      - { text: "An interface VPC endpoint (AWS PrivateLink) using a Kiro service name such as com.amazonaws.us-east-1.q", correct: true, explain: "Kiro supports interface endpoints; listed service names include com.amazonaws.us-east-1.q and .codewhisperer, with private DNS names like q.us-east-1.amazonaws.com." }
      - { text: "A gateway endpoint for Kiro", correct: false, explain: "Gateway endpoints exist only for S3 and DynamoDB." }
      - { text: "A VPC peering connection to kiro.dev", correct: false, explain: "Not a documented approach." }
      - { text: "An internet gateway with a security group", correct: false, explain: "That exposes, not privatizes, the path." }
    source: https://kiro.dev/docs/privacy-and-security/vpc-endpoints/
  - q: "An individual developer on the Kiro Free Tier asks whether their code and prompts may be used to improve the service. What is documented?"
    type: single
    options:
      - { text: "Subject to opt-out, content may be used for service improvement; enterprise user content is not used for service improvement", correct: true, explain: "Kiro data protection lists tier-based behavior: Free and individual subscribers can opt out; enterprise users' content is not used." }
      - { text: "Content is never stored for any tier", correct: false, explain: "Kiro may store questions, responses and context, and inputs up to 60 days for abuse detection on the Free Tier." }
      - { text: "Content is used for training unless the user is in GovCloud", correct: false, explain: "Not the documented rule." }
      - { text: "Only enterprise users can opt out", correct: false, explain: "Free and individual tiers have an opt-out." }
    source: https://kiro.dev/docs/privacy-and-security/data-protection/
---

## 1. What it is and when to use it
Kiro is AWS's AI-powered, **agentic development environment** (IDE, CLI, Web and Mobile surfaces sharing one agent harness and one `.kiro/` project configuration). Its signature idea is **spec-driven development**: turn a prompt into requirements, design and tasks, then execute. This is the exam's "AI-assisted development tools" skill (generate, review, optimize code; spec-driven generation; security scanning) rather than a runtime service.

`[unverified]` Kiro evolves quickly (IDE 1.x, CLI V3 per docs); the exam tests concepts, not version numbers.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Specs**: three-phase workflow (Requirements or bug analysis -> Design -> Tasks) producing `requirements.md` (or `bugfix.md`), `design.md`, `tasks.md`. Types: **Feature specs** (Requirements-First or Design-First variants), **Bugfix specs** (current / expected / unchanged behavior), **Quick Spec**. Features include parallel task execution in dependency "waves", Analyze Requirements, and Correctness (property-based testing, IDE only).
- **Steering**: markdown in `.kiro/steering/` (workspace) or `~/.kiro/steering/` (global; workspace wins on conflict). Foundation files: `product.md`, `tech.md`, `structure.md`. Inclusion modes via front matter: `always` (default), `fileMatch` (glob), `manual` (`#name` in chat), `auto` (description match). `AGENTS.md` is supported.
- **Hooks**: JSON in `.kiro/hooks/` with `trigger`, optional `matcher`, `action` (`command` shell, or `agent` prompt), `timeout` (default 60 s), `enabled`. Triggers include Prompt Submit, Agent Stop, Session Start, **Pre Tool Use**, **Post Tool Use**, File Create/Save/Delete, Pre/Post Task Execution, Pre/Post Compaction (availability varies by surface).
- **MCP**: local stdio and remote (HTTP/SSE) servers configured in an MCP JSON config; **Powers** bundle MCP tools plus knowledge that activate on demand.
- **Permissions**: capability-based rules (`fs_read`, `fs_write`, `shell`, `web_fetch`, `mcp`, `subagent`...), effects allow/ask/deny, priority deny > ask > allow; user and workspace scopes. **Autopilot vs Supervised** changes the review workflow only. **`.kiroignore`** blocks file reads.
- **Other**: custom agents, agent skills, sub-agents, checkpoints and rewind, compaction, cloud sessions (Web), model selection incl. an "Auto" router.
- **Pricing (kiro.dev/pricing as fetched)**: credit-based; Free 50 credits/month; Pro $20 (1,000), Pro+ $40 (2,000), Pro Max $100 (5,000), Power $200 (10,000); add-on credits $0.04 each; team credit pooling $20/seat with 500 credits. `[verify current figures]`
- **Data**: Free and individual tiers: content may be used for service improvement subject to opt-out and stored in us-east-1; enterprise: not used; inputs may be stored up to 60 days for abuse detection (Free). TLS 1.2+ in transit; AWS-owned KMS keys at rest. Uses Amazon Bedrock cross-region inference.

## 3. Architecture and integration patterns
- **Idea to PR**: spec in IDE -> tasks run (parallel waves) -> hooks lint/test on save -> agent stop hook runs the build -> push; continue from CLI or Web for multi-repo changes.
- **AWS-aware coding**: add AWS documentation or other MCP servers (or Powers) for current service guidance.
- **Team governance**: share steering through version control or MDM, central subscriptions via IAM Identity Center, prompt logging to a customer S3 bucket for enterprise users, VPC endpoints (PrivateLink) for private connectivity.
- **Security gates**: `PreToolUse` hooks, permission deny rules for `*.env`, `*.pem`, `rm -rf *`, `sudo *`, `.kiroignore` for secrets, credential scoping and workspace isolation.

## 4. Exam focus
**Signal keywords -> answer**
- "spec-driven development", "requirements, design, tasks", "acceptance criteria" -> **Kiro specs**
- "persistent project conventions", "coding standards for the agent" -> **steering**
- "automate on file save / before tool use" -> **hooks**
- "connect agent to external tools/docs" -> **MCP / Powers**
- "keep secrets from the agent" -> **.kiroignore, permissions deny, credential scoping**
- "agentic IDE from AWS" -> **Kiro** (not a runtime hosting service)

| X vs Y | X | Y |
|---|---|---|
| Steering vs hooks | Passive guidance loaded into context | Active event-driven automation |
| Specs vs vibe chat | Structured plan, traceable tasks | Iterative exploration |
| Autopilot vs Supervised | Changes applied immediately | Diff review before continuing (not a security control) |
| Kiro vs AgentCore | Dev-time coding assistant | Runtime platform to host production agents |
| Kiro vs Quick | Developers writing code | Business users and analytics |

**Traps**: Supervised mode is not a sandbox; steering text is not enforcement; free/individual tier data policy differs from enterprise; Kiro is distinct from Bedrock AgentCore and Quick; hooks `Prompt Submit` cannot block in CLI.

## 5. Security, governance, cost, and performance
- Treat generated code as untrusted: review diffs, run tests/scans, keep secrets out of context.
- Least privilege: deny rules for destructive shell commands and secrets; only install MCP servers from trusted sources (install links show a confirmation dialog).
- Cost: credits consumed per request by model multiplier; pooling and usage limits for teams.
- Productivity: parallel spec tasks, compaction for long sessions, checkpoints for rollback.

## 6. Diagram
Kiro workflow: developer -> steering -> spec -> agent -> hooks and MCP, bounded by permissions and `.kiroignore`.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://kiro.dev/docs/ (overview, surfaces)
- https://kiro.dev/docs/specs/ (specs)
- https://kiro.dev/docs/specs/feature-specs/ (requirements-first vs design-first)
- https://kiro.dev/docs/steering/ (steering and inclusion modes)
- https://kiro.dev/docs/hooks/ (hook schema)
- https://kiro.dev/docs/hooks/types/ (triggers)
- https://kiro.dev/docs/mcp/ (MCP)
- https://kiro.dev/docs/permissions/ (permissions)
- https://kiro.dev/docs/kiroignore/ (ignore file)
- https://kiro.dev/docs/powers/ (powers)
- https://kiro.dev/docs/privacy-and-security/ (supervised vs autopilot)
- https://kiro.dev/docs/privacy-and-security/data-protection/ (data use)
- https://kiro.dev/docs/privacy-and-security/vpc-endpoints/ (PrivateLink)
- https://kiro.dev/pricing/ (plans)
