---
id: svc-amazon-comprehend
kind: service
domain: services
title: "Amazon Comprehend"
tasks: ["1.3", "1.6", "3.1", "3.2"]
skills: []
services: ["Amazon Comprehend"]
sources:
  - https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html
  - https://docs.aws.amazon.com/comprehend/latest/dg/pii.html
  - https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html
  - https://docs.aws.amazon.com/comprehend/latest/dg/realtime-pii-api.html
  - https://docs.aws.amazon.com/comprehend/latest/dg/trust-safety.html
  - https://docs.aws.amazon.com/comprehend/latest/dg/comprehend-availability-change.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
quiz:
  - q: "A pipeline must redact SSNs and names from 2 million archived support transcripts in S3 before they are used to build a RAG corpus. Which Comprehend approach fits?"
    type: single
    options:
      - { text: "An asynchronous PII entities detection job configured for redaction", correct: true, explain: "Redaction in Comprehend requires an asynchronous batch job; real-time analysis only locates PII." }
      - { text: "DetectPiiEntities real-time API with redaction enabled", correct: false, explain: "Real-time locates entities and returns offsets; it does not redact." }
      - { text: "ContainsPiiEntities", correct: false, explain: "Returns labels indicating which PII types exist, not redacted text." }
      - { text: "Custom classification", correct: false, explain: "Classifies documents into categories." }
    source: https://docs.aws.amazon.com/comprehend/latest/dg/pii.html
  - q: "A chat front-end must check user prompts in real time for abusive language before sending to an FM. A developer proposes Comprehend DetectToxicContent. What are the documented constraints?"
    type: single
    options:
      - { text: "English only; up to 10 text strings per call, each up to 1 KB", correct: true, explain: "Stated in the trust and safety page." }
      - { text: "Any language; up to 100 strings of 10 KB", correct: false, explain: "Incorrect limits." }
      - { text: "Only asynchronous batch", correct: false, explain: "It is a synchronous operation." }
      - { text: "Requires a custom classifier endpoint", correct: false, explain: "It is a pre-trained feature." }
    source: https://docs.aws.amazon.com/comprehend/latest/dg/trust-safety.html
  - q: "Choose TWO true statements about Comprehend features that are no longer available to new customers."
    type: multi
    options:
      - { text: "Prompt safety classification is one of them; Bedrock Guardrails is the suggested alternative", correct: true, explain: "Per the availability-change page." }
      - { text: "Topic modeling and event detection are also affected; Bedrock LLMs are suggested", correct: true, explain: "Per the availability-change page." }
      - { text: "PII detection is also unavailable to new customers", correct: false, explain: "The change does not affect other features." }
      - { text: "Existing accounts lose access immediately", correct: false, explain: "Accounts that used them in the last 12 months keep access." }
      - { text: "Toxicity detection is replaced by Macie", correct: false, explain: "Not stated." }
    source: https://docs.aws.amazon.com/comprehend/latest/dg/comprehend-availability-change.html
  - q: "An application sends chat messages through a Lambda that calls Comprehend, then routes to a Step Functions clarification workflow when the intent is ambiguous. Which Comprehend capability best supports intent recognition on your own categories?"
    type: single
    options:
      - { text: "Custom classification trained on your labeled examples", correct: true, explain: "Custom classification organizes documents into your own categories; Comprehend has no dedicated intent API." }
      - { text: "Targeted sentiment", correct: false, explain: "Sentiment per entity, not intents." }
      - { text: "Syntax analysis", correct: false, explain: "Part-of-speech tagging." }
      - { text: "Dominant language", correct: false, explain: "Language detection." }
    source: https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html
  - q: "Which statements correctly compare Comprehend PII detection with Bedrock Guardrails sensitive information filters? Choose TWO."
    type: multi
    options:
      - { text: "Comprehend PII supports English or Spanish text; real-time input up to 100 KB of UTF-8", correct: true, explain: "Per the PII pages." }
      - { text: "Guardrails sensitive filters can BLOCK or ANONYMIZE PII in prompts and responses and support custom regex", correct: true, explain: "Per the guardrails page." }
      - { text: "Guardrails PII masking also redacts model invocation logs", correct: false, explain: "Docs say invocation logs keep the original request." }
      - { text: "Comprehend redaction can be done in real time", correct: false, explain: "Redaction requires an async job." }
      - { text: "Comprehend PII covers only US identifiers", correct: false, explain: "It includes country-specific types for Canada, India, UK, and US." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
  - q: "To extract entities (people, places, items) from customer emails to normalize inputs before an FM call, which API family applies?"
    type: single
    options:
      - { text: "Comprehend entity detection (pre-trained model, real time or async)", correct: true, explain: "Entities are among the insights from the pre-trained model." }
      - { text: "Rekognition DetectText", correct: false, explain: "Text in images." }
      - { text: "Transcribe custom vocabulary", correct: false, explain: "Speech recognition tuning." }
      - { text: "Kendra Retrieve", correct: false, explain: "Search/retrieval." }
    source: https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html
---

## 1. What it is and when to use it
Amazon Comprehend is a managed NLP service: pre-trained insights (entities, key phrases, language, sentiment, targeted sentiment, syntax, PII), custom models (classification, entity recognition), flywheels for model lifecycle, plus trust-and-safety features (toxicity detection, PII). In GenAI pipelines it serves as **cheap, deterministic pre/post-processing**: entity extraction for input normalization, PII detection/redaction before data reaches an FM or index, toxicity checks, and custom classification for routing/intent.

## 2. Key concepts, limits, quotas, pricing dimensions
- Input: UTF-8 text; custom classification and custom entity recognition also accept image, PDF, Word files. Flywheels support plain-text custom models.
- **PII**: English or Spanish; locate via real-time (`DetectPiiEntities`, up to 100 KB) or async job; **redaction only via async batch job**; `ContainsPiiEntities` returns type labels with scores. Output includes Score, Type, BeginOffset, EndOffset. Universal types (NAME, ADDRESS, EMAIL, PHONE, CREDIT_DEBIT_NUMBER, AWS keys, etc.) plus country-specific (SSN, UK NINO, IN_AADHAAR...).
- **Toxicity**: `DetectToxicContent`, English only, up to 10 strings x 1 KB; categories GRAPHIC, HARASSMENT_OR_ABUSE, HATE_SPEECH, INSULT, PROFANITY, SEXUAL, VIOLENCE_OR_THREAT, TOXICITY; confidence per label plus overall Toxicity score.
- **Prompt safety classification**: pre-trained binary classifier (SAFE/UNSAFE), English, up to 10 KB, via `ClassifyDocument` with the prompt-safety endpoint; Regions us-east-1, us-west-2, eu-west-1, ap-southeast-2. **Not available to new customers**, nor are topic modeling and event detection (existing users within last 12 months retain access).
- Pricing: usage per analysis (real-time/async), custom model training and management, custom-endpoint hourly charges; no extra flywheel charge beyond training and storage.
- Comprehend may store content to improve pre-trained models (see FAQ) - check opt-out policy [unverified].

## 3. Architecture and integration patterns
- **Input guard**: App/API Gateway -> Lambda -> Comprehend (toxicity, PII, custom classification) -> Bedrock. Pairs with Bedrock Guardrails as defense in depth (exam skill 3.1.4).
- **Data prep**: S3 -> Comprehend async PII redaction -> clean S3 -> Bedrock KB ingestion; Macie discovers sensitive data in S3 (exam skill 3.2.2).
- **Conversation**: Lambda calls custom classification for intent, Step Functions for clarification loops, DynamoDB for history (skill 1.6.2).
- S3 Object Lambda access points for PII can redact at retrieval time.

## 4. Exam focus
**Signal keywords**: "extract entities", "sentiment", "detect and redact PII in text", "pre-processing filter", "custom categories", "toxicity" -> Comprehend.

| Need | Comprehend | Macie | Bedrock Guardrails | Transcribe redaction |
|---|---|---|---|---|
| Where | Text you send/jobs on S3 text | Discover sensitive data at rest in S3 | Live FM prompts/responses | Speech transcripts |
| Redact | Async job | No (discovery/findings) | Mask or block inline | Redacted transcript |
| Custom patterns | Custom entity recognition | Custom data identifiers [unverified] | Regex filters | Fixed list |

(Macie column from exam-map context; not fetched here [unverified].)

**Traps**
- Real-time PII API cannot redact; redaction is batch.
- Comprehend has no dedicated "intent" API: use custom classification (or Lex/LLM).
- Prompt safety classification is closed to new customers; answer Guardrails PROMPT_ATTACK for new designs.
- Guardrails masks do not cover invocation logs; use CloudWatch log data protection.
- PII languages: English/Spanish only; toxicity English only.

## 5. Security, governance, cost, and performance
- Encrypt async job outputs and volume data with your KMS key; IAM controls; S3 for inputs.
- Use real-time for small payloads, async for large; custom model endpoints bill hourly until deleted.
- Layer controls: Comprehend/Guardrails at runtime, Macie for data-at-rest discovery, S3 Lifecycle for retention.

## 6. Diagram
No diagram: used as inline filter in multiple patterns; see task pages.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html (capabilities, pricing)
- https://docs.aws.amazon.com/comprehend/latest/dg/pii.html (PII locate vs redact)
- https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html (PII types, 100 KB)
- https://docs.aws.amazon.com/comprehend/latest/dg/realtime-pii-api.html (DetectPiiEntities, ContainsPiiEntities)
- https://docs.aws.amazon.com/comprehend/latest/dg/trust-safety.html (toxicity, prompt safety)
- https://docs.aws.amazon.com/comprehend/latest/dg/comprehend-availability-change.html (feature availability change)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html (Guardrails PII comparison)
