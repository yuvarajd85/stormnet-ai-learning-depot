---
id: svc-aws-kms
kind: service
domain: services
title: "AWS KMS for developers"
tasks: ["2.2"]
skills: []
services: ["AWS KMS"]
sources:
  - https://docs.aws.amazon.com/kms/latest/developerguide/overview.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/grants.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/encrypt_context.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/requests-per-second.html
  - https://docs.aws.amazon.com/kms/latest/developerguide/symmetric-asymmetric.html
  - https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html
diagram:
  nodes:
    - { id: app, label: "App / SDK", x: 0, y: 0, what: "Calls KMS APIs with IAM credentials", why: "Needs data keys or small-value crypto", tip: "Needs IAM permission AND key policy allow" }
    - { id: cmk, label: "KMS key (KEK)", x: 220, y: 0, what: "Symmetric AES-256-GCM key in HSMs", why: "Key material never leaves KMS unencrypted", tip: "Key policy is required; IAM alone is not enough unless policy enables it" }
    - { id: gdk, label: "GenerateDataKey", x: 440, y: -80, what: "Returns plaintext key + ciphertext key", why: "Envelope encryption for big data", tip: "WithoutPlaintext variant for later use" }
    - { id: enc, label: "Local AES encrypt", x: 660, y: -80, what: "App encrypts data with plaintext key", why: "No size limit, fast", tip: "Wipe plaintext key from memory" }
    - { id: dec, label: "Decrypt", x: 440, y: 80, what: "Decrypts the encrypted data key", why: "Recover data key to decrypt data", tip: "Encryption context must match" }
    - { id: grant, label: "Grants / service use", x: 660, y: 80, what: "S3, EBS, RDS use grants via ViaService", why: "Delegated, revocable permission", tip: "kms:ViaService condition restricts key to a service" }
  edges:
    - { from: app, to: cmk, label: "IAM + key policy" }
    - { from: cmk, to: gdk, label: "" }
    - { from: gdk, to: enc, label: "plaintext key" }
    - { from: app, to: dec, label: "ciphertext key" }
    - { from: cmk, to: grant, label: "" }
quiz:
  - q: "A key policy lists only the account root as principal with kms:*. An IAM role in that account has an identity policy allowing kms:Decrypt on the key. Can the role decrypt?"
    type: single
    options:
      - { text: "Yes, because the default key policy enables IAM policies to control access to the key", correct: true, explain: "The root principal statement lets IAM policies grant access." }
      - { text: "No, IAM policies can never grant KMS access", correct: false, explain: "They can when the key policy delegates to IAM." }
      - { text: "No, a grant is always required", correct: false, explain: "Grants are an alternative." }
      - { text: "Only if the key is AWS managed", correct: false, explain: "Applies to either type." }
    source: https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html
  - q: "Which call returns both a plaintext data key and the same key encrypted under a KMS key?"
    type: single
    options:
      - { text: "GenerateDataKey", correct: true, explain: "Returns Plaintext and CiphertextBlob." }
      - { text: "GenerateDataKeyWithoutPlaintext", correct: false, explain: "Returns only the encrypted key." }
      - { text: "Encrypt", correct: false, explain: "Encrypts supplied data up to 4,096 bytes." }
      - { text: "ReEncrypt", correct: false, explain: "Re-encrypts ciphertext under another key." }
    source: https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html
  - q: "Decrypting ciphertext fails with an InvalidCiphertextException/AccessDenied although the caller has permissions. The data was encrypted with an encryption context {tenant: a1}. What is the likely cause?"
    type: single
    options:
      - { text: "Decrypt was called without the same encryption context", correct: true, explain: "The context is bound as authenticated data and must match exactly." }
      - { text: "The KMS key was rotated", correct: false, explain: "Rotation keeps old key material for decryption." }
      - { text: "The data key was too short", correct: false, explain: "Unrelated." }
      - { text: "Encryption context must be secret", correct: false, explain: "It is not secret and appears in CloudTrail." }
    source: https://docs.aws.amazon.com/kms/latest/developerguide/encrypt_context.html
  - q: "A security team wants to remove a KMS key. What is the safest correct action?"
    type: single
    options:
      - { text: "Disable the key first to test impact, then schedule deletion with a 7 to 30 day waiting period", correct: true, explain: "Deletion is irreversible after the waiting period; the key can be cancelled during it." }
      - { text: "Delete immediately", correct: false, explain: "There is no immediate deletion for KMS keys." }
      - { text: "Remove from key policy", correct: false, explain: "Does not delete it." }
      - { text: "Rotate it", correct: false, explain: "Rotation does not delete." }
    source: https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html
  - q: "Which are true about KMS automatic key rotation for a customer managed symmetric key? Choose TWO."
    type: multi
    options:
      - { text: "The key ID and ARN stay the same", correct: true, explain: "Only the backing key material changes." }
      - { text: "Older key material is retained to decrypt existing ciphertext", correct: true, explain: "Data does not need re-encryption." }
      - { text: "Existing ciphertext must be manually re-encrypted", correct: false, explain: "Not required." }
      - { text: "Rotation is enabled by default for customer managed keys", correct: false, explain: "You must enable it; AWS managed keys rotate automatically." }
      - { text: "Asymmetric keys rotate automatically", correct: false, explain: "Automatic rotation applies to symmetric keys." }
    source: https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html
  - q: "An application serving high traffic receives ThrottlingException from KMS when encrypting each S3 object with SSE-KMS. Which mitigations apply? Choose TWO."
    type: multi
    options:
      - { text: "Enable S3 Bucket Keys", correct: true, explain: "Bucket keys reduce KMS requests." }
      - { text: "Cache data keys and use exponential backoff / request a quota increase", correct: true, explain: "KMS request quotas are shared per account and Region; caching reduces calls." }
      - { text: "Use more IAM users", correct: false, explain: "Quotas are not per user." }
      - { text: "Switch to a larger key size", correct: false, explain: "Does not affect throttling." }
      - { text: "Disable CloudTrail", correct: false, explain: "Irrelevant." }
    source: https://docs.aws.amazon.com/kms/latest/developerguide/requests-per-second.html
