---
id: svc-amazon-textract
kind: service
domain: services
title: "Amazon Textract"
tasks: ["1.3"]
skills: []
services: ["Amazon Textract"]
sources:
  - https://docs.aws.amazon.com/textract/latest/dg/what-is.html
  - https://docs.aws.amazon.com/textract/latest/dg/limits-document.html
  - https://docs.aws.amazon.com/textract/latest/dg/a2i-textract-task-type.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
quiz:
  - q: "A 1,200-page scanned PDF (180 MB) must be processed for tables and forms. Which approach is valid?"
    type: single
    options:
      - { text: "Asynchronous StartDocumentAnalysis with the file in S3", correct: true, explain: "Async supports PDF/TIFF up to 500 MB and 3,000 pages." }
      - { text: "Synchronous AnalyzeDocument", correct: false, explain: "Sync PDF/TIFF are limited to 1 page and 10 MB." }
      - { text: "DetectDocumentText sync with chunking by Lambda is the only option", correct: false, explain: "Async APIs handle multipage documents natively." }
      - { text: "Rekognition DetectText", correct: false, explain: "Targets text in images, not document structure." }
    source: https://docs.aws.amazon.com/textract/latest/dg/limits-document.html
  - q: "An insurer wants to pull 'policy number' and 'claimant name' from varied forms without handling key-value layouts. Which Textract feature is designed for this?"
    type: single
    options:
      - { text: "Queries in AnalyzeDocument (natural-language questions)", correct: true, explain: "Queries lets you specify and extract information using questions; up to 15 per page sync, 30 async." }
      - { text: "AnalyzeID", correct: false, explain: "Supports US passports and US driver's licenses only." }
      - { text: "AnalyzeExpense", correct: false, explain: "Invoices and receipts." }
      - { text: "Layout only", correct: false, explain: "Returns structure, not targeted answers." }
    source: https://docs.aws.amazon.com/textract/latest/dg/what-is.html
  - q: "Choose TWO documented Textract limits."
    type: multi
    options:
      - { text: "Supported formats: JPEG, PNG, PDF, TIFF", correct: true, explain: "Set quota." }
      - { text: "Handwriting recognition is supported only in English", correct: true, explain: "Documented." }
      - { text: "Forms analysis supports all 40+ languages", correct: false, explain: "Forms is limited to English, Spanish, Italian, Portuguese, French, German." }
      - { text: "Password-protected PDFs are supported", correct: false, explain: "PDFs cannot be password protected." }
      - { text: "Sync PDFs may have up to 100 pages", correct: false, explain: "Sync PDF/TIFF are limited to 1 page." }
    source: https://docs.aws.amazon.com/textract/latest/dg/limits-document.html
  - q: "For a Textract A2I workflow with no activation conditions, what is the result?"
    type: single
    options:
      - { text: "Every document sent through the flow definition is sent for human review", correct: true, explain: "Docs say the integrated service sends every task to a human worker." }
      - { text: "Nothing is reviewed", correct: false, explain: "Opposite." }
      - { text: "Only handwritten pages are reviewed", correct: false, explain: "No such default." }
      - { text: "Textract fails the call", correct: false, explain: "It does not fail." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html
  - q: "A pipeline extracts text from scanned contracts to feed an FM. The documents include tables whose cell relationships must be preserved. What should the team enable?"
    type: single
    options:
      - { text: "AnalyzeDocument/StartDocumentAnalysis with the TABLES feature", correct: true, explain: "Table analysis groups text by table cells; DetectDocumentText returns only lines and words." }
      - { text: "DetectDocumentText only", correct: false, explain: "Lines and words, no table structure." }
      - { text: "Comprehend key phrases", correct: false, explain: "Text-only NLP." }
      - { text: "Transcribe", correct: false, explain: "Audio." }
    source: https://docs.aws.amazon.com/textract/latest/dg/what-is.html
  - q: "Which statements about Textract API selection are correct? Choose TWO."
    type: multi
    options:
      - { text: "AnalyzeExpense targets invoices and receipts", correct: true, explain: "Stated in the overview." }
      - { text: "The Analyze Lending workflow classifies mortgage package pages and routes them to the right analysis operations", correct: true, explain: "Stated in the overview." }
      - { text: "AnalyzeID supports passports from any country", correct: false, explain: "US passports and US driver's licenses only." }
      - { text: "Sync operations are recommended for 3,000-page PDFs", correct: false, explain: "Sync is single page." }
      - { text: "Queries cannot be customized", correct: false, explain: "Custom Queries/adapters exist." }
    source: https://docs.aws.amazon.com/textract/latest/dg/what-is.html
---

## 1. What it is and when to use it
Amazon Textract extracts printed and handwritten text, forms (key-value pairs), tables, signatures, layout, and answers to natural-language queries from images and PDFs; specialized APIs process invoices/receipts, US ID documents, and mortgage packages. In GenAI pipelines it is the **document-ingestion front end**: convert scans into structured text/JSON before chunking, embedding, or FM-based extraction.

## 2. Key concepts, limits, quotas, pricing dimensions
- **APIs**: `DetectDocumentText` (lines/words), `AnalyzeDocument`/`StartDocumentAnalysis` (FORMS, TABLES, QUERIES, SIGNATURES, LAYOUT), `AnalyzeExpense`, `AnalyzeID`, Analyze Lending; Custom Queries (adapters).
- **Set quotas (not adjustable)**: JPEG/PNG/PDF/TIFF; sync = 10 MB, PDF/TIFF 1 page; async = JPEG/PNG 10 MB, PDF/TIFF 500 MB and 3,000 pages; image up to 10,000 px per side; PDF max 40 in / 9,000 points, no password protection, no XFA; text min height 15 px (~8 pt at 150 DPI).
- **Queries**: up to 15 per page sync, 30 async; adapter max query response 128 characters.
- **Adapter training**: 5-2,500 training and 5-1,000 test docs; files up to 10 MB.
- **Languages**: 40+; Forms limited to English, Spanish, Italian, Portuguese, French, German; handwriting English only; AnalyzeID US passports and driver's licenses only.
- **Default quotas** (TPS) are adjustable via Service Quotas; specific numbers not captured [unverified].
- Pricing: per page by feature [unverified detail]; async via SNS completion notification.

## 3. Architecture and integration patterns
S3 -> (EventBridge/Lambda) -> Textract async -> SNS -> Lambda reads blocks -> clean text/JSON -> Bedrock KB or FM extraction; low confidence -> A2I human review. For audio use Transcribe, for images Rekognition; Bedrock multimodal models or Bedrock Data Automation are alternatives for unified multimodal ingestion [unverified details].

## 4. Exam focus
**Signal keywords**: "scanned", "forms", "tables", "invoices", "key-value", "handwriting", "OCR" -> Textract.

| Need | Textract | Rekognition DetectText | Bedrock multimodal FM | Bedrock Data Automation |
|---|---|---|---|---|
| Document structure (tables/forms) | Yes | No (text in scenes) | Prompt-driven, less deterministic | Managed extraction across modalities [unverified] |
| Confidence scores + A2I | Yes | Yes (moderation only) | No native | [unverified] |
| Page limits | Documented | Image-based | Model context | [unverified] |

**Traps**
- Sync vs async limits (1 page vs 3,000 pages).
- Forms language restriction; handwriting English-only.
- AnalyzeID is US documents only.
- Textract does not understand semantics: use Comprehend/FM after extraction.

## 5. Security, governance, cost, and performance
- IAM and S3 permissions; encryption in S3/KMS; VPC endpoints.
- Request only needed features (cost scales with features per page).
- Increase default TPS through Service Quotas; batch async for throughput.
- Combine confidence thresholds with A2I to control error risk.

## 6. Diagram
No diagram: pipeline shown on task pages; this page is a reference for APIs and limits.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/textract/latest/dg/what-is.html (capabilities, APIs)
- https://docs.aws.amazon.com/textract/latest/dg/limits-document.html (set quotas)
- https://docs.aws.amazon.com/textract/latest/dg/a2i-textract-task-type.html (A2I integration; thin summary)
- https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html (Textract flow definitions)
