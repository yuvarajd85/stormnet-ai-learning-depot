---
id: svc-amazon-q-business
kind: service
domain: services
title: "Amazon Q Business and Amazon Quick"
tasks: []
skills: []
services: ["Amazon Q Business", "Amazon Q Business Apps", "Amazon Quick"]
sources:
  - https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/what-is.html
  - https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/how-it-works.html
  - https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/tiers.html
  - https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/purpose-built-qapps.html
  - https://docs.aws.amazon.com/quick/latest/userguide/what-is.html
  - https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html
quiz:
  - q: "HR wants a no-code, managed assistant that answers benefits questions from SharePoint and S3 content, honors each employee's document permissions, shows citations, and requires no prompt or model engineering. Which is the best fit?"
    type: single
    options:
      - { text: "Amazon Q Business", correct: true, explain: "A fully managed GenAI assistant giving permissions-aware responses with citations over enterprise sources." }
      - { text: "Amazon Bedrock InvokeModel with a custom UI", correct: false, explain: "Possible but you would build retrieval, ACL enforcement, and UI yourself." }
      - { text: "Amazon Comprehend custom classification", correct: false, explain: "A text classification service, not a Q&A assistant." }
      - { text: "Amazon Lex with a Lambda fulfillment only", correct: false, explain: "Lex handles dialog; it does not provide permissions-aware enterprise retrieval by itself." }
    source: https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/what-is.html
  - q: "A Lite-plan user reports they can no longer create or run Amazon Q Apps. What is the documented cause?"
    type: single
    options:
      - { text: "Since July 1, 2024 Q Apps are available only to Amazon Q Business Pro subscribers", correct: true, explain: "Lite users must upgrade to Pro; Q Apps created by non-upgraded Lite users were deleted as of August 30, 2024." }
      - { text: "Q Apps require an Enterprise index rather than a Starter index", correct: false, explain: "Index type is independent of subscription tier." }
      - { text: "Q Apps require a Kendra retriever", correct: false, explain: "No such requirement in docs." }
      - { text: "Q Apps are only available through anonymous applications", correct: false, explain: "Not stated; Q Apps are tied to Pro subscriptions." }
    source: https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/tiers.html
  - q: "Which statements about Amazon Q Business index types are correct? Choose TWO."
    type: multi
    options:
      - { text: "The Enterprise index runs in 3 Availability Zones and includes customer managed key encryption support", correct: true, explain: "Per the tiers page." }
      - { text: "The Starter index is intended for proof-of-concept or developer workloads and runs in 1 AZ", correct: true, explain: "Per the tiers page." }
      - { text: "The Starter index includes customer managed key encryption", correct: false, explain: "CMK support is listed for the Enterprise index." }
      - { text: "The Enterprise index includes 100,000 documents while Starter includes 20,000", correct: false, explain: "Both list up to 20,000 documents or 200 MB of extracted text, whichever is reached first." }
      - { text: "Index type determines whether Q Apps are available", correct: false, explain: "Q Apps depend on the Pro user subscription." }
    source: https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/tiers.html
  - q: "A company attaches a Kendra index to Q Business, but data sources in Kendra do not use email-ID-based filtering. What will Q Business answer from?"
    type: single
    options:
      - { text: "Only public documents", correct: true, explain: "Q Business relays the user's email ID to Kendra; without email-ID filtering, responses are generated only from public documents." }
      - { text: "All documents regardless of ACL", correct: false, explain: "That would break permissions-awareness; docs say public only." }
      - { text: "No documents; the query fails", correct: false, explain: "It still answers from public documents." }
      - { text: "Documents the IAM role of the admin can access", correct: false, explain: "Not how filtering works." }
    source: https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html
  - q: "A security architect asks what Amazon Quick is relative to QuickSight. Which statement matches AWS documentation?"
    type: single
    options:
      - { text: "Quick evolved from QuickSight; Amazon Quick Sight continues as a feature within Quick, and existing QuickSight APIs and SDKs keep working", correct: true, explain: "Stated in the Quick user guide." }
      - { text: "Quick is a rename of Amazon Q Developer", correct: false, explain: "Not documented; Q Developer is a separate coding assistant." }
      - { text: "Quick replaces Bedrock Knowledge Bases", correct: false, explain: "Quick Index grounds Quick's own responses; it is not a KB replacement." }
      - { text: "QuickSight APIs were removed when Quick launched", correct: false, explain: "Docs say existing APIs, SDKs, and integrations continue to work." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/what-is.html
  - q: "Choose TWO features documented as part of Amazon Quick."
    type: multi
    options:
      - { text: "Quick Flows for AI-powered workflow automation", correct: true, explain: "Listed in the Quick feature list." }
      - { text: "Quick Research producing cited reports across web and your data", correct: true, explain: "Listed in the Quick feature list." }
      - { text: "SageMaker Ground Truth labeling", correct: false, explain: "Unrelated service." }
      - { text: "Amazon Lex bot builder", correct: false, explain: "Separate service." }
      - { text: "Amazon Textract Queries", correct: false, explain: "Separate service." }
    source: https://docs.aws.amazon.com/quick/latest/userguide/what-is.html
---

## 1. What it is and when to use it
**Amazon Q Business** is a fully managed GenAI assistant that answers questions, summarizes, generates content, and completes tasks over your enterprise data, with permissions-aware responses and citations. **Amazon Q Apps** are lightweight purpose-built apps users create from conversations (Pro tier only). **Amazon Quick** is documented as an AI-powered service for automating tasks, analyzing data, building web apps and doing research; it "evolved from Amazon QuickSight", and Quick Sight is now a feature inside Quick.

Status: the Q Business docs banner states Q Business is no longer open to new customers and points to Amazon Quick for similar capabilities. Existing Q Business users can connect their Q Business applications to Quick (per search-result docs excerpts) [unverified for details].

## 2. Key concepts, limits, quotas, pricing dimensions
- **Application environment** with web experience, retriever (native index or Kendra), data source connectors, plugins, guardrails/chat controls.
- **Identity**: IAM Identity Center (preferred, org or account instance) or IAM federation via OIDC (preferred) / SAML. IdC deduplicates subscriptions across Q Business apps and Quick accounts sharing an instance.
- **Index types**: Starter (PoC; 1 AZ) and Enterprise (production; 3 AZ; CMK encryption). Each lists up to 20,000 documents or 200 MB of extracted text per unit (whichever first) and up to 100 hours connector usage.
- **Subscription tiers**: Lite (Q&A on knowledge bases, file upload, SSO web experience, browser extensions; no plugins) vs Pro (adds LLM-knowledge Q&A, content generation, Q Apps, built-in and custom plugins, integrations such as Slack/Teams, chat orchestration).
- **Pricing dimensions**: per-user subscription (prorated on create/upgrade; downgrades apply next month; charged after first use) plus index capacity.
- **Behavior**: conversation history kept 30 days; LLM-knowledge responses enabled by default on app creation; admins can restrict to enterprise data only; hallucination mitigation checks supported chat responses; anonymous applications possible for public scenarios.
- **Q Apps**: enabled by default on new apps; cards (input, text output, plugin, file upload); sharing, verified apps, programmatic API.
- **Quick features**: Quick Sight, Flows, Automate, Index, Research, Apps in Quick; MCP and OpenAPI for connectivity; plans (Free, Plus) or console provisioning with IdC/IAM federation.

## 3. Architecture and integration patterns
User -> web experience / Slack / Teams / browser extension -> Q Business retriever -> connectors (S3, SharePoint, Salesforce...) with ACLs -> response with citations. Optional Kendra index as retriever; plugins for actions (e.g., create ticket); data accessors to share the index with verified ISVs; embed web experience in apps.

## 4. Exam focus
**Signal keywords**: "no-code", "fully managed", "enterprise assistant", "permissions-aware", "citations", "help desk", "Slack/Teams integration" -> Q Business. "Reusable task apps from chats" -> Q Apps.

| Requirement | Q Business | Bedrock KB + Agent | Kendra |
|---|---|---|---|
| Ready-made UI + generation | Yes | Build it | No (search only) |
| Full control of FM/prompt/orchestration | Limited (admin chat controls) | Yes | N/A |
| Per-user subscription pricing | Yes | Pay per use | Index capacity |
| Custom agent tools | Plugins | Action groups / MCP | N/A |

**Traps**
- Lite vs Pro: plugins, Q Apps, and LLM-knowledge Q&A need Pro.
- Q Business is not a developer tool for building custom RAG pipelines; those use Bedrock.
- Do not confuse Quick (GenAI workspace evolved from QuickSight) with Amazon Q Developer.

## 5. Security, governance, cost, and performance
- Responses limited to content the user can access; IdC groups; CMK on Enterprise index.
- Global/topic guardrails and chat controls; Bedrock automated abuse detection applies.
- Cost levers: subscription tier mix (Lite for broad Q&A, Pro for power users), index units, connector sync schedule.

## 6. Diagram
No diagram: managed-service overview; flows are covered on Kendra and task pages.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/what-is.html (overview, availability banner, Quick relationship)
- https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/how-it-works.html (identity, workflow, 30-day history)
- https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/tiers.html (index types, Lite/Pro, subscriptions)
- https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/purpose-built-qapps.html (Q Apps)
- https://docs.aws.amazon.com/quick/latest/userguide/what-is.html (what Amazon Quick is)
- https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html (Kendra with Q Business email filtering)
