---
id: svc-bedrock-prompt-management
kind: service
domain: services
title: "Amazon Bedrock Prompt Management"
tasks: ["1.6", "3.4"]
skills: []
services: ["Amazon Bedrock Prompt Management"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-create.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-deploy.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-version-create.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-optimize.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html
quiz:
  - q: "A team keeps editing prompt text directly in application code, causing untracked changes in production. They want reusable, parameterized prompts with immutable release snapshots. What should they use?"
    type: single
    options:
      - { text: "Bedrock Prompt Management with variables and prompt versions", correct: true, explain: "Prompts support {{variable}} placeholders; CreatePromptVersion snapshots the DRAFT into numbered, incrementing versions." }
      - { text: "Store prompts in model invocation logs", correct: false, explain: "Logs record calls; they are not a prompt repository." }
      - { text: "Bedrock Guardrails versions", correct: false, explain: "Guardrail versions version safeguards, not prompt text." }
      - { text: "Provisioned Throughput", correct: false, explain: "Capacity purchase; unrelated." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-version-create.html
  - q: "How do you include a variable in a Prompt Management prompt?"
    type: single
    options:
      - { text: "Use double curly braces, such as {{customerName}}", correct: true, explain: "Docs: double curly braces; each variable appears under Test variables." }
      - { text: "Use $variable$ placeholders", correct: false, explain: "That syntax is for Knowledge Base prompt templates ($query$, $search_results$)." }
      - { text: "Use %s format specifiers", correct: false, explain: "Not supported." }
      - { text: "Variables are not supported", correct: false, explain: "Variables are a core concept." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-create.html
  - q: "A developer wants to compare three prompt wordings and two models side by side before choosing. Which feature supports this?"
    type: single
    options:
      - { text: "Prompt variants and Compare variants in the prompt builder (up to three variants)", correct: true, explain: "Variants hold different message/model/inference configs; the comparison view lets you add up to three variants." }
      - { text: "Prompt caching", correct: false, explain: "Cost/latency optimization." }
      - { text: "Cross-Region inference", correct: false, explain: "Routing." }
      - { text: "Model distillation", correct: false, explain: "Customization of a smaller model." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-create.html
  - q: "Which statements about integrating a managed prompt into a workflow are correct? Choose TWO."
    type: multi
    options:
      - { text: "A flow Prompt node can reference a Prompt Management prompt by promptArn", correct: true, explain: "Prompt node sourceConfiguration supports resource.promptArn or an inline definition." }
      - { text: "A prompt can enable prompt caching (for supported models) using the CHAT template type", correct: true, explain: "Docs: caching requires the CHAT template type; options cache tools, system, and messages." }
      - { text: "Versions are mutable so you can patch production in place", correct: false, explain: "Versions are snapshots; edit the DRAFT and create a new version." }
      - { text: "Prompt optimization rewrites prompts using your evaluation dataset by default", correct: false, explain: "Simple optimization is a fast heuristic rewrite for one short prompt/model; evaluation-driven optimization is a separate Advanced Prompt Optimization feature." }
      - { text: "Prompts can only target foundation models, never agents", correct: false, explain: "A variant may specify genAiResource for an agent (console testing only)." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html
  - q: "A prompt is about 800 tokens and written for Claude 3 Sonnet. The team wants a quick automated rewrite tuned to the target model. What feature applies and what is a limit?"
    type: single
    options:
      - { text: "Prompt optimization (OptimizePrompt); best for prompts of about 1k tokens or less, one target model, no evaluation data", correct: true, explain: "Simple optimization performs a heuristic rewrite for one chosen model." }
      - { text: "Model Evaluations LLM-as-judge", correct: false, explain: "Scores outputs; does not rewrite prompts." }
      - { text: "Guardrails contextual grounding", correct: false, explain: "Hallucination check." }
      - { text: "Knowledge base query decomposition", correct: false, explain: "Retrieval technique." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-optimize.html
  - q: "A prompt in Prompt Management has a customer-sensitive template. How can it be encrypted with your own key?"
    type: single
    options:
      - { text: "Choose Customize encryption settings and select a customer managed KMS key when creating the prompt", correct: true, explain: "Otherwise an AWS managed key is used." }
      - { text: "Prompts cannot be encrypted", correct: false, explain: "They are encrypted; you can choose the key." }
      - { text: "Enable invocation logging with SSE-S3", correct: false, explain: "Applies to logs." }
      - { text: "Use a Guardrail", correct: false, explain: "Guardrails filter content; they do not encrypt prompt resources." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-create.html
---

## 1. What it is and when to use it
Prompt Management lets you create, edit, test, version, and reuse prompts as first-class Bedrock resources, with variables, model and inference settings, and variants for comparison. Use it when scenarios mention prompt governance, versioning/rollback, A/B comparison, or sharing prompts across apps and flows.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Prompt**, **variable** (`{{var}}`), **variant** (alternative message/model/inference config), **prompt builder** (console visual tool).
- Target: a foundation model or inference profile (`modelId`), or an agent (`genAiResource`, console testing only).
- Template types: `TEXT` or `CHAT` (CHAT only for Converse-compatible models; required for prompt caching).
- Base inference params: `maxTokens`, `stopSequences`, `temperature`, `topP`; model-specific via `additionalModelRequestFields` (for example `top_k`). CHAT prompts can include system prompt, history, tools, and reasoning settings (model dependent).
- Prompt caching options in the prompt: None, Tools, Tools + system, Tools + system + messages.
- Compare up to three variants in the console.
- Lifecycle: save creates/updates the `DRAFT`; `CreatePromptVersion` snapshots it; versions are numbered incrementally from 1.
- `CreatePrompt` requires `name`, `variants`, `defaultVariant`; supports `tags`, `clientToken`, KMS key.
- Prompt optimization (`OptimizePrompt` on the agent runtime endpoint): simple heuristic rewrite for one prompt and one target model, best at about 1k tokens or less; streams `analyzePromptEvent` and `optimizedPromptEvent`. Evaluation-driven optimization is separate (Advanced Prompt Optimization; not covered here).
- Pricing: no separate charge named in fetched docs for Prompt Management itself [unverified]; you pay for model inference.

## 3. Architecture and integration patterns
- Reference a prompt in a Flow Prompt node via `promptArn`.
- Use a prompt version when running inference (docs say you can specify the prompt when running model inference; exact Converse parameters not captured here [unverified]).
- Combine with Guardrails (flow Prompt node `guardrailConfiguration`) and Model Evaluations to compare variants quantitatively.
- Promotion pattern: iterate on DRAFT, evaluate, snapshot a version, point the app or flow alias at that version.

## 4. Exam focus
**Signal keywords**: "centrally manage/reuse prompts", "version prompts", "roll back prompt change", "A/B compare prompts", "parameterized prompt" -> Prompt Management.

| Prompt Management | Prompt Flows |
|---|---|
| Stores/versions single prompts | Orchestrates multi-step workflows (prompt, KB, agent, Lambda, condition) |
| Variants compare outputs | Nodes and connections, aliases for deployment |
| Used inside flows via Prompt node | Can inline prompts or reference managed ones |

| Prompt Management | Knowledge Base prompt template |
|---|---|
| `{{variable}}` | `$query$`, `$search_results$` |

**Traps**
- Versions are immutable; changes require a new version.
- Caching in a prompt needs the CHAT type and model support.
- Prompt optimization is not evaluation-based.
- It does not enforce safety; add Guardrails.

## 5. Security, governance, cost, and performance
- KMS customer managed key option; IAM controls on prompt create/version/invoke; tagging supported.
- Governance: immutable versions give an audit trail of what was in production.
- Cost: model tokens; caching lowers repeated-prefix cost.
- Performance: prompt optimization and caching; keep static content at prompt start.

## 6. Diagram
No diagram: Prompt Management is a repository-and-versioning feature without a meaningful multi-component architecture (its flow integration is shown on the Prompt Flows page).

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management.html (concepts, workflow)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-create.html (variables, variants, API fields, caching)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-deploy.html and prompt-management-version-create.html (versions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-optimize.html (optimization)
- https://docs.aws.amazon.com/bedrock/latest/userguide/flows-nodes.html (Prompt node integration)
