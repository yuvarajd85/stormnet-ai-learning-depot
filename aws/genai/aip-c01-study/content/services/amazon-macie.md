---
id: svc-amazon-macie
kind: service
domain: services
title: "Amazon Macie for GenAI data privacy"
tasks: ["3.2", "3.3"]
skills: []
services: ["Amazon Macie"]
sources:
  - https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
quiz:
  - q: "Before ingesting 2 million documents from S3 into a Bedrock knowledge base, a compliance team must locate files containing PII and credentials. Which service fits?"
    type: single
    options:
      - { text: "Amazon Macie sensitive data discovery job on the source buckets", correct: true, explain: "Macie discovers sensitive data in S3 using managed data identifiers (PII, financial, credentials) and reports findings." }
      - { text: "Bedrock Guardrails on the knowledge base", correct: false, explain: "Guardrails filter prompts and responses at runtime; they do not scan the stored bucket." }
      - { text: "AWS WAF", correct: false, explain: "WAF filters HTTP requests, not stored data." }
      - { text: "IAM Access Analyzer", correct: false, explain: "It finds external access to resources, not sensitive content." }
    source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
  - q: "Employee IDs use a proprietary pattern (EMP-######) that no built-in detector recognizes. How should Macie detect them?"
    type: single
    options:
      - { text: "Create a custom data identifier with a regular expression, optional keywords and proximity rule", correct: true, explain: "Custom data identifiers are regex-based criteria that supplement managed data identifiers." }
      - { text: "Add the pattern to an allow list", correct: false, explain: "Allow lists make Macie ignore text; they suppress detections." }
      - { text: "Enable automated discovery only", correct: false, explain: "Automated discovery uses sampling and does not add new detection criteria." }
      - { text: "Use Security Hub", correct: false, explain: "Security Hub aggregates findings; it does not detect content." }
    source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
  - q: "Which statements about Macie are correct? Choose TWO."
    type: multi
    options:
      - { text: "It analyzes objects in Amazon S3 and publishes findings to EventBridge and Security Hub CSPM", correct: true, explain: "Both integrations are documented for monitoring and remediation workflows." }
      - { text: "Sensitive data discovery jobs can run once or on a recurring schedule with scoped buckets and sampling depth", correct: true, explain: "Jobs provide deeper targeted analysis; automated discovery gives broad sampled coverage." }
      - { text: "It scans prompts and completions in real time inside Bedrock", correct: false, explain: "Macie is an S3 data service; runtime filtering is a Guardrails function." }
      - { text: "It scans DynamoDB tables and RDS databases natively", correct: false, explain: "The documentation scopes Macie to S3 general purpose buckets." }
      - { text: "It is free permanently after enabling", correct: false, explain: "There is a 30-day free trial, then usage-based pricing." }
    source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
  - q: "Macie must be notified into an automatic workflow that quarantines S3 objects when PII is found. What integration pattern is documented?"
    type: single
    options:
      - { text: "Macie publishes findings as EventBridge events that route to Lambda or SNS", correct: true, explain: "EventBridge targets such as Lambda and SNS process findings in near real time." }
      - { text: "Macie calls Bedrock directly", correct: false, explain: "No such integration is documented." }
      - { text: "Macie writes to CloudWatch Logs only", correct: false, explain: "The documented event path is EventBridge and Security Hub CSPM." }
      - { text: "Macie edits bucket policies automatically", correct: false, explain: "Macie generates findings; remediation is yours to automate." }
    source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
  - q: "Macie scans S3 objects encrypted with a customer managed KMS key. What is a cost or permission implication?"
    type: single
    options:
      - { text: "Using customer managed KMS keys to decrypt objects for analysis can incur additional KMS charges", correct: true, explain: "The pricing section notes additional costs from retrieving S3 data and using customer managed KMS keys to decrypt objects." }
      - { text: "Encrypted objects are skipped silently with no cost", correct: false, explain: "Macie can analyze objects it is permitted to decrypt; costs apply." }
      - { text: "Macie uses an AWS owned key for decryption", correct: false, explain: "Decryption uses the key that protects the object, subject to permissions." }
      - { text: "SSE-KMS is not allowed in Macie scopes", correct: false, explain: "No such restriction is documented." }
    source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
