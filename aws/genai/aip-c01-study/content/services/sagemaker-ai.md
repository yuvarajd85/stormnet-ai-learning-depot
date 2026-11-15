---
id: svc-sagemaker-ai
kind: service
domain: services
title: "Amazon SageMaker AI (hosting, JumpStart, LoRA, model cards)"
tasks: ["1.2.4", "1.3.1", "1.3.2", "1.3.3", "2.2.1", "3.3.1"]
skills: []
services: ["Amazon SageMaker AI", "Amazon SageMaker JumpStart", "Amazon SageMaker Neo", "Amazon SageMaker Processing", "Amazon SageMaker Unified Studio", "Amazon SageMaker Data Wrangler", "Amazon SageMaker Ground Truth"]
sources:
  - https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html
  - https://aws.amazon.com/blogs/machine-learning/unlock-cost-savings-with-the-new-scale-down-to-zero-feature-in-amazon-sagemaker-inference/
  - https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-sagemaker-multi-adapter-model-inference/
  - https://aws.amazon.com/blogs/machine-learning/efficient-and-cost-effective-multi-tenant-lora-serving-with-amazon-sagemaker/
  - https://docs.aws.amazon.com/sagemaker/latest/dg/jumpstart-foundation-models.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/neo.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/processing-job.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/sms.html
  - https://docs.aws.amazon.com/sagemaker-unified-studio/latest/userguide/what-is-sagemaker-unified-studio.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/large-model-inference.html
diagram:
  nodes:
    - { id: client, label: "Client / app", x: 0, y: 0, what: "Calls InvokeEndpoint and names the inference component to target.", why: "Single endpoint URL, many models/adapters behind it.", tip: "Invocation targets an inference component by name." }
    - { id: ep, label: "SageMaker endpoint (IC-based)", x: 220, y: 0, what: "Real-time endpoint with ManagedInstanceScaling; hosts inference components on shared instances.", why: "Shared GPU/CPU pool; models added/removed independently.", tip: "Scale-to-zero is only supported with inference components." }
    - { id: base, label: "Base model IC", x: 440, y: -80, what: "Inference component holding the base LLM in an LMI container.", why: "Weights loaded once, shared by all adapters.", tip: "Adapters reference it via BaseInferenceComponentName." }
    - { id: ad, label: "LoRA adapter ICs", x: 440, y: 80, what: "One inference component per fine-tuned adapter; artifacts in S3.", why: "Hundreds of customer-specific fine-tunes without hundreds of endpoints.", tip: "Unmerged LoRA; the LMI container needs LoRA enabled." }
    - { id: s3, label: "Amazon S3", x: 660, y: 80, what: "Stores model and adapter artifacts.", why: "Artifact source for each IC.", tip: "Bucket must be in the same Region as the model." }
    - { id: reg, label: "Model Registry", x: 220, y: 160, what: "Versioned, approved model packages feeding deployment pipelines.", why: "Governed promotion and rollback.", tip: "Approved status can trigger CI/CD." }
  edges:
    - { from: client, to: ep, label: "InvokeEndpoint" }
    - { from: ep, to: base, label: "route" }
    - { from: ep, to: ad, label: "route (adapter)" }
    - { from: ad, to: base, label: "BaseInferenceComponentName" }
    - { from: ad, to: s3, label: "adapter artifact" }
    - { from: reg, to: ep, label: "approved version deployed" }
