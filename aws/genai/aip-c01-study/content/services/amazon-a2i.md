---
id: svc-amazon-a2i
kind: service
domain: services
title: "Amazon Augmented AI (A2I)"
tasks: []
skills: []
services: ["Amazon Augmented AI"]
sources:
  - https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-getting-started.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - https://docs.aws.amazon.com/textract/latest/dg/a2i-textract-task-type.html
  - https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html
diagram:
  nodes:
    - { id: app, label: "ML app / AWS AI service", x: 0, y: 0, what: "Textract, Rekognition, Comprehend, or custom model produces a prediction", why: "Source of inference", tip: "Built-in task types for Textract and Rekognition" }
    - { id: cond, label: "Activation conditions", x: 220, y: 0, what: "Confidence thresholds or random sampling in the flow definition", why: "Only route what needs a human", tip: "Not available for custom task types" }
    - { id: loop, label: "Human loop", x: 440, y: 0, what: "Task sent to work team with worker task template", why: "Human verifies or corrects", tip: "Private, vendor, or public workforce" }
    - { id: s3, label: "S3 output", x: 660, y: 0, what: "Human review results stored", why: "Feed downstream and retraining", tip: "Bucket must be in same Region as workflow" }
  edges:
    - { from: app, to: cond, label: "prediction + score" }
    - { from: cond, to: loop, label: "StartHumanLoop" }
    - { from: loop, to: s3, label: "results" }
