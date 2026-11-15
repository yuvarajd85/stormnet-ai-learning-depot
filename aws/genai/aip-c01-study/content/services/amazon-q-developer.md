---
id: svc-amazon-q-developer
kind: service
domain: services
title: "Amazon Q Developer and Kiro"
tasks: ["2.5"]
skills: []
services: ["Amazon Q Developer", "Kiro"]
sources:
  - https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/what-is.html
  - https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/
  - https://aws.amazon.com/compare/kiro-and-q-developer/
  - https://kiro.dev/docs/
quiz:
  - q: "A developer wants AI assistance to generate, refactor, and test code for a Bedrock-based application, and a platform team wants repeatable project standards applied automatically by the assistant. Which documented Kiro capability addresses the standards requirement?"
    type: single
    options:
      - { text: "Steering, which automatically enforces project standards", correct: true, explain: "Kiro docs list Steering for enforcing project standards." }
      - { text: "Amazon Q Developer inline suggestions only", correct: false, explain: "Inline suggestions do not encode project standards." }
      - { text: "Amazon Lex slot types", correct: false, explain: "Unrelated dialog concept." }
      - { text: "CloudWatch Logs Insights", correct: false, explain: "An observability tool, not a coding assistant." }
    source: https://kiro.dev/docs/
  - q: "Which dates and facts about Amazon Q Developer are documented in the AWS end-of-support announcement? Choose TWO."
    type: multi
    options:
      - { text: "New sign-ups were blocked from May 15, 2026", correct: true, explain: "Stated in the announcement." }
      - { text: "IDE plugins and paid subscriptions reach end of support on April 30, 2027", correct: true, explain: "Stated in the announcement." }
      - { text: "The AWS Management Console experience was discontinued the same day", correct: false, explain: "Console, documentation, and chat app access continue unchanged." }
      - { text: "Kiro is a successor feature inside Amazon Lex", correct: false, explain: "Kiro is a spec-driven agentic development environment." }
      - { text: "All Q Developer support ended May 15, 2026", correct: false, explain: "Only new sign-ups were blocked then." }
    source: https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/
  - q: "What is the documented purpose of Kiro Hooks?"
    type: single
    options:
      - { text: "Automating actions based on agent activities", correct: true, explain: "Listed in Kiro docs as automation triggered by agent activity." }
      - { text: "Hosting foundation models", correct: false, explain: "Not a Kiro feature." }
      - { text: "Encrypting prompts at rest", correct: false, explain: "Not what Hooks do." }
      - { text: "Billing consolidation", correct: false, explain: "Unrelated." }
    source: https://kiro.dev/docs/
  - q: "An engineer asks where the Amazon Q Developer chat in the AWS Management Console went. What is documented?"
    type: single
    options:
      - { text: "It is now the AWS assistant; Q Developer in the IDE and command line keeps its name", correct: true, explain: "Stated in the Q Developer user guide." }
      - { text: "It became Kiro Web", correct: false, explain: "Not documented." }
      - { text: "It was merged into Amazon Q Business", correct: false, explain: "Q Business is a separate product." }
      - { text: "It was removed without replacement", correct: false, explain: "Replaced by the AWS assistant." }
    source: https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/what-is.html
  - q: "Which tasks does the exam guide associate with Amazon Q Developer in GenAI applications? Choose TWO."
    type: multi
    options:
      - { text: "Generating and refactoring code, code suggestions for API assistance", correct: true, explain: "Exam skill 2.5.4 examples." }
      - { text: "GenAI-specific error pattern recognition for troubleshooting FM applications", correct: true, explain: "Exam skill 2.5.6 example." }
      - { text: "Serving as the vector store for RAG", correct: false, explain: "Not a Q Developer function." }
      - { text: "Redacting PII from transcripts", correct: false, explain: "Transcribe/Comprehend function." }
      - { text: "Hosting guardrails", correct: false, explain: "Bedrock Guardrails function." }
    source: https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/what-is.html
---

## 1. What it is and when to use it
**Amazon Q Developer** is a GenAI conversational assistant that helps understand, build, extend, and operate AWS applications. In an IDE it chats about code, gives inline completions, generates new code, scans for security vulnerabilities, and performs upgrades/optimizations. It is built on Amazon Bedrock (automated abuse detection applies).

**Kiro** is documented as an AI-powered development environment (spec-driven, agentic) that builds software "from prototype to production"; one agent powers IDE, CLI, Web, Mobile, and "Crew" (autonomous agent with scheduling and memory). AWS positions Kiro as the replacement for Q Developer IDE plugins.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Lifecycle** (from AWS DevOps blog): new sign-ups blocked **May 15, 2026**; IDE plugins and paid subscriptions end of support **April 30, 2027**. Console, docs, and chat apps (Slack, Teams) continue.
- Console chat is now the **AWS assistant**; Q Developer in IDE and CLI keeps its name.
- Q Developer pricing: Free tier and Pro subscription; Free-tier sign-in with AWS Builder ID.
- **Kiro features**: Specs (requirements and design before code), Steering (standards enforcement), Hooks (automation on agent events), MCP (external tools), Permissions, Skills & Powers, custom subagents. Config in `.kiro/` is shared across surfaces.
- Migration hints from AWS: Java upgrades -> AWS Transform custom; .NET modernization -> AWS Transform full-stack Windows.
- Specific Kiro pricing/credit limits: not verified [unverified].

## 3. Architecture and integration patterns
- Dev loop for GenAI apps: Kiro spec -> generate Bedrock client code, IaC (CDK/CloudFormation) -> tests -> hooks run checks. MCP lets the agent reach docs, AWS APIs, or internal tools.
- Operate loop: Q Developer / AWS assistant helps analyze errors; pair with CloudWatch Logs Insights and X-Ray (exam skill 2.5.6).

## 4. Exam focus
**Signal keywords**: "developer productivity", "code suggestions", "refactor", "generate unit tests for AI components", "spec-driven", "agentic IDE" -> Kiro / Q Developer.

| Need | Q Developer (IDE) | Kiro | Bedrock Agents |
|---|---|---|---|
| Assist developers writing code | Yes (retiring IDE plugins 2027-04-30) | Yes, spec-driven | No |
| Runtime agent inside your app | No | No | Yes |
| Enterprise Q&A over company docs | No | No | Via KB |

**Traps**
- Q Developer and Kiro are dev-time tools; they are not runtime components of the GenAI application.
- Q Developer is not Q Business.
- Do not state that all Q Developer access ends in 2026; only sign-ups were blocked.

## 5. Security, governance, cost, and performance
- Generated code must still go through review, SAST, and IAM least-privilege checks; Q Developer includes vulnerability scanning in IDE.
- Kiro Permissions control agent access levels; use steering for secure-by-default patterns.
- Cost: subscription-based; evaluate before standardizing org-wide.

## 6. Diagram
No diagram: developer tooling, no runtime data path.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/what-is.html (capabilities, AWS assistant rename, EOS notice)
- https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/ (dates, Kiro successor, migration)
- https://aws.amazon.com/compare/kiro-and-q-developer/ (Kiro vs Q Developer)
- https://kiro.dev/docs/ (Kiro features and surfaces; vendor docs, not docs.aws.amazon.com)