quiz:
  - q: "A SaaS company serves 400 customer-specific LoRA fine-tunes of one open-weight LLM. Traffic per tenant is sparse. They want minimal GPU cost and no separate endpoint per tenant. Which design fits?"
    type: single
    options:
      - { text: "One real-time endpoint using inference components: a base-model inference component plus one adapter inference component per tenant, on an LMI container with LoRA enabled", correct: true, explain: "SageMaker supports hosting many unmerged LoRA adapters behind a single endpoint; adapter inference components reference the base via BaseInferenceComponentName." }
      - { text: "400 serverless inference endpoints, one per tenant", correct: false, explain: "Serverless Inference excludes GPUs and caps memory at 6 GB; it cannot host an LLM." }
      - { text: "400 async endpoints with scale-to-zero via variants", correct: false, explain: "Per-tenant endpoints duplicate the base model weights and defeat the purpose; scale-to-zero is supported only with inference components." }
      - { text: "One multi-model endpoint on CPU instances", correct: false, explain: "Not designed for GPU-hosted LLM + adapter serving; the documented path for adapters is inference components." }
    source: https://aws.amazon.com/blogs/machine-learning/efficient-and-cost-effective-multi-tenant-lora-serving-with-amazon-sagemaker/
  - q: "A document-analysis workload sends payloads up to 800 MB and each request can run 40 minutes. Results are consumed by a downstream job, and the endpoint should cost nothing when idle. Choose the hosting mode."
    type: single
    options:
      - { text: "Asynchronous inference endpoint, autoscaled to zero instances", correct: true, explain: "Async queues requests, supports payloads up to 1 GB and processing up to one hour, and can scale instance count to zero." }
      - { text: "Real-time endpoint with a larger instance", correct: false, explain: "Real-time is for interactive low-latency requests; it is not meant for 800 MB payloads or 40-minute jobs." }
      - { text: "Serverless inference with 6 GB memory", correct: false, explain: "Serverless max memory is 6144 MB and it has no GPU support; not intended for long-running large payloads." }
      - { text: "SageMaker Neo compilation job", correct: false, explain: "Neo optimizes models for target hardware; it is not a hosting mode." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html
  - q: "Which limitations apply to SageMaker Serverless Inference? Choose TWO."
    type: multi
    options:
      - { text: "GPUs are not supported", correct: true, explain: "The docs list GPUs among the real-time features not supported on serverless endpoints." }
      - { text: "Maximum configurable memory is 6144 MB", correct: true, explain: "Memory options run from 1024 MB to 6144 MB." }
      - { text: "Provisioned concurrency is not available", correct: false, explain: "Provisioned Concurrency is an optional feature to reduce cold starts." }
      - { text: "VPC configuration and Model Monitor are supported", correct: false, explain: "VPC configuration, network isolation, data capture and Model Monitor are listed as unsupported." }
      - { text: "Endpoints cannot scale to zero", correct: false, explain: "On-demand serverless endpoints scale down to 0 when idle." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html
  - q: "A compliance team needs a single place that records a fine-tuned model's intended uses, risk rating (unknown/low/medium/high), and evaluation results, exportable to PDF for auditors, with immutable change history. What should be used?"
    type: single
    options:
      - { text: "SageMaker Model Cards", correct: true, explain: "Model cards capture intended use, risk rating and evaluation details, export to PDF, and edits (other than approval status) create new versions." }
      - { text: "SageMaker Neo", correct: false, explain: "Neo compiles models for hardware targets." }
      - { text: "SageMaker Ground Truth", correct: false, explain: "Ground Truth is a data-labeling service." }
      - { text: "SageMaker Processing", correct: false, explain: "Processing runs data pre/post-processing and evaluation jobs; it does not document governance." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html
  - q: "To let an endpoint scale all the way down to zero instances while still serving multiple models, which prerequisites apply? Choose TWO."
    type: multi
    options:
      - { text: "Deploy models as inference components", correct: true, explain: "Scale down to zero is only supported when using inference components." }
      - { text: "Enable managed instance scaling and set MinInstanceCount to 0", correct: true, explain: "The endpoint configuration sets ManagedInstanceScaling with MinInstanceCount 0." }
      - { text: "Use a multi-model endpoint on serverless", correct: false, explain: "Serverless does not support multi-model endpoints." }
      - { text: "Enable SageMaker Neo on the model", correct: false, explain: "Neo is unrelated to endpoint scaling." }
      - { text: "Attach Model Monitor with data capture", correct: false, explain: "Monitoring is unrelated to scale-to-zero." }
    source: https://aws.amazon.com/blogs/machine-learning/unlock-cost-savings-with-the-new-scale-down-to-zero-feature-in-amazon-sagemaker-inference/
  - q: "A new team asks to adopt SageMaker Ground Truth for RLHF-style labeling and SageMaker Data Wrangler as a standalone Studio Classic app. What do the docs say that should affect this plan?"
    type: single
    options:
      - { text: "Ground Truth is no longer open to new customers, and Data Wrangler has been integrated into SageMaker Canvas", correct: true, explain: "Both doc pages carry these notes; plan alternatives and use the Canvas Data Wrangler experience." }
      - { text: "Both are deprecated and unavailable to everyone", correct: false, explain: "Existing Ground Truth customers continue as normal; Data Wrangler lives on in Canvas." }
      - { text: "Both require SageMaker Unified Studio", correct: false, explain: "Not stated in the docs." }
      - { text: "Ground Truth is only for text data", correct: false, explain: "Ground Truth has built-in task types such as bounding boxes for images." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/sms.html
---

## 1. What it is and when to use it
SageMaker AI is the managed ML platform. For this exam, scope is **deploying and operating FMs you host yourself** (open-weight LLMs, fine-tuned or LoRA-adapted models, embedding models), not training. Use it when Bedrock does not offer the model, you need custom containers/weights, or you need hybrid hosting alongside Bedrock (task 2.2.1).

## 2. Key concepts, limits, quotas, pricing dimensions
**Hosting modes** (from the deploy docs):

| Mode | Fit | Verified facts |
|---|---|---|
| Real-time endpoint | Interactive, low latency | Instance-based; single-model, multi-model, multi-container, inference pipelines |
| Asynchronous | Large payloads, long jobs | Payload up to 1 GB, processing up to 1 hour, queue + S3 in/out, optional SNS, autoscale to zero; `AsyncInferenceConfig` makes the endpoint async-only |
| Serverless | Spiky, idle gaps, cold starts OK | 1024-6144 MB memory, 5 GB ephemeral disk, max 200 concurrency per endpoint, 50 endpoints per Region, no GPU, no VPC config, no Model Monitor; optional Provisioned Concurrency |

- **Inference components (IC)**: a hosting object = model + resource needs (CPU cores, accelerators, memory; min memory 128 MB in console). Set copy count; copies can scale to zero. `InvokeEndpoint` can target an IC. Console endpoint types: *Inference Components* vs *Single Model Endpoint*.
- **Scale to zero** requires ICs plus `ManagedInstanceScaling` with `MinInstanceCount: 0`; target-tracking on copies and step scaling to scale back up from zero.
- **LoRA / multi-adapter**: hundreds of unmerged LoRA adapters behind one endpoint, loaded dynamically; LMI container (vLLM-based backend) with `option.enable_lora`, `option.max_loras`, `option.max_lora_rank`; adapter IC references base IC via `BaseInferenceComponentName`.
- **LMI containers** (DJL-based) are the documented route for large-model hosting; see the LMI docs for backends.
- **JumpStart**: catalog of publicly available FMs plus proprietary third-party FMs; deploy via Studio UI or Python SDK; some pre-benchmarked instance configs for popular LLMs.
- **Model Cards**: intended uses, risk rating (unknown/low/medium/high), training/evaluation details (JSON schema), PDF export, versioned on edit; integrated with Model Registry; can ingest Clarify/Model Monitor JSON reports from S3.
- **Neo**: compiles models (framework to hardware-specific) for cloud instances (incl. Inferentia) and edge. Not a hosting mode.
- **Processing**: managed jobs for pre/post-processing and evaluation; input from S3 (or Athena/Redshift), built-in or BYO container (incl. Spark).
- **Data Wrangler**: now integrated into SageMaker Canvas (natural-language + visual data prep). **Ground Truth**: human labeling; no longer open to new customers. **Unified Studio**: single environment unifying data, analytics, AI/ML via projects.
- Pricing dimensions: instance-hours (real-time/async), per-ms compute + data processed (serverless), provisioned concurrency, storage. Exact rates: see pricing page `[unverified here]`.

## 3. Architecture and integration patterns
- **Hybrid FM serving**: Lambda/API Gateway front door routes to Bedrock for managed models and to a SageMaker endpoint for custom/fine-tuned ones.
- **Customization lifecycle**: fine-tune off-platform or in SageMaker, register in **Model Registry** (see sibling page), approve, deploy via CI/CD to an IC-based endpoint, roll back by re-approving a prior version.
- **Data prep for FMs**: Glue Data Quality or Data Wrangler for validation (1.3.1); Processing for multimodal/text transforms (1.3.2); format request payloads per container contract, e.g. JSON for the endpoint (1.3.3).
- **Governance**: model cards + Registry + CloudTrail for audit (3.3.1).
- Network: VPC and network isolation on model/endpoint; endpoint and model must match IAM role, VPC and isolation settings when sharing an endpoint in Studio.

## 4. Exam focus
**Signal keywords**
- "hundreds of fine-tuned adapters", "one base model" -> LoRA adapter inference components
- "payload up to 1 GB", "up to an hour", "queue" -> async
- "idle periods", "tolerate cold starts", "no GPU needed" -> serverless
- "scale to zero + multiple models + GPU" -> inference components with managed instance scaling
- "document intended use/risk rating" -> Model Cards
- "versioning/approval/rollback of customized models" -> Model Registry

| Need | Pick | Why |
|---|---|---|
| Managed FM, no infra | Bedrock | No hosting |
| Custom weights/containers, GPU control | SageMaker real-time (IC) | You own the endpoint |
| Spiky, small CPU model | Serverless inference | Scales to 0, no GPU |
| Long/large requests | Async | 1 GB / 1 h |
| Edge or hardware-optimized compile | Neo | Compiler, not hosting |

**Traps**
- Serverless cannot host GPU LLMs and has no VPC/Model Monitor support.
- Scale-to-zero is **not** available on plain variant-based real-time endpoints.
- An async-config endpoint accepts only async invocations.
- A serverless endpoint cannot be converted from an instance-based real-time endpoint (ValidationError).
- Ground Truth, Clarify, Model Monitor are "closed to new customers" - do not choose as the greenfield answer unless the question states existing use.

## 5. Security, governance, cost, and performance
- Execution role per model; S3 artifact bucket must be in the same Region as the model.
- KMS encryption for endpoint storage volumes; optional network isolation; VPC for endpoints (not for serverless).
- Studio-created resources are auto-tagged, so IAM policies need tagging permissions or you get AccessDenied.
- Cost: ICs raise utilization by packing models; async/IC scale-to-zero removes idle cost; serverless bills per use; Neo can lower compute cost on target hardware.
- Performance: right-size memory to model size (serverless); use Provisioned Concurrency for predictable bursts; monitor `OverheadLatency` for serverless cold starts.

## 6. Diagram
Multi-adapter hosting: one IC-based endpoint, a base-model IC, per-tenant LoRA adapter ICs sourced from S3, with Model Registry feeding approved versions.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html (use cases, hosting options, async limits)
- https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html (inference components, endpoint types)
- https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html (async behavior)
- https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html (serverless limits and exclusions)
- https://aws.amazon.com/blogs/machine-learning/unlock-cost-savings-with-the-new-scale-down-to-zero-feature-in-amazon-sagemaker-inference/ (scale to zero)
- https://aws.amazon.com/about-aws/whats-new/2024/11/amazon-sagemaker-multi-adapter-model-inference/ (multi-adapter)
- https://aws.amazon.com/blogs/machine-learning/efficient-and-cost-effective-multi-tenant-lora-serving-with-amazon-sagemaker/ (LoRA IC steps, LMI options)
- https://docs.aws.amazon.com/sagemaker/latest/dg/jumpstart-foundation-models.html (JumpStart)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html (model cards)
- https://docs.aws.amazon.com/sagemaker/latest/dg/neo.html (Neo)
- https://docs.aws.amazon.com/sagemaker/latest/dg/processing-job.html (Processing)
- https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html (Data Wrangler in Canvas)
- https://docs.aws.amazon.com/sagemaker/latest/dg/sms.html (Ground Truth status)
- https://docs.aws.amazon.com/sagemaker-unified-studio/latest/userguide/what-is-sagemaker-unified-studio.html (Unified Studio)
- https://docs.aws.amazon.com/sagemaker/latest/dg/large-model-inference.html (LMI index page)
