---
id: svc-aws-secrets-manager
kind: service
domain: services
title: "AWS Secrets Manager for developers"
tasks: ["2.2"]
skills: []
services: ["AWS Secrets Manager"]
sources:
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/getting-started.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/reference_limits.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/create_database_secret.html
  - https://docs.aws.amazon.com/secretsmanager/latest/userguide/retrieving-secrets_lambda.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
diagram:
  nodes:
    - { id: fn, label: "Lambda / app", x: 0, y: 0, what: "Calls GetSecretValue with its role", why: "No password in code", tip: "Needs secretsmanager:GetSecretValue and kms:Decrypt if CMK" }
    - { id: sm, label: "Secrets Manager", x: 220, y: 0, what: "Stores encrypted secret versions with staging labels", why: "Central secret + rotation", tip: "AWSCURRENT, AWSPREVIOUS, AWSPENDING" }
    - { id: kms, label: "KMS key", x: 440, y: -80, what: "Encrypts the secret value", why: "Envelope encryption", tip: "Cross-account needs a customer managed key" }
    - { id: rot, label: "Rotation Lambda", x: 440, y: 80, what: "createSecret, setSecret, testSecret, finishSecret steps", why: "Automatic credential rotation", tip: "Needs network path to the DB and to Secrets Manager" }
    - { id: db, label: "RDS / Aurora", x: 660, y: 80, what: "Credentials updated in database", why: "Short-lived credential hygiene", tip: "Managed rotation for RDS needs no custom code" }
  edges:
    - { from: fn, to: sm, label: "GetSecretValue" }
    - { from: sm, to: kms, label: "decrypt" }
    - { from: sm, to: rot, label: "invoke on schedule" }
    - { from: rot, to: db, label: "set new password" }
