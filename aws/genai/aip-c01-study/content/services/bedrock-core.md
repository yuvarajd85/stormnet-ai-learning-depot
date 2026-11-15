---
id: svc-bedrock-core
kind: service
domain: services
title: "Amazon Bedrock core: inference, profiles, throughput, caching, logging"
tasks: ["1.2", "2.2", "4.1", "4.2", "4.3"]
skills: []
services: ["Amazon Bedrock", "Amazon Bedrock Cross-Region Inference", "Amazon Bedrock Provisioned Throughput"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-support.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-create.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/scaling-throughput-best-practices.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html
diagram:
  nodes:
    - { id: app, label: "Application", x: 0, y: 0, what: "Calls Converse / ConverseStream or InvokeModel on bedrock-runtime", why: "Entry point; carries modelId or inference profile ARN", tip: "Converse = one schema across models; InvokeModel = model-native body" }
    - { id: prof, label: "Inference profile", x: 220, y: 0, what: "System-defined (cross-Region) or application inference profile", why: "Routes to destination Regions and/or tags usage for cost tracking", tip: "Application profile = cost tracking by tag; system profile = geo/global routing" }
    - { id: br, label: "Bedrock runtime", x: 440, y: 0, what: "Applies quotas (TPM/RPM), service tier, prompt cache", why: "Throttles with ThrottlingException when quota exceeded", tip: "max_tokens is reserved against quota up front" }
    - { id: fm, label: "Foundation model", x: 660, y: 0, what: "On-demand FM, or custom model via Provisioned Throughput", why: "Generates the response", tip: "Customized model needs Provisioned Throughput" }
    - { id: pt, label: "Provisioned Throughput", x: 440, y: 140, what: "Model Units purchased hourly, optional 1 or 6 month commitment", why: "Guaranteed throughput, required for custom models", tip: "Billing continues until deleted" }
    - { id: logs, label: "Invocation logs", x: 660, y: 140, what: "S3 and/or CloudWatch Logs", why: "Audit prompts, responses, token counts", tip: "Disabled by default; same account and Region" }
  edges:
    - { from: app, to: prof, label: "modelId / ARN" }
    - { from: prof, to: br, label: "route" }
    - { from: br, to: fm, label: "on-demand" }
    - { from: pt, to: fm, label: "provisioned" }
    - { from: br, to: logs, label: "log" }
quiz:
  - q: "A team builds a chat assistant that must be able to swap between Anthropic and Amazon Nova models with minimal code changes, and also needs tool use and guardrails support. Which API is the best fit?"
    type: single
    options:
      - { text: "Converse / ConverseStream", correct: true, explain: "The Converse API provides a consistent message-based API across Bedrock models that support messages, with model-specific params passed in a separate structure, and supports tool use and guardrails." }
      - { text: "InvokeModel with a hand-built body per provider", correct: false, explain: "InvokeModel works but each model has its own request body format, so swapping models requires code changes." }
      - { text: "CreateModelInvocationJob", correct: false, explain: "That is batch inference (asynchronous, results in S3), not interactive chat." }
      - { text: "CreateProvisionedModelThroughput", correct: false, explain: "That purchases capacity; it is not an inference API." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
  - q: "A company has an EU data residency requirement but wants higher throughput than a single Region provides. Which approach fits?"
    type: single
    options:
      - { text: "A geographic (for example EU) cross-Region inference profile", correct: true, explain: "Geographic profiles route only within the geography; Global profiles can route to any supported commercial Region." }
      - { text: "A global cross-Region inference profile", correct: false, explain: "Global profiles may process requests in any supported commercial Region worldwide, which breaks a geographic residency constraint." }
      - { text: "Provisioned Throughput on an inference profile", correct: false, explain: "The docs state inference profiles currently do not support Provisioned Throughput." }
      - { text: "Batch inference", correct: false, explain: "Batch is asynchronous and does not address interactive throughput or residency." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
  - q: "Finance wants Bedrock usage and cost reported per internal product team, all using the same foundation model. What should you create?"
    type: single
    options:
      - { text: "An application inference profile per team, with cost allocation tags", correct: true, explain: "Application inference profiles (CreateInferenceProfile with modelSource and tags) track usage and costs." }
      - { text: "A Provisioned Throughput per team", correct: false, explain: "Provisioned Throughput is for capacity, bills hourly, and is not the cost-tracking mechanism." }
      - { text: "Model invocation logging to CloudWatch only", correct: false, explain: "Logging records invocations but is not the mechanism for tagged cost attribution; it is also disabled by default." }
      - { text: "A system-defined cross-Region profile", correct: false, explain: "System-defined profiles are AWS-managed routing profiles, not user-tagged cost containers." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-create.html
  - q: "You fine-tuned a model in Bedrock and now need to serve it. What is required before you can invoke it?"
    type: single
    options:
      - { text: "Purchase Provisioned Throughput for the custom model", correct: true, explain: "The docs state that if you customized a model, you must purchase Provisioned Throughput to use it." }
      - { text: "Create an application inference profile only", correct: false, explain: "An inference profile is not the serving mechanism for a customized model." }
      - { text: "Enable prompt caching", correct: false, explain: "Prompt caching is an optimization on on-demand endpoints, not a serving requirement." }
      - { text: "Nothing; it is available on-demand automatically", correct: false, explain: "Customized models require Provisioned Throughput." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html
  - q: "Requests are being throttled although average output is about 300 tokens. The code sets max_tokens to 32000. What is the most likely cause and fix? Choose TWO."
    type: multi
    options:
      - { text: "max_tokens is deducted from the token quota at request start, inflating concurrency usage", correct: true, explain: "Initial deduction is input tokens plus max_tokens; unused tokens are replenished only after completion." }
      - { text: "Lower max_tokens to approximate real completion size", correct: true, explain: "Docs recommend reducing max_tokens to increase concurrency and quota utilization." }
      - { text: "Billing is based on max_tokens, so cost is the issue", correct: false, explain: "You are billed only for actual token usage." }
      - { text: "Switch to a Global profile to remove quotas", correct: false, explain: "Cross-Region inference does not remove quotas; it spreads capacity and may lower cost." }
      - { text: "Disable model invocation logging", correct: false, explain: "Logging does not affect token quotas." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html
  - q: "A RAG app sends the same 6,000-token policy document with every user question. Which feature reduces latency and input token cost, and what must you keep in mind?"
    type: single
    options:
      - { text: "Prompt caching; keep the static prefix first and exact, since changed prefixes cause cache misses", correct: true, explain: "Cache checkpoints cover a contiguous static prefix; changes to the prefix cause misses and the cache has a TTL (5 minutes for many models)." }
      - { text: "Batch inference; it caches repeated prefixes", correct: false, explain: "Prompt caching is not supported with the batch inference API." }
      - { text: "Provisioned Throughput; it caches prompts automatically", correct: false, explain: "Provisioned Throughput provides capacity, not prompt caching." }
      - { text: "Model invocation logging with S3", correct: false, explain: "Logging records data; it does not speed inference." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
  - q: "Compliance requires a record of full prompts and responses for Bedrock calls in the account. Which statements are correct? Choose TWO."
    type: multi
    options:
      - { text: "Model invocation logging is disabled by default and must be enabled per Region", correct: true, explain: "Docs: disabled by default; destinations must be in the same account and Region." }
      - { text: "S3 and CloudWatch Logs are supported destinations; large bodies over 100 KB go to S3", correct: true, explain: "Bodies over 100 KB and binary data are stored as separate S3 objects." }
      - { text: "Logging captures calls to all endpoints including bedrock-mantle", correct: false, explain: "Docs say only bedrock-runtime calls are captured." }
      - { text: "Logs are written to DynamoDB", correct: false, explain: "Supported destinations are S3 and CloudWatch Logs." }
      - { text: "Logging is on by default for compliance", correct: false, explain: "It is disabled by default." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
---

## 1. What it is and when to use it
Amazon Bedrock is a fully managed service giving access to 100+ foundation models (Amazon, Anthropic, DeepSeek, OpenAI, and others) behind one set of APIs. This page covers the inference plane: APIs, inference profiles, cross-Region inference (CRIS), capacity modes, caching, logging, quotas, and customization. Use it as the baseline for almost every scenario on the exam.

## 2. Key concepts, limits, quotas, pricing dimensions
**Endpoints and APIs**
- `bedrock-runtime`: native InvokeModel / InvokeModelWithResponseStream, Converse / ConverseStream, plus OpenAI-compatible Responses and Chat Completions and the Anthropic Messages API. `bedrock-mantle` is a second endpoint with separate quotas (no RPM quota; separate input and output TPM). Batch inference, Provisioned Throughput, and custom inference profiles are `bedrock-runtime` only.
- Converse: consistent schema across message-capable models, model-specific params via a separate field, supports tool use and guardrails. InvokeModel: model-native body.
- Streaming: ConverseStream / InvokeModelWithResponseStream.

**Capacity modes**
| Mode | Characteristics |
|---|---|
| On-demand | Default; governed by per-model, per-Region quotas |
| Service tiers | `service_tier` param: `reserved`, `priority`, `default` (Standard), `flex`. Priority = fastest, price premium, no reservation. Flex = discount, tolerates latency. Reserved = reserved TPM capacity, 1 or 3 month, overflow to Standard, min 100,000 input TPM and 10,000 output TPM, via account team |
| Provisioned Throughput | Hourly billing per Model Unit (MU); no commitment, 1 month, or 6 month; required for customized models; price for a custom model equals its base model |
| Batch inference | Async; prompts in S3, results in S3; not for provisioned models; no prompt caching; Converse invocation type does not support tool calling |

**Inference profiles**
- System-defined (cross-Region): named for a model and its Regions; source Region is where you call, destination Regions are where it may run. Geographic (for example US, EU, APAC) stays within the geography; Global routes to any supported commercial Region and is approximately 10% cheaper.
- No extra routing cost; priced by the source Region. Traffic stays on the AWS network, encrypted in transit. CloudTrail logs in the source Region with `additionalEventData.inferenceRegion`.
- Application profiles: user-created (`CreateInferenceProfile`, `modelSource`, `tags`) to track usage and cost; can wrap a model or a system-defined profile.
- Inference profiles currently do not support Provisioned Throughput.

**Quotas**
- Token quotas (TPM, TPD) count input plus output with a model-specific burndown rate; for example Claude 4.7 and below burn output at 5x, other models default to 1:1 unless the model card says otherwise. Check the quota page for current values.
- At request start `input tokens + max_tokens` is deducted; unused is replenished. Cache reads do not count against quota; cache writes do.
- Embedding models are throttled by RPM, not TPM.
- Billing is on actual tokens only.

**Prompt caching**: implicit (best effort, automatic) and explicit (`cachePoint` / `cache_control`). Minimum tokens per checkpoint ranges 512 to 4,096 depending on model, up to 4 checkpoints for Claude, TTL 5 minutes (resets on hit) with 1 hour on supported models via `ttl`. Order tools, then system, then messages. Not supported with batch.

**Customization**: supervised fine-tuning, reinforcement fine-tuning (Lambda reward functions), distillation (teacher to student). Training billed on tokens times epochs plus monthly storage. Model import is not covered in the fetched page.

**Invocation logging**: off by default; S3 and/or CloudWatch Logs; same account and Region; inline bodies up to 100 KB; configured via `PutModelInvocationLoggingConfiguration`; `requestMetadata` tags optional.

## 3. Architecture and integration patterns
- Interactive app: Converse + CRIS profile + retries with exponential backoff and jitter; add application inference profiles per tenant for chargeback.
- Steady, predictable high volume or a custom model: Provisioned Throughput. Bursty but latency-critical: Priority tier. Offline bulk: batch or Flex.
- Pair with Guardrails (via Converse `guardrailConfig`), Knowledge Bases, Agents, Prompt Management (which can enable caching per prompt).
- Resilience: bounded retries, honor `Retry-After`, 429 = not admitted/throttled, 503/529 = capacity; consider another Region or CRIS.

## 4. Exam focus
**Signal keywords**
- "swap models with minimal code" -> Converse
- "data residency, higher throughput" -> geographic CRIS
- "lowest cost, no residency limit" -> Global CRIS
- "cost per team/app" -> application inference profile + tags
- "serve fine-tuned/custom model" -> Provisioned Throughput
- "same long prefix repeatedly" -> prompt caching
- "overnight, large dataset, cheaper" -> batch (or Flex)

| Need | Choose | Not |
|---|---|---|
| Unpredictable traffic | On-demand (+ CRIS) | Provisioned |
| Custom model hosting | Provisioned Throughput | On-demand |
| Guaranteed capacity with overflow | Reserved tier | Priority |
| Faster responses without reservation | Priority tier | Reserved |
| Residency | Geographic CRIS | Global CRIS |
| Cost attribution | Application profile | System profile |

**Traps**
- Provisioned Throughput is not usable with inference profiles and bills until deleted, even with no traffic.
- Batch does not support prompt caching or provisioned models.
- Large `max_tokens` hurts concurrency (reserved up front) but not billing.
- SCPs must allow all destination Regions of a profile (global: `aws:RequestedRegion` = `unspecified`) or requests fail.
- Invocation logging is not enabled by default and does not cover `bedrock-mantle`.

## 5. Security, governance, cost, and performance
- IAM and SCP together govern where CRIS may run; opt-in Regions can be destinations without enabling them, and prompts may be stored there for abuse detection.
- Log to S3 with SSE-KMS (grant `kms:GenerateDataKey` to `bedrock.amazonaws.com` with source conditions); bucket ACLs must be disabled.
- Cost levers: right-size `max_tokens`, prompt caching, Flex/batch, Global CRIS, smaller models, distillation.
- Performance: ramp load gradually, token-aware client rate limiting, bounded concurrency, streaming for perceived latency.
- Monitor with CloudWatch runtime metrics (InputTokenCount, OutputTokenCount, CacheRead/WriteInputTokenCount).

## 6. Diagram
Request path from application through an inference profile and Bedrock runtime (quotas, tiers, cache) to on-demand or provisioned models, with invocation logging.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html (overview, endpoints, model providers)
- https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html (Converse vs InvokeModel)
- https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html (geographic vs global CRIS)
- https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-support.html (source/destination Regions, SCP behavior)
- https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-create.html (application profiles)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html (Provisioned Throughput)
- https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html (service tiers)
- https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html (caching)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html (logging)
- https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html and quotas-token-burndown.html (quotas, burndown)
- https://docs.aws.amazon.com/bedrock/latest/userguide/scaling-throughput-best-practices.html (retries, errors)
- https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html (batch)
- https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html (customization)
