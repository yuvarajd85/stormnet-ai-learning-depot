---
id: svc-amazon-rekognition
kind: service
domain: services
title: "Amazon Rekognition"
tasks: []
skills: []
services: ["Amazon Rekognition"]
sources:
  - https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html
  - https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html
  - https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
quiz:
  - q: "A social platform screens user-uploaded images before they are used as multimodal FM inputs. The default behavior of DetectModerationLabels is acceptable but the team wants fewer false positives. What should they do?"
    type: single
    options:
      - { text: "Set MinConfidence above 50", correct: true, explain: "Default is 50; higher values give fewer false positives (higher precision, lower recall)." }
      - { text: "Set MinConfidence below 50", correct: false, explain: "That returns more false positives." }
      - { text: "Switch to L3 labels only for all moderation decisions", correct: false, explain: "Docs recommend L1/L2 for moderation; L3 for excluding specific concepts." }
      - { text: "Use Custom Labels", correct: false, explain: "Custom Labels detects custom objects, not tuning moderation confidence." }
    source: https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html
  - q: "A moderation model performs poorly on a company's specialized imagery. Which Rekognition capability improves DetectModerationLabels on that data?"
    type: single
    options:
      - { text: "Custom Moderation adapter trained on annotated images, supplied to DetectModerationLabels", correct: true, explain: "Documented feature." }
      - { text: "Rekognition Custom Labels classifier replacing moderation", correct: false, explain: "A different feature." }
      - { text: "Face collections", correct: false, explain: "For face search." }
      - { text: "StartContentModeration", correct: false, explain: "Video moderation operation." }
    source: https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html
  - q: "Choose TWO API operations used for moderation of stored video."
    type: multi
    options:
      - { text: "StartContentModeration", correct: true, explain: "Starts asynchronous video moderation." }
      - { text: "GetContentModeration", correct: true, explain: "Retrieves results, sortable and aggregable by timestamp or segments." }
      - { text: "DetectModerationLabels", correct: false, explain: "Image operation." }
      - { text: "SearchFacesByImage", correct: false, explain: "Face search." }
      - { text: "DetectText", correct: false, explain: "Text detection." }
    source: https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html
  - q: "Which statement about Rekognition moderation limits is documented?"
    type: single
    options:
      - { text: "It is not an exhaustive filter, and the moderation APIs do not detect whether an image includes illegal content such as CSAM", correct: true, explain: "Explicit note in the docs." }
      - { text: "It guarantees removal of all offensive content", correct: false, explain: "Docs disclaim being exhaustive." }
      - { text: "It detects CSAM", correct: false, explain: "Docs state it does not." }
      - { text: "It requires humans to review 100% of content", correct: false, explain: "Humans review a much smaller flagged set, typically 1-5%." }
    source: https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html
  - q: "Reviewers should check Rekognition moderation results only when confidence is in an uncertain range. Which service supplies this human loop?"
    type: single
    options:
      - { text: "Amazon Augmented AI with the Rekognition image moderation task type", correct: true, explain: "A2I is integrated with Rekognition; choose a confidence interval that triggers review." }
      - { text: "Amazon Lex", correct: false, explain: "Chatbot service." }
      - { text: "AWS Config", correct: false, explain: "Configuration compliance." }
      - { text: "Amazon Macie", correct: false, explain: "Sensitive data discovery in S3." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "Which are Rekognition capabilities listed in its overview? Choose TWO."
    type: multi
    options:
      - { text: "Face Liveness to deter spoofing in face verification", correct: true, explain: "Listed under video analysis and use cases." }
      - { text: "Custom Labels for logos, products, characters", correct: true, explain: "Listed." }
      - { text: "Speech transcription", correct: false, explain: "Transcribe." }
      - { text: "Table extraction from PDFs", correct: false, explain: "Textract." }
      - { text: "Text embeddings for RAG", correct: false, explain: "Bedrock embedding models." }
    source: https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html
---

## 1. What it is and when to use it
Amazon Rekognition is a managed computer-vision service for images and video: objects/scenes/labels, text in images, **unsafe content (content moderation)**, faces (detect, compare, collections/search, liveness), celebrity recognition, PPE, image properties, and Custom Labels. In GenAI pipelines it is a **pre-filter and metadata generator** for multimodal inputs: moderate user-uploaded images before an FM sees them, tag media for searchable libraries/RAG metadata, and verify identity.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Moderation**: `DetectModerationLabels` (image, sync), `StartMediaAnalysisJob`/`GetMediaAnalysisJob` (image async), `StartContentModeration`/`GetContentModeration` (stored video, async).
- **Taxonomy**: 3 levels (L1 top category, L2, L3); response includes `TaxonomyLevel`; use L1/L2 for moderation decisions. L1 categories include Explicit, Non-Explicit Nudity of Intimate parts and Kissing, Swimwear or Underwear, Violence, Visually Disturbing, Drugs & Tobacco, Alcohol, Rude Gestures, Gambling, Hate Symbols.
- **MinConfidence**: default 50%; lower = more false positives; higher = fewer.
- Content type detection: animated or illustrated.
- `ModerationModelVersion` returned; video results sortable by NAME, aggregated by TIMESTAMPS or SEGMENTS.
- **Custom Moderation adapters**: status values TRAINING_IN_PROGRESS, TRAINING_COMPLETED, TRAINING_FAILED, DELETING, DEPRECATED, EXPIRED.
- **Human review**: A2I integrated; humans review typically 1-5% flagged volume (per docs).
- HIPAA eligible. Pricing: per image/video minute with tiers [unverified rates]. Face collection quotas [unverified].

## 3. Architecture and integration patterns
S3 upload -> Lambda -> `DetectModerationLabels` -> if safe, pass to multimodal FM (Bedrock) or index; if borderline (confidence interval) -> A2I; if unsafe -> reject/quarantine. Video: `StartContentModeration` -> SNS -> Lambda -> `GetContentModeration`. Complement with Bedrock Guardrails image content filters for model I/O [unverified; not fetched].

## 4. Exam focus
**Signal keywords**: "unsafe images", "user-generated content", "face comparison", "liveness", "label/scene detection", "logo detection (Custom Labels)" -> Rekognition.

| Need | Rekognition | Textract | Comprehend | Bedrock multimodal FM |
|---|---|---|---|---|
| Image moderation labels with confidence | Yes | No | No (text) | Not purpose-built |
| Text in photos/scenes | DetectText | Documents (forms/tables) | n/a | OCR via prompt |
| Face verification | Yes | No | No | No |

**Traps**
- Rekognition DetectText vs Textract: scenes/signs vs structured documents.
- Rekognition moderation does not catch illegal content like CSAM and is not exhaustive.
- Image sync vs video async operations; video requires Start/Get pair.
- Text moderation is Comprehend toxicity or Guardrails, not Rekognition.

## 5. Security, governance, cost, and performance
- Images processed from S3 with IAM; HIPAA eligible.
- Tune MinConfidence and adapters to balance cost of human review vs risk.
- Use asynchronous APIs for video; keep human review to a flagged subset.

## 6. Diagram
No diagram: reference page; moderation + A2I flow shown on the A2I page.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html (capabilities)
- https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html (moderation overview, A2I, adapters)
- https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html (APIs, taxonomy, MinConfidence)
- https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html (Rekognition A2I flow source)
