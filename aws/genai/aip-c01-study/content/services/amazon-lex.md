---
id: svc-amazon-lex
kind: service
domain: services
title: "Amazon Lex"
tasks: []
skills: []
services: ["Amazon Lex"]
sources:
  - https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html
  - https://docs.aws.amazon.com/lexv2/latest/dg/generative-features.html
  - https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
diagram:
  nodes:
    - { id: user, label: "User (voice/text)", x: 0, y: 0, what: "Speaks or types via web, mobile, Connect, or chat platform", why: "Entry point", tip: "Lex does ASR + NLU" }
    - { id: lex, label: "Lex V2 bot", x: 220, y: 0, what: "Classifies intent, fills slots, manages dialog", why: "Deterministic conversation flow", tip: "Fallback intent is where QnAIntent activates" }
    - { id: lambda, label: "Lambda", x: 440, y: -80, what: "Dialog/fulfillment hook for business logic", why: "Call APIs, validate slots", tip: "Conditional branching can avoid Lambda for simple flows" }
    - { id: qna, label: "AMAZON.QnAIntent", x: 440, y: 80, what: "Searches a knowledge store and summarizes with a Bedrock FM", why: "Answer open questions from docs", tip: "Cannot coexist with KendraSearchIntent in one locale" }
    - { id: kb, label: "Bedrock KB / Kendra / OpenSearch", x: 660, y: 80, what: "Knowledge store", why: "Grounding content", tip: "Guardrails can be attached" }
  edges:
    - { from: user, to: lex, label: "utterance" }
    - { from: lex, to: lambda, label: "fulfillment" }
    - { from: lex, to: qna, label: "unmatched utterance" }
    - { from: qna, to: kb, label: "retrieve" }
