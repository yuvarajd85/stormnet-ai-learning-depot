---
id: svc-kms-secrets
kind: service
domain: services
title: "KMS, Secrets Manager and Encryption SDK for GenAI"
tasks: ["3.2", "3.3"]
skills: []
services: ["AWS KMS", "AWS Secrets Manager", "AWS Encryption SDK"]
sources:
  - https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-kb.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-custom-job.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-guardrails.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
  - https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html
quiz:
  - q: "A fully managed Bedrock knowledge base is created with a customer managed KMS key. Where must KMS permissions be granted?"
    type: single
    options:
      - { text: "In the key policy for the IAM identity that creates the knowledge base (kms:CreateGrant, GenerateDataKey, Decrypt with kms:ViaService); the KB service role needs none", correct: true, explain: "Bedrock verifies the key and creates a grant; the doc states the associated service role does not require KMS permissions for fully managed KBs." }
      - { text: "Only on the knowledge base service role", correct: false, explain: "The documentation says the service role needs no KMS permissions for fully managed knowledge bases." }
      - { text: "Nowhere; Bedrock uses its own key regardless", correct: false, explain: "With a customer managed key, Bedrock creates a grant on it and retires it when the KB is deleted." }
      - { text: "On the S3 bucket policy", correct: false, explain: "S3 policy does not control access to the KMS key used for KB storage." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-kb.html
  - q: "Knowledge base source documents in S3 are encrypted with SSE-KMS using a customer managed key. Ingestion fails with access denied on decrypt. What is the fix?"
    type: single
    options:
      - { text: "Attach kms:Decrypt on that key, with kms:ViaService set to s3.<region>.amazonaws.com, to the Bedrock service role", correct: true, explain: "The documented policy for S3 data sources encrypted with a custom key grants the Bedrock service role kms:Decrypt scoped through S3." }
      - { text: "Switch the bucket to public read", correct: false, explain: "Never; it does not solve KMS decrypt." }
      - { text: "Enable Bedrock invocation logging", correct: false, explain: "Logging is unrelated to key permissions." }
      - { text: "Add kms:Decrypt to the caller of StartIngestionJob only", correct: false, explain: "Ingestion reads S3 using the service role, which is the principal that needs the decrypt permission." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-kb.html
  - q: "Security revokes the KMS grant that Bedrock created for a custom (fine-tuned) model encrypted with a customer managed key. What happens?"
    type: single
    options:
      - { text: "Bedrock can no longer access the custom model encrypted by that key", correct: true, explain: "The doc states removing the grant or modifying the key policy removes Bedrock's access to the model." }
      - { text: "The model keeps working because artifacts are copied to an AWS owned key", correct: false, explain: "Artifacts remain encrypted under your key; there is no silent re-encryption." }
      - { text: "Only training jobs are affected", correct: false, explain: "The primary grant supports use of the custom model, so inference is affected as well." }
      - { text: "The key is automatically rotated", correct: false, explain: "Revocation is unrelated to rotation." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-custom-job.html
  - q: "Which statements about the AWS Encryption SDK are correct? Choose TWO."
    type: multi
    options:
      - { text: "It is a client-side library that generates a unique data key per object and stores the encrypted data key with the ciphertext", correct: true, explain: "This is the documented default behavior and message format." }
      - { text: "It supports only symmetric encryption KMS keys", correct: true, explain: "Asymmetric KMS keys cannot be used for encryption or signing in the SDK." }
      - { text: "Its output can be decrypted by calling the KMS Decrypt API directly", correct: false, explain: "KMS Decrypt cannot decrypt the SDK message format, and the SDK cannot decrypt KMS Encrypt output." }
      - { text: "It requires an AWS account for every use", correct: false, explain: "An account is needed only if you choose KMS keys as wrapping keys." }
      - { text: "It is charged per encrypted object", correct: false, explain: "The SDK is free under Apache 2.0; KMS API calls it makes are billed by KMS." }
    source: https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html
  - q: "An agent action Lambda needs a third-party API key and should rotate it every 30 days without redeploying. Which service fits?"
    type: single
    options:
      - { text: "AWS Secrets Manager with automatic rotation, retrieved at runtime", correct: true, explain: "Secrets Manager stores API keys and rotates them on a schedule so applications fetch current values at runtime." }
      - { text: "AWS KMS", correct: false, explain: "KMS manages encryption keys, not application secrets; the docs recommend it for encryption keys." }
      - { text: "A Lambda environment variable", correct: false, explain: "Hard-coded or config-embedded credentials are the anti-pattern Secrets Manager replaces." }
      - { text: "AWS Certificate Manager", correct: false, explain: "ACM is recommended for private keys and certificates, not API keys." }
    source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
---

## 1. What it is and when to use it
KMS holds the keys that encrypt GenAI data at rest (knowledge bases, custom models, guardrails, S3, logs). Secrets Manager stores and rotates credentials (vector store logins, third-party API keys, tool credentials). The Encryption SDK does client-side envelope encryption when data must be protected before it reaches AWS or across services. Use customer managed keys when you need audit, revocation, or cross-account control.

## 2. Key concepts, limits, quotas, pricing dimensions
| Key type | Policy control | Rotation | Cost |
|---|---|---|---|
| Customer managed | You | Optional, you manage | Monthly fee plus use |
| AWS managed (`aws/<service>`) | Service; viewable | Required, about every year | No monthly fee, use fees |
| AWS owned | Service only | Service decides | None; not auditable |

- KMS keys are protected in FIPS 140-3 Level 3 HSMs and never leave KMS unencrypted. Alias names up to 256 characters; `aws/` prefix reserved. Multi-Region key IDs start with `mrk-`.
- **Bedrock default**: custom models and KB data use AWS owned keys at no charge; customer managed keys add KMS charges.
- **Fully managed KB**: one KMS key (set at creation) covers transient ingestion data and permanent storage; Bedrock creates a grant (CreateGrant) and retires it on KB delete. Creator needs `kms:CreateGrant`, `kms:GenerateDataKey`, `kms:Decrypt` with `kms:ViaService = bedrock.<region>.amazonaws.com`.
- **Custom KB (own vector store)**: ingestion job transient data key needs `kms:GenerateDataKey` and `kms:Decrypt` on the service role. S3 sources with SSE-KMS need `kms:Decrypt` with `kms:ViaService` for S3. Vector store secret encrypted with a CMK needs `kms:Decrypt` on the service role. `RetrieveAndGenerate` can encrypt sessions via `kmsKeyArn`; the key policy lets `bedrock.amazonaws.com` use `GenerateDataKey`/`Decrypt`.
- **Custom models**: primary grant (long-lived) and secondary grants (short-lived) created by Bedrock; key actions `Decrypt`, `GenerateDataKey`, `DescribeKey`, `CreateGrant`; invokers that only use the model need `kms:Decrypt`. Training and validation data is not stored by Bedrock after the job; output metrics follow the S3 bucket encryption. Fine-tuned models can replay training data, so filter confidential data first.
- **Guardrails**: key policy for `bedrock.amazonaws.com` with `kms:Decrypt`, `GenerateDataKey`, `DescribeKey`, conditioned on `aws:SourceAccount` `[unverified, from a summarised page]`.
- **Secrets Manager**: removes hard-coded credentials; rotation uses Lambda (billed as Lambda, except managed rotation); AWS managed key `aws/secretsmanager` is free, own CMK billed at KMS rates; no charge for secrets marked for deletion.
- **Encryption SDK**: free, open source, multiple languages; unique data key per object; multiple wrapping keys for portability; not interoperable with KMS Encrypt/Decrypt, DynamoDB Encryption Client or S3 client-side encryption.

## 3. Architecture and integration patterns
- KMS key per data domain (KB, model, logs) with key policy using `kms:ViaService` so only Bedrock can use the key through the service.
- Secrets Manager secret for the vector DB (Aurora, third-party) referenced by the KB; Lambda tools fetch API keys at runtime.
- CloudTrail records every Bedrock-initiated KMS call (CreateGrant, Decrypt) for audit.
- Encryption SDK in an ingestion pipeline to encrypt PII fields before writing to DynamoDB or S3 when you want data unreadable even to service-side access.

## 4. Exam focus
**Signal keywords -> answer**
- "customer controls the key / audit / revoke" -> customer managed key
- "rotate credentials / API key / DB password" -> Secrets Manager
- "client-side / before it leaves the app" -> Encryption SDK
- "only usable through Bedrock" -> `kms:ViaService`
- "AccessDenied during ingestion with encrypted S3" -> service role needs `kms:Decrypt`

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Secrets Manager vs KMS | Store and rotate secrets | Create and control encryption keys |
| AWS owned vs customer managed | Convenience, zero cost | Audit, revoke, policy control |
| Encryption SDK vs KMS Encrypt API | Large data, envelope, portable format | Small direct payloads `[direct size limit unverified]` |
| Key policy vs IAM policy | Key policy is mandatory root of trust | IAM policy only works if key policy allows IAM |

**Traps**: revoking a grant breaks model access; fully managed KB service role does not need KMS permissions but the creator does; SDK and KMS ciphertext formats are not interchangeable; AWS managed keys cannot be shared cross-account.

## 5. Security, governance, cost, and performance
- Use encryption context and `kms:ViaService` conditions; monitor with CloudTrail/CloudWatch.
- Customer managed keys add monthly and request charges; AWS owned keys are free.
- KMS request quotas apply (check Service Quotas); grants reduce per-call policy overhead `[unverified]`.
- Bedrock requires TLS 1.2 and recommends TLS 1.3; model providers cannot see prompts and completions.

## 6. Diagram
No diagram: permissions differ per Bedrock feature, so the table and bullets are clearer.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html (key types, rotation, pricing)
- https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-kb.html (KB encryption and permissions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-custom-job.html (custom model grants and key policies)
- https://docs.aws.amazon.com/bedrock/latest/userguide/encryption-guardrails.html (guardrail key policy)
- https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html (TLS, model deployment accounts)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html (secrets, rotation, pricing)
- https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html (Encryption SDK)