quiz:
  - q: "A Lambda function calls GetSecretValue on every invocation and incurs high cost and latency. What is the recommended optimization?"
    type: single
    options:
      - { text: "Cache the secret in the execution environment (client-side caching library or Lambda extension) with a TTL", correct: true, explain: "Caching reduces API calls and latency; refresh after TTL or on auth failure." }
      - { text: "Hard-code the secret in the deployment package", correct: false, explain: "Insecure and prevents rotation." }
      - { text: "Switch to a bigger instance", correct: false, explain: "Not relevant to Lambda." }
      - { text: "Turn off rotation", correct: false, explain: "Does not address call volume." }
    source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/retrieving-secrets_lambda.html
  - q: "Which is a key difference between Secrets Manager and SSM Parameter Store?"
    type: single
    options:
      - { text: "Secrets Manager provides built-in automatic rotation; Parameter Store does not", correct: true, explain: "Rotation with Lambda functions is a native Secrets Manager feature." }
      - { text: "Parameter Store cannot encrypt values", correct: false, explain: "SecureString uses KMS." }
      - { text: "Secrets Manager is free", correct: false, explain: "Secrets Manager charges per secret and API call; standard parameters are free." }
      - { text: "Secrets Manager cannot be accessed by Lambda", correct: false, explain: "It can." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
  - q: "Account A's application must read a secret in account B. How is this achieved? Choose TWO."
    type: multi
    options:
      - { text: "Add a resource-based policy to the secret allowing the account A principal", correct: true, explain: "Secrets support resource policies for cross-account access." }
      - { text: "Encrypt the secret with a customer managed KMS key that account A can use", correct: true, explain: "The AWS managed key aws/secretsmanager cannot be shared cross-account." }
      - { text: "Use the AWS managed key aws/secretsmanager", correct: false, explain: "Cannot be used cross-account." }
      - { text: "Copy the secret into a DynamoDB table", correct: false, explain: "Unsafe." }
      - { text: "Create IAM users in account B", correct: false, explain: "Not needed." }
    source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
  - q: "During rotation, applications must continue to authenticate with the existing credential until the new one is verified. Which feature enables this?"
    type: single
    options:
      - { text: "Version staging labels AWSCURRENT, AWSPENDING and AWSPREVIOUS", correct: true, explain: "Rotation creates the new version as AWSPENDING and moves AWSCURRENT after testing." }
      - { text: "Resource tags", correct: false, explain: "Tags do not control versions." }
      - { text: "CloudFront invalidation", correct: false, explain: "Unrelated." }
      - { text: "S3 versioning", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html
  - q: "A configuration value (feature flag URL) and a DB password both must be stored. The team wants the cheapest option for the non-rotating items. Which is best?"
    type: single
    options:
      - { text: "Parameter Store standard parameters (SecureString for sensitive), and Secrets Manager only for rotating credentials", correct: true, explain: "Standard parameters have no additional charge." }
      - { text: "Secrets Manager for everything", correct: false, explain: "Per-secret cost adds up." }
      - { text: "S3 objects", correct: false, explain: "Not designed for secrets." }
      - { text: "Lambda environment variables in plaintext", correct: false, explain: "Not secure." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
  - q: "A rotation Lambda for an RDS secret in a VPC times out. What is a likely cause?"
    type: single
    options:
      - { text: "The function has no network route to the Secrets Manager endpoint (needs NAT or VPC endpoint)", correct: true, explain: "The rotation function in a VPC needs access to both the database and Secrets Manager." }
      - { text: "The secret is too small", correct: false, explain: "Irrelevant." }
      - { text: "KMS rotation is disabled", correct: false, explain: "Irrelevant." }
      - { text: "S3 bucket policy", correct: false, explain: "Irrelevant." }
    source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html
---

## 1. What it is and when to use it
Secrets Manager stores, retrieves, rotates and audits secrets such as database credentials, API keys, OAuth tokens. Use it when you need automatic rotation, cross-account sharing, or multi-Region replication; use Parameter Store for plain config and cheap secrets.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Secret**: name/ARN, value (string or JSON key/value, up to 64 KB `[unverified: 65,536 bytes]`), versions with staging labels (`AWSCURRENT`, `AWSPREVIOUS`, `AWSPENDING`), tags, optional replicas in other Regions.
- **Encryption**: always KMS (default `aws/secretsmanager` or customer managed key). Need `kms:Decrypt` (and `GenerateDataKey` on create) on the key.
- **Rotation**: scheduled (rate or cron) or on demand; Lambda-based four steps `createSecret`, `setSecret`, `testSecret`, `finishSecret`; managed rotation for RDS/Aurora/Redshift/DocumentDB (no custom code) and single-user vs alternating-users strategy. Rotating function in VPC needs access to DB and Secrets Manager (endpoint/NAT).
- **Access**: IAM `secretsmanager:GetSecretValue`, resource policy for cross-account, condition `secretsmanager:ResourceTag`.
- **Retrieval**: `GetSecretValue`, SDK caching clients (Java/Python/JS/.NET), Lambda extension (localhost HTTP), ECS/EKS secret injection, CloudFormation dynamic reference `{{resolve:secretsmanager:...}}`.
- **Deletion**: scheduled with recovery window (7-30 days; default 30) or force delete.
- **Pricing**: per secret per month + per 10,000 API calls (free trial 30 days) `[unverified: amounts]`.

**Secrets Manager vs SSM Parameter Store**
| | Secrets Manager | Parameter Store |
|---|---|---|
| Rotation | Built-in | None (custom with EventBridge/Lambda) |
| Cost | Per secret + calls | Standard: free; advanced: charged |
| Size | up to 64 KB | Standard 4 KB, advanced 8 KB |
| Cross-account | Resource policy | Advanced parameters sharing via RAM `[unverified]` |
| Multi-Region replication | Yes | No (manual) |
| Encryption | Always (KMS) | SecureString optional (KMS) |
| Hierarchy/config | Flat names allowed with `/` | Hierarchy, versions, labels, policies |

## 3. Architecture and integration patterns
- Lambda/ECS/EC2 -> GetSecretValue (cache) -> RDS.
- RDS Proxy uses Secrets Manager for credentials.
- CloudFormation/CDK: `ManagedRotation`, generate random password into a secret (`GenerateSecretString`).
- CodeBuild/Pipeline: secret references for build env variables.
- EventBridge on `RotationSucceeded/Failed` and CloudTrail for access audit.

## 4. Exam focus
**Signal keywords -> answer**
- "rotate database password automatically" -> Secrets Manager
- "store config and secrets cheaply, hierarchical" -> Parameter Store
- "share secret cross-account" -> resource policy + customer managed KMS key
- "replicate secrets to DR Region" -> multi-Region replication
- "avoid hard-coded credentials in Lambda" -> Secrets Manager/Parameter Store + role, not env var plaintext
- "reduce latency and cost of retrieval" -> caching

**Traps**: AWS managed key cannot go cross-account; environment variables are visible in console/config; rotation Lambda lacks network; updating secret value does not restart apps - they must refetch; secret deletion has a recovery window.

## 5. Security, governance, cost, and performance
- Least-privilege `GetSecretValue` per secret ARN; deny non-VPC access with `aws:sourceVpce`; CloudTrail data events; rotate regularly.
- Cache to cut API cost; avoid secrets in logs.

## 6. Diagram
App fetches a secret, KMS decrypts it, and a rotation Lambda updates the database credentials.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html (overview)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/getting-started.html (getting started)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html (rotation)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/reference_limits.html (limits)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/create_database_secret.html (database secrets)
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/retrieving-secrets_lambda.html (Lambda retrieval)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html (Parameter Store)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html (standard vs advanced)