quiz:
  - q: "A Lex V2 bot must answer free-form product questions from a Bedrock Knowledge Base whenever the user's utterance does not match any configured intent. Which feature is designed for this?"
    type: single
    options:
      - { text: "AMAZON.QnAIntent", correct: true, explain: "It is activated when an utterance is not classified into any other intent and searches the configured knowledge store with a Bedrock FM." }
      - { text: "A custom slot type with 5,000 values", correct: false, explain: "Slot types resolve slot values, not open Q&A." }
      - { text: "Lambda code hooks only", correct: false, explain: "Would require building retrieval and generation manually." }
      - { text: "Amazon Textract Queries", correct: false, explain: "Document extraction, not chatbot Q&A." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
  - q: "Choose TWO knowledge stores supported by AMAZON.QnAIntent."
    type: multi
    options:
      - { text: "Amazon Bedrock Knowledge Base", correct: true, explain: "Supported." }
      - { text: "Amazon OpenSearch Service domain", correct: true, explain: "Supported with endpoint and index name." }
      - { text: "Amazon DynamoDB table", correct: false, explain: "Not a listed knowledge store." }
      - { text: "Amazon RDS for MySQL", correct: false, explain: "Not listed." }
      - { text: "Amazon S3 bucket directly", correct: false, explain: "Not listed; use a Knowledge Base over S3." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
  - q: "A team wants QnAIntent to return an authored answer verbatim from a Bedrock Knowledge Base without LLM summarization. What setup is required?"
    type: single
    options:
      - { text: "Enable Exact response, store each answer in a JSON file's answer field, index with No Chunking, and map the Answer field in Lex", correct: true, explain: "These are the documented steps for exact response with Bedrock Knowledge Base." }
      - { text: "Set temperature to 0 in the inference config", correct: false, explain: "Reduces randomness but still generates." }
      - { text: "Use hierarchical chunking", correct: false, explain: "Exact response requires No Chunking." }
      - { text: "Disable Guardrails", correct: false, explain: "Unrelated to exact response." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
  - q: "Where can you apply Amazon Bedrock Guardrails to QnAIntent responses?"
    type: single
    options:
      - { text: "At build time in the console (identifier and version) or at runtime via session attributes x-amz-lex:bedrock-guardrails-identifier and -version", correct: true, explain: "Both options are documented." }
      - { text: "Only through IAM policy conditions", correct: false, explain: "Not how guardrails are attached." }
      - { text: "Only by editing the default prompt template", correct: false, explain: "Prompt edits do not attach a guardrail." }
      - { text: "Guardrails cannot be used with Lex", correct: false, explain: "They are supported." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
  - q: "Which are documented generative AI features for building or improving Lex V2 bots? Choose TWO."
    type: multi
    options:
      - { text: "Descriptive bot builder creating intents and slot types from a natural-language description", correct: true, explain: "Listed under generative features." }
      - { text: "Sample utterance generation", correct: true, explain: "Listed under generative features." }
      - { text: "Automatic fine-tuning of Titan models on chat logs", correct: false, explain: "Not a Lex feature." }
      - { text: "Built-in vector database hosting", correct: false, explain: "Not a Lex feature." }
      - { text: "Speech-to-speech translation", correct: false, explain: "Not listed." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/generative-features.html
  - q: "A bot's missed utterances occur while Lex is eliciting a slot value. Will AMAZON.QnAIntent be triggered?"
    type: single
    options:
      - { text: "No; the intent is not activated for missed utterances when eliciting a slot value", correct: true, explain: "Documented behavior." }
      - { text: "Yes, always", correct: false, explain: "Contradicts docs." }
      - { text: "Only if Kendra is configured", correct: false, explain: "Store type is irrelevant." }
      - { text: "Only in voice bots", correct: false, explain: "Modality is irrelevant." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
---

## 1. What it is and when to use it
Amazon Lex V2 builds voice and text conversational interfaces with automatic speech recognition (ASR) and natural language understanding (NLU). You define intents, sample utterances, and slots; Lex manages the dialog and calls Lambda for fulfillment. Generative features (via Amazon Bedrock) accelerate bot building and add open-domain Q&A. Use Lex when you need **structured, deterministic task flows** (book, reset, check status) with optional GenAI augmentation.

## 2. Key concepts, limits, quotas, pricing dimensions
- Core objects: bot, locale, intent, utterances, slots/slot types, versions/aliases; Lambda code hooks; conditional branching (bots created after Aug 17, 2022) to build flows without Lambda.
- Integrations: Lambda, CloudWatch, Amazon Connect, Comprehend, Kendra; channels incl. Slack, Teams, WhatsApp, Messenger.
- **Generative AI features** (enabled per bot locale via `generativeAISettings`): descriptive bot builder, sample utterance generation, assisted slot resolution, BedrockAgentIntent, Assisted NLU, intent disambiguation, bot analyzer, AMAZON.QnAIntent.
- **QnAIntent**: knowledge stores = OpenSearch Service domain, Kendra index, Bedrock Knowledge Base. Customizable prompt placeholders (`$query_results$`, `$output_instruction$`, `$additional_context$`, `$locale$`). Session attributes: `x-amz-lex:qna-additional-context`, `x-amz-lex:bkb-retrieval-filter` (KB metadata filter), `x-amz-lex:llm-text-inference-config` (temperature, topP, maxTokens), guardrail identifier/version.
- Response attributes: `x-amz-lex:qnA-search-response`, `-response-source`.
- Pricing: pay per text or speech request; Bedrock usage billed separately for generative features.
- Newer: Multi-Region Replication; custom vocabularies in 17 additional languages.

## 3. Architecture and integration patterns
Connect/web channel -> Lex -> (task intents -> Lambda -> APIs) or (fallback -> QnAIntent -> Bedrock KB -> FM answer with guardrail). For agentic tasks, BedrockAgentIntent delegates to a Bedrock Agent. For intent routing with LLM: Assisted NLU stays within configured intents and slots.

## 4. Exam focus
**Signal keywords**: "conversational interface", "voice and text bot", "slots", "intent", "contact center", "fallback answers from knowledge base" -> Lex (+ Connect).

| Need | Lex V2 | Bedrock Agents | Q Business |
|---|---|---|---|
| Voice/text channel handling with ASR | Built in | Not built in | Own web UI |
| Deterministic slot-filling dialog | Strong | LLM-driven | No |
| Open-ended multi-step tool use | Via BedrockAgentIntent | Native | Plugins |

**Traps**
- QnAIntent vs KendraSearchIntent: not both in one locale.
- QnAIntent only fires on unmatched utterances, not during slot elicitation.
- Exact response with KB requires No Chunking.
- Comprehend is not part of Lex; it can be called from Lambda for sentiment or entities.

## 5. Security, governance, cost, and performance
- Attach Bedrock Guardrails to QnAIntent (build time or session attributes).
- Inference config via session attributes to cap maxTokens/temperature (cost and consistency).
- Check Bedrock model deprecation schedule when choosing QnAIntent model.
- IAM for Lex to invoke Bedrock; KMS/log redaction for transcripts [unverified details].

## 6. Diagram
Shows Lex routing between task intents (Lambda) and QnAIntent grounding in a knowledge store.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html (overview, integrations, Assisted NLU)
- https://docs.aws.amazon.com/lexv2/latest/dg/generative-features.html (generative feature list, settings)
- https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html (QnAIntent details)