quiz:
  - q: "A mortgage pipeline uses Textract to extract form key-value pairs. Low-confidence extractions must go to employees for review, and 2% of all documents should be sampled for QA. Which design fits?"
    type: single
    options:
      - { text: "A2I flow definition for the Textract task type with confidence-based activation conditions plus random sampling, using a private work team", correct: true, explain: "A2I built-in Textract task type supports threshold conditions and random sampling to humans." }
      - { text: "Bedrock Guardrails contextual grounding check", correct: false, explain: "Evaluates FM responses, not Textract extraction." }
      - { text: "Comprehend custom classification", correct: false, explain: "Classifies text, no human loop." }
      - { text: "Lex fallback intent", correct: false, explain: "Chatbot construct." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "You build an A2I flow definition for a custom task type. Where do you control when a human review starts?"
    type: single
    options:
      - { text: "In your application code that decides when to call StartHumanLoop; every call results in a review", correct: true, explain: "Activation conditions are not available for custom task types." }
      - { text: "HumanLoopActivationConditions in the flow definition", correct: false, explain: "Not available for custom task types." }
      - { text: "A CloudWatch alarm on endpoint latency", correct: false, explain: "Not how loops start." }
      - { text: "S3 event notifications from the output bucket", correct: false, explain: "Output location only." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "Choose TWO statements about A2I that are documented."
    type: multi
    options:
      - { text: "It is no longer open to new customers; existing customers continue as normal", correct: true, explain: "Stated at the top of A2I documentation pages." }
      - { text: "The S3 output bucket must be in the same Region as the workflow", correct: true, explain: "Stated in the create workflow steps." }
      - { text: "Flow definition names can contain uppercase letters and underscores", correct: false, explain: "Names must be lowercase using a-z, 0-9, and hyphens, up to 63 characters." }
      - { text: "A2I only works with Textract and Rekognition", correct: false, explain: "Also custom models, Comprehend, Transcribe, Translate, tabular data." }
      - { text: "A2I introduces new features regularly", correct: false, explain: "AWS does not plan new features." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html
  - q: "A flow definition for Textract is created without HumanLoopActivationConditions. What happens when the Textract API uses it?"
    type: single
    options:
      - { text: "Every task is sent to a human worker", correct: true, explain: "Docs: without conditions, the integrated service sends every task for review." }
      - { text: "No tasks are sent", correct: false, explain: "Opposite of documented behavior." }
      - { text: "Only tasks below 50% confidence are sent", correct: false, explain: "No default threshold documented." }
      - { text: "The API call fails", correct: false, explain: "It succeeds and routes all tasks." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "Which AWS service pair has a built-in A2I integration for reviewing unsafe-image detections? Choose ONE."
    type: single
    options:
      - { text: "Amazon Rekognition image moderation", correct: true, explain: "Flow definition source AWS/Rekognition/DetectModerationLabels/Image/V3." }
      - { text: "Amazon Polly", correct: false, explain: "No built-in A2I task type." }
      - { text: "AWS Glue", correct: false, explain: "No." }
      - { text: "Amazon Kinesis", correct: false, explain: "No." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "Which components make up an A2I human review workflow definition? Choose TWO."
    type: multi
    options:
      - { text: "The workforce (work team) that receives tasks", correct: true, explain: "Flow definition specifies the workforce." }
      - { text: "The worker task template with instructions", correct: true, explain: "Flow definition specifies the template." }
      - { text: "A vector index", correct: false, explain: "Not part of A2I." }
      - { text: "A Bedrock model ARN", correct: false, explain: "Not part of A2I flow definitions." }
      - { text: "A Glue crawler", correct: false, explain: "Not part of A2I." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
---

## 1. What it is and when to use it
Amazon Augmented AI (A2I) provides managed **human review loops** for ML predictions: reviewers step in on low-confidence predictions or audit random samples. Built-in workflows exist for Textract (key-value) and Rekognition (image moderation); custom workflows cover any model. Use it for human-in-the-loop quality control in document, moderation, transcription, and NLP pipelines.

Status: A2I is **no longer open to new customers**; existing customers can continue; no new features planned.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Flow definition** (human review workflow): task type, activation conditions (built-in types only), workforce, worker task template, task count/time limits, S3 output (+ optional KMS key), IAM role.
- **Human loop**: one review instance. Built-in types start through the AWS service API (e.g., Textract `AnalyzeDocument` with `HumanLoopConfig`); custom via A2I Runtime `StartHumanLoop`.
- Name: lowercase a-z, 0-9, hyphen, max 63 chars, unique per Region.
- Textract conditions: missing form keys, **identification confidence**, **qualification confidence**; Rekognition: moderation confidence interval; both: random sampling percentage.
- Textract flow source string: `AWS/Textract/AnalyzeDocument/Forms/V1`; Rekognition: `AWS/Rekognition/DetectModerationLabels/Image/V3`.
- Create A2I resources in same Region as the integrated service.
- Pricing specifics: not verified [unverified].

## 3. Architecture and integration patterns
Document pipeline: S3 -> Textract AnalyzeDocument(+HumanLoopConfig) -> high confidence straight to downstream; low confidence -> A2I -> reviewed output in S3 -> EventBridge/Lambda -> FM summarization or data store. Moderation: Rekognition -> A2I -> approve/reject. Transcribe/Comprehend/Translate reviews use custom flows; Transcribe review results can seed custom vocabularies.

## 4. Exam focus
**Signal keywords**: "human review", "low-confidence predictions", "audit a sample", "private workforce", "key-value pairs reviewed by employees" -> A2I.

| Need | A2I | SageMaker Ground Truth | Bedrock evaluation w/ human |
|---|---|---|---|
| Review live inference outputs | Yes | No (labeling datasets) | No (model evaluation) |
| Built-in Textract/Rekognition tasks | Yes | No | No |

(Ground Truth and Bedrock evaluation columns are conceptual contrasts, not fetched in this research [unverified].)

**Traps**
- Activation conditions not supported for custom task types.
- Omitting conditions = every item reviewed.
- Services Bedrock Guardrails cannot replace human review of Textract extraction.
- A2I is closed to new customers; for new builds a custom Step Functions callback review is an alternative pattern [unverified].

## 5. Security, governance, cost, and performance
- IAM role for flow definition; KMS key for output; private workforce keeps data in-house.
- Cost is driven by number of human tasks; tune thresholds and sampling rate.
- Region alignment and S3 same-Region requirement affect design.

## 6. Diagram
Shows the loop: prediction -> activation conditions -> human loop -> S3 results.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html (overview, use cases, closed to new customers)
- https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-getting-started.html (Region note)
- https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html (flow definition, conditions, sources)
- https://docs.aws.amazon.com/textract/latest/dg/a2i-textract-task-type.html (Textract integration; fetch returned thin summary)
- https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html (A2I integration with moderation)
