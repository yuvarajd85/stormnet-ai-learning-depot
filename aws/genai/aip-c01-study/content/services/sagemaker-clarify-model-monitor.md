---
id: svc-sagemaker-clarify-model-monitor
kind: service
domain: services
title: "SageMaker Clarify and Model Monitor"
tasks: ["3.3.1", "3.4.3"]
skills: []
services: ["Amazon SageMaker Clarify", "Amazon SageMaker Model Monitor"]
sources:
  - https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html
diagram:
  nodes:
    - { id: ep, label: "SageMaker endpoint", x: 0, y: 0, what: "Real-time endpoint with data capture enabled.", why: "Source of request/response samples.", tip: "Single-model endpoints only; not multi-model." }
    - { id: s3, label: "S3 capture + baseline", x: 220, y: 0, what: "Captured payloads and baseline statistics/constraints.", why: "Comparison reference built from training data.", tip: "Baseline comes from the dataset used to train the model." }
    - { id: mon, label: "Monitoring schedule", x: 440, y: 0, what: "Scheduled processing jobs: data quality, model quality, bias drift, feature attribution drift.", why: "Detects drift continuously.", tip: "Bias and attribution drift use Clarify." }
    - { id: cw, label: "CloudWatch", x: 660, y: 0, what: "Metrics, violations and alarms.", why: "Alert operators or trigger remediation.", tip: "Violations reported when outside constraints." }
    - { id: card, label: "Model Card", x: 440, y: 120, what: "Ingests Clarify / Model Monitor JSON reports from S3.", why: "Audit evidence for governance.", tip: "Provide the S3 URI to auto-parse metrics." }
  edges:
    - { from: ep, to: s3, label: "data capture" }
    - { from: s3, to: mon, label: "analyze vs baseline" }
    - { from: mon, to: cw, label: "metrics / violations" }
    - { from: mon, to: card, label: "reports" }