---

## 1. What it is and when to use it
Amazon Macie uses machine learning and pattern matching to discover sensitive data in Amazon S3, and also evaluates S3 bucket security posture. For GenAI it is the data-side privacy control: scan training, fine-tuning, RAG source and invocation-log buckets for PII and credentials before they feed a model or knowledge base. Runtime prompt and response filtering is a different tool (Guardrails, Comprehend).

## 2. Key concepts, limits, quotas, pricing dimensions
- **Scope**: S3 general purpose buckets (inventory plus security and access-control evaluation, including policy findings such as public buckets).
- **Detection**: managed data identifiers (PII, financial, credentials; many countries), custom data identifiers (regex, keywords, proximity), allow lists (ignore known-safe text).
- **Modes**: automated sensitive data discovery (continuous, sampling representative objects) and sensitive data discovery jobs (scoped buckets, sampling depth, criteria; one-time or recurring).
- **Findings**: sensitive data findings and policy findings, with severity; published to EventBridge and AWS Security Hub CSPM; console, API, CLI and SDKs.
- **Multi-account**: administrator via AWS Organizations or invitations.
- **Pricing dimensions**: bucket evaluation, objects monitored for automated discovery, data analyzed for discovery. 30-day free trial per Region; the trial does not include discovery jobs. Extra costs for S3 retrieval and customer managed KMS decrypt.

## 3. Architecture and integration patterns
- **Pre-ingestion gate**: land documents in a raw bucket -> Macie job -> EventBridge -> Lambda moves clean objects to the KB source bucket and quarantines flagged ones -> start ingestion.
- **Training data hygiene**: scan fine-tuning datasets before `CreateModelCustomizationJob`, because fine-tuned models can replay training data.
- **Log posture**: Bedrock invocation logs delivered to S3 can be scanned for leaked PII.
- **Defense in depth**: Macie (data at rest in S3) + Comprehend PII detection (text in pipelines) + Guardrails sensitive-information filters (runtime) + S3 Lifecycle for retention.
- Tie findings to Security Hub for central triage.

## 4. Exam focus
**Signal keywords -> answer**
- "find PII in S3 / data lake / training data" -> Macie
- "proprietary identifier" -> custom data identifier
- "ignore test data" -> allow list
- "bucket publicly accessible" -> Macie policy finding
- "mask PII in model output" -> Guardrails, not Macie

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Macie vs Comprehend | Scan many S3 objects at rest | Detect/redact PII in text via API in a pipeline |
| Macie vs Guardrails | Stored data discovery | Runtime prompt/response filtering |
| Automated discovery vs jobs | Broad, continuous sampled visibility | Targeted, deep, scheduled analysis |
| Macie vs Access Analyzer | Content sensitivity | Who can access (external/unused) |

**Traps**: Macie is S3 only (not DynamoDB, RDS, or live prompts); allow lists suppress rather than add detections; the free trial excludes discovery jobs; Macie reports, it does not redact.

## 5. Security, governance, cost, and performance
- Control cost by scoping jobs (buckets, sampling depth, object criteria) and using recurring jobs only where needed.
- Grant the Macie role decrypt rights for SSE-KMS buckets; expect KMS charges.
- Review Macie estimated usage costs on the console during the trial.
- Pair with S3 Lifecycle policies for retention, and Bedrock data protection guidance recommends Macie for sensitive S3 data.

## 6. Diagram
No diagram: single-purpose service, the gate pattern in section 3 is enough.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html (features, identifiers, findings, integrations, pricing)
- https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html (recommends Macie for S3 sensitive data)
