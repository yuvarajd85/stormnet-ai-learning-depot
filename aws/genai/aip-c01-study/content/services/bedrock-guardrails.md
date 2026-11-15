---
id: svc-bedrock-guardrails
kind: service
domain: services
title: "Amazon Bedrock Guardrails"
tasks: ["1.6", "3.1", "3.2", "3.4"]
skills: []
services: ["Amazon Bedrock Guardrails"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-how.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-components.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-tiers.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-enforcements.html
diagram:
  nodes:
    - { id: app, label: "Application", x: 0, y: 0, what: "Calls Converse/InvokeModel with guardrailConfig, or ApplyGuardrail directly", why: "Single place to attach safeguards", tip: "Input tags (guardContent) mark user text to evaluate" }
    - { id: in, label: "Input check", x: 220, y: 0, what: "Policies evaluated in parallel on the prompt", why: "Block before spending FM tokens", tip: "Blocked input: you pay guardrail, not FM inference" }
    - { id: fm, label: "Foundation model", x: 440, y: 0, what: "Text/chat FM (not embedding, rerank, image generation)", why: "Generates the response", tip: "Skipped entirely when input is blocked" }
    - { id: out, label: "Output check", x: 660, y: 0, what: "Blocks, masks PII, checks grounding", why: "Protect users and data", tip: "Contextual grounding runs on output only" }
    - { id: api, label: "ApplyGuardrail", x: 220, y: 140, what: "Standalone evaluation of any text, no FM call", why: "Works with any model, RAG pre-retrieval checks", tip: "source = INPUT or OUTPUT" }
  edges:
    - { from: app, to: in, label: "prompt" }
    - { from: in, to: fm, label: "pass" }
    - { from: fm, to: out, label: "response" }
    - { from: app, to: api, label: "direct" }
quiz:
  - q: "A company uses a self-hosted model outside Bedrock but wants the same PII and topic policies it configured in Bedrock. Which API supports this?"
    type: single
    options:
      - { text: "ApplyGuardrail, with source INPUT and OUTPUT", correct: true, explain: "ApplyGuardrail evaluates any text against a guardrail without invoking a foundation model." }
      - { text: "Converse with guardrailConfig", correct: false, explain: "Applies guardrails around Bedrock model calls only." }
      - { text: "InvokeModelWithResponseStream", correct: false, explain: "Also a Bedrock model invocation." }
      - { text: "StartIngestionJob", correct: false, explain: "Knowledge base ingestion API." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html
  - q: "A RAG assistant must block answers that introduce facts not in the retrieved passages and answers that ignore the user's question. Which guardrail policy?"
    type: single
    options:
      - { text: "Contextual grounding check with grounding and relevance thresholds", correct: true, explain: "Grounding checks factual support in the source; relevance checks the response answers the query. Thresholds range 0 to 0.99." }
      - { text: "Denied topics", correct: false, explain: "Blocks defined subject areas, not unsupported claims." }
      - { text: "Word filters", correct: false, explain: "Exact word/phrase matching." }
      - { text: "Sensitive information filters", correct: false, explain: "Detects PII and regex patterns." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html
  - q: "A developer's InvokeModel request concatenates a system prompt and user input but the prompt attack filter never triggers on obvious jailbreak text. What is the most likely fix?"
    type: single
    options:
      - { text: "Wrap the user input in guardrail input tags (guardContent with a tag suffix)", correct: true, explain: "With InvokeModel, you must use input tags to mark user input; without tags, prompt attacks are not filtered." }
      - { text: "Raise the contextual grounding threshold", correct: false, explain: "Unrelated to prompt attacks." }
      - { text: "Enable automated reasoning", correct: false, explain: "Automated Reasoning does not protect against prompt injection per docs." }
      - { text: "Use cross-Region inference on the model", correct: false, explain: "Routing feature; does not affect guardrail tagging." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
  - q: "A summarization app for call transcripts must keep the summaries but remove customer names and card numbers rather than rejecting the request. Which configuration? "
    type: single
    options:
      - { text: "Sensitive information filter with ANONYMIZE (mask) action for the PII types", correct: true, explain: "Mask replaces PII with its type tag such as {NAME}; BLOCK would reject the content." }
      - { text: "Sensitive information filter with BLOCK action", correct: false, explain: "Blocks the whole input/response and returns the blocked message." }
      - { text: "Word filter with profanity list", correct: false, explain: "Not PII detection." }
      - { text: "Denied topic for personal data", correct: false, explain: "Would block, not redact." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
  - q: "A health-insurance chatbot must give answers provably consistent with eligibility rules written in a policy document, with explanations of why. Which feature, and which limitation applies? Choose TWO."
    type: multi
    options:
      - { text: "Automated Reasoning checks, which validate responses against logical rules extracted from your document", correct: true, explain: "They use formal logic to give structured feedback on valid/invalid findings." }
      - { text: "It operates in detect mode and does not support streaming APIs", correct: true, explain: "Docs state findings are returned rather than blocking, and streaming APIs are not supported." }
      - { text: "It also provides prompt injection protection", correct: false, explain: "Docs explicitly say it provides no prompt injection protection; combine with content filters." }
      - { text: "It supports all languages", correct: false, explain: "Currently English (US) only." }
      - { text: "It detects off-topic responses", correct: false, explain: "Use topic policies for that." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html
  - q: "A platform team wants every Bedrock invocation in all member accounts to be checked by a central guardrail, without relying on application developers. What should they use?"
    type: single
    options:
      - { text: "Guardrails enforcement through an AWS Organizations Amazon Bedrock policy (BEDROCK_POLICY) referencing a versioned guardrail", correct: true, explain: "Organization-level enforcement applies the guardrail to model invocations across OUs/accounts; account-level uses PutEnforcedGuardrailConfiguration." }
      - { text: "An SCP denying InvokeModel", correct: false, explain: "Blocks use rather than adding safeguards." }
      - { text: "Ask each team to add guardrailConfig", correct: false, explain: "Relies on developers and is not enforced." }
      - { text: "Model invocation logging", correct: false, explain: "Records only." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-enforcements.html
  - q: "Which statements about guardrail cost and flow are correct? Choose TWO."
    type: multi
    options:
      - { text: "If the guardrail blocks the input prompt, you are charged for guardrail evaluation but not for FM inference", correct: true, explain: "Docs: blocked input discards inference and no FM charge." }
      - { text: "Input is evaluated against configured policies in parallel for latency", correct: true, explain: "Docs state parallel evaluation per policy." }
      - { text: "Guardrails can be attached to embedding models", correct: false, explain: "Embedding, reranking, and image generation models do not support guardrails." }
      - { text: "Guardrails are free when used with Converse", correct: false, explain: "Charges apply per configured policy." }
      - { text: "Blocked responses are not charged for the FM call", correct: false, explain: "If the response is blocked, you still pay for inference plus guardrail evaluation." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-how.html
---

## 1. What it is and when to use it
Bedrock Guardrails provides configurable safeguards for GenAI apps: it evaluates user inputs and model responses against policies and blocks, masks, or flags content. Use it for content safety, PII protection, topic restriction, prompt-attack defense, RAG hallucination control, and policy-consistency validation. It works with Bedrock FMs, Agents, and Knowledge Bases, and via `ApplyGuardrail` with any model.

## 2. Key concepts, limits, quotas, pricing dimensions
| Policy | What it does | Notes |
|---|---|---|
| Content filters | Hate, Insults, Sexual, Violence, Misconduct, Prompt Attack; strength NONE/LOW/MEDIUM/HIGH per category | Text and image; Standard tier extends to code elements |
| Prompt attack | Jailbreak, prompt injection, prompt leakage (Standard only) | Input only; requires input tags with InvokeModel; does not evaluate tool results |
| Denied topics | Block defined subjects | Definition max 200 chars (Classic), 1,000 (Standard) |
| Word filters | Custom words/phrases + managed profanity | Exact, case-insensitive whole-word |
| Sensitive information | Built-in PII types (name, address, email, SSN, card numbers, AWS keys, etc.) + custom regex | Actions BLOCK, ANONYMIZE (mask), NONE; probabilistic ML; no regex lookaround |
| Contextual grounding | Grounding and relevance scores vs thresholds 0 to 0.99 | Needs grounding_source, query, content to guard; max 100,000 / 1,000 / 5,000 chars; output only |
| Automated Reasoning checks | Validate responses against logical rules from your docs | Detect mode only, English (US), no streaming, no prompt-injection protection; not supported in enforcements |

- Versions: working draft + immutable numbered versions; `guardrailIdentifier` + `guardrailVersion`.
- Tiers: Classic (English, French, Spanish) vs Standard (broad languages, code, prompt leakage, requires cross-Region inference).
- Actions per policy: BLOCK or NONE (detect and return info).
- Charges are per configured policy (text units); blocked input incurs no FM charge.
- `ApplyGuardrail`: `source` INPUT/OUTPUT, returns `action` (GUARDRAIL_INTERVENED/NONE), `outputs`, `assessments`; `outputScope: FULL` for debugging.
- Unsupported for guardrails: embedding, reranking, image generation models.

## 3. Architecture and integration patterns
- Converse/InvokeModel with `guardrailConfig`; streaming supports guardrails (grounding can flag only after full stream).
- RAG: ApplyGuardrail on the query before retrieval, RetrieveAndGenerate with `guardrailConfiguration` for generation (not applied to retrieved references), contextual grounding on output.
- Agents: guardrail trace appears in agent trace.
- Centralized: Organizations Bedrock policy or account-level `PutEnforcedGuardrailConfiguration`; layered with request-level guardrails (union, most restrictive wins).
- Pair Automated Reasoning with content filters for injection coverage.

## 4. Exam focus
**Signal keywords**: "mask PII in summaries" -> sensitive info ANONYMIZE; "hallucination in RAG" -> contextual grounding; "jailbreak/injection" -> prompt attack filter (+tags); "validate against business rules with proof" -> Automated Reasoning; "any model / third-party / pre-retrieval check" -> ApplyGuardrail; "org-wide enforcement" -> Organizations policy.

| Feature | Use when |
|---|---|
| Denied topics | Whole subject areas off limits |
| Word filter | Exact terms (competitors, profanity) |
| Content filter | Harm categories with strengths |
| Contextual grounding | Responses must be supported by a reference |
| Automated Reasoning | Logical rule compliance, auditable |

| Guardrails | Model invocation logging |
|---|---|
| Prevents/mutates | Records only |

**Traps**
- Blocked content appears in plain text in invocation logs; PII masking does not apply to logs (use CloudWatch log data protection).
- PII filter does not inspect tool-call arguments or tool results.
- Prompt-attack filter silently skips untagged InvokeModel input.
- Grounding thresholds: 1 is invalid; higher means stricter.
- Standard tier needs cross-Region inference configured on the guardrail.

## 5. Security, governance, cost, and performance
- Encrypt guardrail with a customer managed KMS key; resource-based policies share guardrails cross-account (`bedrock:ApplyGuardrail`).
- Governance: CloudWatch guardrail metrics, CloudTrail for ApplyGuardrail; enforcement cannot be bypassed by callers (selective vs comprehensive guarding controls).
- Cost: each configured policy adds text-unit charges; use Detect mode to tune before blocking; avoid unneeded policies.
- Performance: parallel policy evaluation; Automated Reasoning adds latency that grows with policy variables.

## 6. Diagram
Input check, FM, output check around an application, plus standalone ApplyGuardrail path.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html (overview, policies)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-how.html (flow, charges)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-components.html (policy list)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html (ApplyGuardrail)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html (grounding)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html (prompt attacks)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html (PII)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html (Automated Reasoning)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-tiers.html (tiers)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-enforcements.html (enforcement)