---

## 1. What it is and when to use it
KMS creates and controls cryptographic keys used to protect data across AWS services and in your own code. It is the root of envelope encryption, SSE-KMS, EBS/RDS/DynamoDB encryption, Secrets Manager and SSM SecureString.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Key types**: AWS owned (invisible, free), AWS managed (`aws/<service>`, rotates automatically about yearly, policy fixed), customer managed (you set policy, rotation, tags, aliases; monthly fee + requests).
- **Key spec**: symmetric (AES-256-GCM, default) vs asymmetric (RSA/ECC for sign/verify or encrypt, public key download) vs HMAC. Multi-Region keys share key material across Regions. Key stores: custom (CloudHSM/external).
- **Encrypt/Decrypt direct**: max 4,096 bytes plaintext. Larger data -> **envelope encryption**: `GenerateDataKey` (plaintext + encrypted), `GenerateDataKeyWithoutPlaintext`, `Decrypt` the data key, `ReEncrypt`, `GenerateRandom`. AWS Encryption SDK automates it (with data-key caching).
- **Authorization**: key policy (mandatory resource policy) + IAM policies (only if key policy delegates, via account root statement) + **grants** (temporary, programmatic, revocable; used by services; `CreateGrant`, `RetireGrant`, `RevokeGrant`). Conditions: `kms:ViaService`, `kms:EncryptionContext:*`, `kms:CallerAccount`, `kms:GrantIsForAWSResource`.
- **Encryption context**: non-secret key-value AAD; must match on decrypt; logged in CloudTrail; use for auditing and condition keys.
- **Rotation**: customer managed symmetric keys optional automatic rotation (default 365 days, configurable) `[unverified: allowed range]`; key ID/ARN unchanged; old material retained. Manual rotation = new key + alias update.
- **Aliases**: `alias/name` friendly pointer; swap key behind alias.
- **States**: Enabled, Disabled, PendingDeletion (waiting period 7-30 days), PendingImport.
- **Quotas**: cryptographic operations request rate is shared per account/Region, varying by key type and Region; throttling returns `ThrottlingException` (see requests-per-second page for current numbers).
- **Cross-account**: key policy must allow external account AND that account's IAM must allow principal. AWS managed keys cannot be shared cross-account.
- **Pricing**: per customer managed key per month, per 10,000 API requests, extra for asymmetric/HSM `[unverified: rates]`.

## 3. Architecture and integration patterns
- S3 SSE-KMS (+ Bucket Keys), DynamoDB, EBS, RDS, SQS/SNS, Lambda environment variables, CloudWatch Logs, Secrets Manager, Parameter Store SecureString.
- Client-side envelope encryption of fields before DynamoDB/S3 write.
- Sign/verify (JWT, code signing) with asymmetric keys; HMAC for message authentication.
- Per-tenant isolation: encryption context + condition `kms:EncryptionContext:tenant`.

## 4. Exam focus
**Signal keywords -> answer**
- "encrypt > 4 KB with KMS" -> GenerateDataKey envelope encryption
- "audit key usage, rotate, disable" -> customer managed key
- "key policy" -> required; "IAM not enough" -> key policy must allow
- "delegate temporary key access to a service" -> grants
- "same ciphertext cross-Region" -> multi-Region keys
- "throttled by KMS" -> S3 bucket keys, caching, backoff
- "restrict key to S3 only" -> `kms:ViaService`
- "AccessDenied reading encrypted object" -> need `kms:Decrypt` (and key policy) in addition to `s3:GetObject`

| X vs Y | X | Y |
|---|---|---|
| AWS managed vs customer managed | Free, no control | Policy, rotation, disable, cross-account |
| Encrypt vs GenerateDataKey | <=4 KB | Any size, envelope |
| Key policy vs grant | Long-lived static | Temporary, programmatic |
| KMS vs CloudHSM | Managed, multi-tenant HSM-backed | Dedicated single-tenant HSM `[unverified: detail]` |

**Traps**: deleting a key makes data unrecoverable; rotation does not re-encrypt data; AWS managed key cannot be used cross-account; forgetting kms permissions for the uploader (`GenerateDataKey`) and the reader (`Decrypt`).

## 5. Security, governance, cost, and performance
- Separate key administrators from key users; use `kms:ViaService`; enable CloudTrail; alarm on `ScheduleKeyDeletion`.
- Cost and speed: cache data keys, Bucket Keys, avoid per-record KMS calls.

## 6. Diagram
Envelope encryption: GenerateDataKey, local encryption, Decrypt of the data key, and grants for services.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/kms/latest/developerguide/overview.html (overview)
- https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html (concepts)
- https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html (key policies)
- https://docs.aws.amazon.com/kms/latest/developerguide/grants.html (grants)
- https://docs.aws.amazon.com/kms/latest/developerguide/encrypt_context.html (encryption context)
- https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html (rotation)
- https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html (deletion)
- https://docs.aws.amazon.com/kms/latest/developerguide/requests-per-second.html (quotas)
- https://docs.aws.amazon.com/kms/latest/developerguide/symmetric-asymmetric.html (key types)
- https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html (GenerateDataKey)
