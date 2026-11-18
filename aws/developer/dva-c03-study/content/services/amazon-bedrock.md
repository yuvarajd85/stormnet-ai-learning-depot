---
id: svc-amazon-bedrock
kind: service
domain: services
title: "Amazon Bedrock for developers"
tasks: ["1.1", "2.3", "4.2"]
skills: []
services: ["Amazon Bedrock"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-converse-api.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-streaming.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-permissions.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/agents-session-state.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
  - https://aws.amazon.com/bedrock/faqs/
diagram:
  nodes:
    - { id: app, label: "Application", x: 0, y: 0, what: "Lambda, container or EC2 code using an AWS SDK client for bedrock-runtime", why: "Calls the model APIs with the execution role", tip: "SDK client creation goes outside the handler" }
    - { id: conv, label: "Converse / ConverseStream", x: 220, y: 0, what: "Unified messages API with system, inferenceConfig, toolConfig, guardrailConfig", why: "Write once, swap modelId", tip: "Needs bedrock:InvokeModel (ConverseStream needs InvokeModelWithResponseStream)" }
    - { id: inv, label: "InvokeModel / WithResponseStream", x: 220, y: 200, what: "Native per-model request body", why: "Model-specific features and non-chat models (embeddings, images)", tip: "Body schema differs per model" }
    - { id: gr, label: "Guardrail", x: 440, y: 0, what: "Input and output evaluation by ID + version", why: "Safety and PII controls", tip: "ApplyGuardrail can run it with no model call" }
    - { id: fm, label: "Foundation model", x: 660, y: 0, what: "Serverless FM or inference profile", why: "Generates the response", tip: "Throttled by tokens per minute, embeddings by RPM" }
    - { id: kb, label: "Knowledge Base (Retrieve / RetrieveAndGenerate)", x: 440, y: 200, what: "Managed RAG at API level", why: "Grounds answers in your documents", tip: "Guardrails do not scan retrieved references" }
    - { id: log, label: "Invocation logging", x: 660, y: 200, what: "Full prompts and responses to S3 or CloudWatch Logs", why: "Audit and debugging", tip: "Disabled by default; mask PII in logs" }
  edges:
    - { from: app, to: conv, label: "SDK" }
    - { from: app, to: inv, label: "SDK" }
    - { from: conv, to: gr, label: "guardrailConfig" }
    - { from: gr, to: fm, label: "inference" }
    - { from: app, to: kb, label: "Retrieve" }
    - { from: fm, to: log, label: "logging config" }
quiz:
  - q: "A developer wants one code path that works across several chat models from different providers, supports system prompts and tool use, and can attach a guardrail. Which API fits best?"
    type: single
    options:
      - { text: "Converse", correct: true, explain: "Converse provides a consistent messages API across models that support messages, with system, toolConfig and guardrailConfig fields; model-specific parameters go in additionalModelRequestFields." }
      - { text: "InvokeModel with each provider's native body", correct: false, explain: "Works, but request bodies differ per model, which defeats the single code path." }
      - { text: "bedrock control-plane ListFoundationModels", correct: false, explain: "That lists models; it does not run inference." }
      - { text: "ApplyGuardrail", correct: false, explain: "ApplyGuardrail checks text against a guardrail without calling a model." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
  - q: "An IAM policy for a Lambda role allows bedrock:InvokeModel on one model ARN only. The code uses ConverseStream and fails with AccessDenied. What is missing?"
    type: single
    options:
      - { text: "bedrock:InvokeModelWithResponseStream on the model", correct: true, explain: "Calling Converse requires bedrock:InvokeModel, while ConverseStream requires bedrock:InvokeModelWithResponseStream." }
      - { text: "bedrock:ConverseStream", correct: false, explain: "There is no separate ConverseStream IAM action; it maps to InvokeModelWithResponseStream." }
      - { text: "bedrock:ListFoundationModels", correct: false, explain: "Listing models is not needed to invoke one." }
      - { text: "bedrock:CreateGuardrail", correct: false, explain: "Creating guardrails is an admin action unrelated to invoking a model." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
  - q: "A chat UI streams tokens using a guardrail with PII masking enabled. Asynchronous stream processing is turned on to reduce latency. What is the consequence?"
    type: single
    options:
      - { text: "Chunks are sent immediately and may contain unfiltered content until the scan completes; PII masking is not supported in asynchronous mode", correct: true, explain: "Async mode trades accuracy for latency, and Bedrock Guardrails does not support masking of sensitive information in asynchronous mode." }
      - { text: "The guardrail is skipped for the whole conversation", correct: false, explain: "It still evaluates in the background and blocks subsequent chunks once a violation is found." }
      - { text: "Responses are buffered until the full completion is scanned", correct: false, explain: "That describes the default synchronous mode." }
      - { text: "Streaming fails with ValidationException", correct: false, explain: "Async mode is a supported option via streamProcessingMode." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-streaming.html
  - q: "A RAG app uses a Bedrock Knowledge Base through RetrieveAndGenerate and a guardrail with a denied topic. A retrieved passage contains off-limits content, but the final answer does not repeat it. Was the retrieved passage evaluated by the guardrail?"
    type: single
    options:
      - { text: "No. Guardrails apply to the user input and the generated response, not to references retrieved from the knowledge base", correct: true, explain: "The docs state guardrails are applied only to the input and generated response of the LLM, not to retrieved references." }
      - { text: "Yes, all retrieved chunks are scanned first", correct: false, explain: "Retrieved chunks are not scanned." }
      - { text: "Only if contextual grounding is off", correct: false, explain: "Grounding checks compare response to source; they do not change what is scanned." }
      - { text: "Only in asynchronous mode", correct: false, explain: "Streaming mode is unrelated to retrieved references." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html
  - q: "Throughput for an embeddings workload is throttled even though token usage is low. Which quota should the developer check and request an increase for?"
    type: single
    options:
      - { text: "Requests per minute (RPM) for the embedding model", correct: true, explain: "The quotas page says embedding models are throttled by RPM rather than tokens per minute (TPM), and increases are requested through Service Quotas and are not automatic." }
      - { text: "Tokens per minute for the embedding model", correct: false, explain: "Embedding models are the documented exception to token-based throttling." }
      - { text: "Lambda concurrency only", correct: false, explain: "Lambda concurrency does not govern Bedrock model quotas." }
      - { text: "Guardrail count per account", correct: false, explain: "Unrelated to embedding throughput." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html
  - q: "After enabling model invocation logging to Amazon S3, a developer finds that the log delivery fails. Which condition from the documentation could be the cause? Choose THREE."
    type: multi
    options:
      - { text: "The S3 bucket is in a different AWS account than the logging configuration", correct: true, explain: "Only destinations in the same account and Region are supported." }
      - { text: "The S3 bucket is in a different Region than the logging configuration", correct: true, explain: "The bucket must be in the same account and Region as the Bedrock logging configuration." }
      - { text: "The bucket has no bucket policy allowing bedrock.amazonaws.com to s3:PutObject", correct: true, explain: "A policy granting the Bedrock service principal PutObject (with SourceAccount/SourceArn conditions) is required; it is attached automatically only if you configure logging with S3 GetBucketPolicy/PutBucketPolicy permissions." }
      - { text: "The calls use Converse instead of InvokeModel", correct: false, explain: "Converse, ConverseStream, InvokeModel and InvokeModelWithResponseStream are all loggable via bedrock-runtime." }
      - { text: "Streaming responses are never logged", correct: false, explain: "InvokeModelWithResponseStream and ConverseStream are listed as logged operations." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - q: "An Anthropic model call fails with AccessDeniedException on the first attempt in a new account although the IAM role allows bedrock:InvokeModel. Which missing prerequisite is documented?"
    type: single
    options:
      - { text: "AWS Marketplace permissions (aws-marketplace:Subscribe, Unsubscribe, ViewSubscriptions), a payment method, and for earlier Anthropic models the First Time Use form", correct: true, explain: "Bedrock auto-starts a Marketplace subscription on first invocation of a third-party model; missing prerequisites cause AccessDeniedException." }
      - { text: "A VPC endpoint for bedrock-agent", correct: false, explain: "Agents endpoints are unrelated to model access." }
      - { text: "A numbered guardrail version", correct: false, explain: "Guardrails are optional for inference." }
      - { text: "Provisioned Throughput", correct: false, explain: "Not required to invoke on-demand serverless models." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html
---

## 1. What it is and when to use it
Amazon Bedrock is a fully managed service exposing foundation models (FMs) from several providers through one API surface, plus Guardrails, Knowledge Bases, Agents and model customization. For the Developer exam you need to call it correctly from code (Converse vs InvokeModel, streaming), wire in guardrails, grant minimal IAM, and understand the privacy model. You do NOT need to choose between FMs or design RAG pipelines.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Endpoints**: control plane `bedrock`; inference `bedrock-runtime` (Converse, InvokeModel, ApplyGuardrail); `bedrock-mantle` (OpenAI-compatible APIs, separate quotas); agents `bedrock-agent` (build) and `bedrock-agent-runtime` (InvokeAgent, Retrieve, RetrieveAndGenerate).
- **Converse / ConverseStream** request fields: `modelId`, `messages`, `system`, `inferenceConfig` (common params), `additionalModelRequestFields` (model-specific), `guardrailConfig`, `toolConfig`, `additionalModelResponseFieldPaths`, `requestMetadata` (filterable in invocation logs), `serviceTier`, `promptVariables`. Normalized response: `output`, `stopReason`, `usage`, `metrics`.
- **InvokeModel / InvokeModelWithResponseStream**: model-native JSON body; use for embeddings, images, or model-specific features. Streaming variants return chunks.
- **IAM actions**: Converse and InvokeModel -> `bedrock:InvokeModel`; ConverseStream and InvokeModelWithResponseStream -> `bedrock:InvokeModelWithResponseStream`; standalone guardrail -> `bedrock:ApplyGuardrail` (resource: guardrail ARN).
- **Quotas**: inference is limited by tokens (TPM), except **embedding models, limited by requests per minute (RPM)**; separate quotas per endpoint (`bedrock-runtime` vs `bedrock-mantle`); increases are requested, never automatic; check Service Quotas for actual numbers.
- **Guardrails**: content filters (Hate, Insults, Sexual, Violence, Misconduct, Prompt Attack), denied topics, word filters, sensitive information (PII, custom regex), contextual grounding, Automated Reasoning; Classic vs Standard tier; DRAFT working copy + numbered versions.
- **Knowledge Bases (API level)**: `Retrieve` returns chunks; `RetrieveAndGenerate` retrieves and generates; metadata filters and reranking configurable. Guardrails cover input and output only.
- **Agents (API level)**: `InvokeAgent` with `sessionId`, `sessionState` (`sessionAttributes`, `promptSessionAttributes`, `returnControlInvocationResults`); session expires after `idleSessionTTLinSeconds`.
- **Invocation logging**: off by default; S3 and/or CloudWatch Logs; JSON bodies up to 100 KB inline, larger/binary to S3 under the `data` prefix.
- Pricing dimensions (see Bedrock pricing page): input/output tokens for on-demand, provisioned throughput and batch options, guardrail evaluation, knowledge base and agent components `[unverified: exact rates]`.

## 3. Architecture and integration patterns
- **Lambda + Converse**: set Lambda timeout above model latency and SDK `read_timeout` appropriately; stream for long outputs (see Lambda page).
- **Private path**: Lambda in private subnets -> interface endpoint `bedrock-runtime` (PrivateLink) with endpoint policy.
- **Guarded chat**: `guardrailConfig` with `guardContent` on the latest user message; `trace: enabled` to debug blocks.
- **Third-party model + guardrail**: call `ApplyGuardrail` before and after.
- **Observability**: invocation logs -> CloudWatch Logs (data protection policy) and Bedrock runtime CloudWatch metrics; CloudTrail for API audit `[unverified: specific metric names]`.
- **Agent with approval**: action group with `RETURN_CONTROL` -> app approves -> `InvokeAgent` with `returnControlInvocationResults` and same `invocationId`.

## 4. Exam focus
**Signal keywords -> answer**
- "same code, different models", "tool use", "guardrail inline" -> **Converse**
- "model-specific parameters" -> `additionalModelRequestFields` or InvokeModel native body
- "stream response to user" -> **ConverseStream / InvokeModelWithResponseStream**
- "check text without calling model / non-Bedrock model" -> **ApplyGuardrail**
- "no internet path" -> **interface endpoint `bedrock-runtime`**
- "need prompts and completions for audit" -> **model invocation logging** (and protect them)
- "agent should ask the app to run the API" -> **return of control**
- "AccessDeniedException on first call of a third-party model" -> Marketplace permissions / FTU form

| X vs Y | X | Y |
|---|---|---|
| Converse vs InvokeModel | Portable chat, tools, guardrails | Native body, embeddings/images |
| Sync vs async guardrail streaming | Accuracy, PII masking | Latency, no masking |
| Retrieve vs RetrieveAndGenerate | Just the chunks | Chunks + generated answer |
| bedrock vs bedrock-runtime endpoint | Admin/control-plane | Inference |

**Traps**: ConverseStream IAM action is `InvokeModelWithResponseStream`; guardrail input tags needed for InvokeModel prompt attack; guardrails skip tool args/results and KB references; embedding throttling is RPM; model access is no longer a manual console "request access" step for most models (default enabled) but Marketplace permissions still matter.

## 5. Security, governance, cost, and performance
- Data is not used to train base models or shared with providers; encrypted in transit (TLS 1.2+) and at rest; use KMS keys where supported.
- Least privilege on `foundation-model`/inference-profile ARNs; enforce guardrails with `bedrock:GuardrailIdentifier` Deny.
- Logging captures prompts: encrypt and mask; restrict log access.
- Cost: tokens dominate; cap `maxTokens`, count tokens before inference, prefer caching/batch where available `[unverified]`.
- Performance: reuse SDK clients, stream for UX, retry with backoff on throttling, tune timeouts.

## 6. Diagram
Developer call paths: app -> Converse/InvokeModel -> guardrail -> model, plus Knowledge Base retrieval and invocation logging.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html (Converse API fields, IAM)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html (access prerequisites)
- https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html (TPM vs RPM, endpoints)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html (safeguards)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-converse-api.html (guardrails with Converse)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html (ApplyGuardrail)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-streaming.html (sync/async)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html (prompt attack, tags)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-permissions.html (IAM for guardrails)
- https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html (Retrieve)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html (return of control)
- https://docs.aws.amazon.com/bedrock/latest/userguide/agents-session-state.html (session state)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html (logging)
- https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html (endpoints)
- https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html (data protection)
- https://aws.amazon.com/bedrock/faqs/ (data use FAQ)