quiz:
  - q: "A lending team hosts a tabular classification model on a single-model SageMaker real-time endpoint and must detect whether predictions drift toward bias against a protected group over time. Which capability fits?"
    type: single
    options:
      - { text: "Model Monitor bias drift monitoring (Clarify-based)", correct: true, explain: "Model Monitor lists bias drift for models in production; Clarify docs describe monitoring bias drift against a baseline." }
      - { text: "Model Monitor data quality only", correct: false, explain: "Data quality tracks input data statistics, not bias in predictions." }
      - { text: "SageMaker Neo", correct: false, explain: "Neo compiles models." }
      - { text: "Ground Truth", correct: false, explain: "Labeling service." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html
  - q: "Which statements about SageMaker Model Monitor are accurate? Choose TWO."
    type: multi
    options:
      - { text: "It computes metrics and statistics on tabular data only", correct: true, explain: "Stated in the how-it-works notes; for an image classifier it can compute stats on the output but not the input." }
      - { text: "It supports endpoints hosting a single model, not multi-model endpoints", correct: true, explain: "Docs state it does not support monitoring multi-model endpoints." }
      - { text: "It natively monitors free-text LLM response quality on Bedrock", correct: false, explain: "Not described; it monitors SageMaker endpoints and batch transform." }
      - { text: "It works on serverless endpoints", correct: false, explain: "The serverless docs list Model Monitor as unsupported." }
      - { text: "It requires no baseline", correct: false, explain: "A baseline from the training dataset is created and compared against." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html
  - q: "An engineer wants to compute SHAP-based feature attributions and pre-training bias metrics for a model. What does a Clarify processing job need for post-training metrics and attributions?"
    type: single
    options:
      - { text: "Model predictions: either an existing endpoint or a model name, in which case Clarify creates and deletes a shadow endpoint", correct: true, explain: "Documented: Clarify obtains predictions from an endpoint or an ephemeral shadow endpoint." }
      - { text: "Only the dataset; no model is ever needed", correct: false, explain: "Pre-training bias needs only data, but post-training bias and Shapley values require a trained model." }
      - { text: "A Bedrock guardrail", correct: false, explain: "Unrelated." }
      - { text: "An OpenSearch domain", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html
  - q: "A greenfield team asks whether to base its new fairness/explainability monitoring on Clarify and Model Monitor. What availability note appears in the docs?"
    type: single
    options:
      - { text: "Both are no longer open to new customers; existing customers continue as normal with no new features planned", correct: true, explain: "Both doc pages carry this note." }
      - { text: "Both are in preview", correct: false, explain: "Not stated." }
      - { text: "Both are deprecated and shut down", correct: false, explain: "Existing customers continue as normal." }
      - { text: "Clarify only is closed; Model Monitor is open", correct: false, explain: "Both pages carry the same note." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html
  - q: "Auditors need evaluation metrics from Clarify and Model Monitor attached to the governance record of a model. What is the documented mechanism? Choose TWO."
    type: multi
    options:
      - { text: "Upload the JSON evaluation reports to S3", correct: true, explain: "Model Cards parse existing Clarify/Model Monitor JSON reports from S3." }
      - { text: "Provide the S3 URI when building the model card evaluation details", correct: true, explain: "The URI lets the model card automatically parse metrics." }
      - { text: "Email the reports to AWS Support", correct: false, explain: "Not a mechanism." }
      - { text: "Store reports inside a Bedrock guardrail", correct: false, explain: "Guardrails do not store model-card evidence." }
      - { text: "Use Neo to embed metrics in the compiled model", correct: false, explain: "Not a feature." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html
---

## 1. What it is and when to use it
**Clarify** measures bias (pre- and post-training) and explains predictions (Shapley values, partial dependence plots). **Model Monitor** watches deployed SageMaker endpoints (and batch transform) for drift against a baseline. Both are classic-ML governance tools; on the GenAI exam they appear as governance and monitoring evidence for self-hosted models (3.3.1, 3.4.3). Both are marked **no longer open to new customers**.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Clarify analysis types**: pre-training bias, post-training bias, Shapley feature attributions, PDPs. Runs as a **processing job** using the Clarify container; inputs/outputs in S3; results are a JSON file, visual report, local attribution files.
- Post-training bias and attributions need predictions: existing endpoint, or Clarify builds a **shadow endpoint** from a model name and deletes it afterward.
- **Model Monitor types**: data quality, model quality, bias drift, feature attribution drift. Modes: continuous on real-time endpoint, batch transform, scheduled for async batch.
- Workflow: enable data capture -> build baseline from training data (statistics + constraints) -> create monitoring schedule -> inspect reports, violations, CloudWatch metrics.
- Limits stated: tabular statistics only; single-model endpoints only (no multi-model); inference pipelines monitored as a whole; data capture pauses at high disk usage - keep disk under 75%; VPC-launched Studio needs VPC endpoints for S3 and CloudWatch.
- Serverless endpoints do not support data capture or Model Monitor.
- Pricing: charged as underlying processing/instance usage `[unverified]`.

## 3. Architecture and integration patterns
- Endpoint (data capture) -> S3 -> scheduled monitor -> CloudWatch alarm -> retraining or rollback via Model Registry/Pipelines.
- Clarify report -> Model Card evaluation section (JSON in S3) -> audit.
- For FM output quality on Bedrock, the exam-map points to **Bedrock Model Evaluations** and CloudWatch, not Model Monitor.

## 4. Exam focus
**Signal keywords**: "bias drift", "feature attribution drift", "explain predictions", "SHAP", "baseline constraints violation", "data capture".

| Need | Choose | Why |
|---|---|---|
| Drift in tabular SageMaker endpoint | Model Monitor | Baseline vs captured data |
| Bias/explainability analysis | Clarify | Pre/post-training metrics, SHAP |
| Document intended use/risk | Model Cards | Governance record |
| Block unsafe LLM output at runtime | Bedrock Guardrails | Not Monitor/Clarify |
| LLM answer quality at scale | Bedrock Model Evaluations | FM-focused |

**Traps**
- Model Monitor is not for multi-model or serverless endpoints.
- It profiles tabular stats; it is not an LLM semantic quality monitor.
- Clarify "bias" is dataset/model fairness, not content moderation.

## 5. Security, governance, cost, and performance
- Reports and captured payloads land in S3: encrypt with KMS, restrict bucket access (captured prompts can contain PII).
- Keep endpoint disk below 75% so capture continues.
- Monitoring jobs are processing jobs: schedule frequency drives cost.
- Shadow endpoints are ephemeral but still bill while running.

## 6. Diagram
Capture-baseline-schedule-alert loop with Model Card evidence export.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html (Clarify analyses, shadow endpoint, availability note)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html (Monitor types, notes, limits, availability note)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html (ingesting Clarify/Monitor reports)
