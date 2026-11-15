---
id: svc-iam-identity
kind: service
domain: services
title: "IAM, Access Analyzer and Identity Center for GenAI"
tasks: ["1.6", "2.1", "2.3", "3.2"]
skills: []
services: ["IAM", "IAM Access Analyzer", "IAM Identity Center"]
sources:
  - https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonbedrock.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_id-based-policy-examples.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_service-with-iam.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-permissions.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
  - https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html
quiz:
  - q: "A platform team must stop every account in the organization from running inference on one specific foundation model, including Converse calls, without editing each account's policies. What is the most direct control?"
    type: single
    options:
      - { text: "An SCP that denies bedrock:InvokeModel and bedrock:InvokeModelWithResponseStream (and bedrock:CreateModelInvocationJob) on arn:aws:bedrock:*::foundation-model/<model-id>", correct: true, explain: "AWS documents this exact Deny as usable as an SCP; Converse and StartAsyncInvoke are blocked automatically when InvokeModel is denied." }
      - { text: "An identity-based Allow policy in each account that omits the model", correct: false, explain: "An omitted Allow can be overridden by any other Allow in the account; only an explicit Deny (SCP) is organization-wide." }
      - { text: "A VPC endpoint policy on bedrock (control plane) only", correct: false, explain: "Inference uses the bedrock-runtime endpoint, and endpoint policies apply only to traffic through that endpoint, not to all paths." }
      - { text: "Remove the AmazonBedrockFullAccess managed policy from all users", correct: false, explain: "Custom policies and roles can still grant inference; this does not target one model and is not organization-wide." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_id-based-policy-examples.html
  - q: "A company enables a global cross-Region inference profile, but an SCP with an aws:RequestedRegion allow-list of eu-west-1 blocks requests. Which SCP adjustment is documented for global profiles?"
    type: single
    options:
      - { text: "Allow requests where aws:RequestedRegion equals unspecified", correct: true, explain: "The cross-Region inference page lists SCP requirement for Global profiles as allowing aws:RequestedRegion unspecified; Geographic profiles need all destination Regions allowed." }
      - { text: "Allow only the source Region", correct: false, explain: "Geographic profiles need every destination Region in the profile allowed, and global profiles need the unspecified value; source-only is insufficient." }
      - { text: "Disable CloudTrail in the source Region", correct: false, explain: "CloudTrail logs cross-Region requests in the source Region and has no effect on authorization." }
      - { text: "Move to Provisioned Throughput", correct: false, explain: "Inference profiles do not support Provisioned Throughput; it does not address the SCP." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
  - q: "Which statements about IAM Access Analyzer are correct for auditing a GenAI account? Choose TWO."
    type: multi
    options:
      - { text: "An external access analyzer flags resource-based policies on KMS keys and Secrets Manager secrets that grant access outside the zone of trust", correct: true, explain: "KMS keys and Secrets Manager secrets are listed supported resource types for external access findings." }
      - { text: "An unused access analyzer reports unused roles, access keys, passwords and unused services and actions for active roles", correct: true, explain: "These are the documented unused-access findings, useful for trimming Bedrock permissions." }
      - { text: "External access analyzers are global and one analyzer covers every Region", correct: false, explain: "For external access it analyzes only resources in the Region where it is enabled; unused access is not Region-dependent." }
      - { text: "It blocks policy changes that grant public access", correct: false, explain: "It generates findings and validates policies; it does not enforce or block." }
      - { text: "It enforces guardrails on model invocations", correct: false, explain: "Guardrail enforcement is a Bedrock/IAM condition concern, not an Access Analyzer function." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
  - q: "A workforce of 5,000 users authenticates through an external SAML IdP and needs role-based access to Bedrock consoles in 30 accounts. Which design is recommended?"
    type: single
    options:
      - { text: "IAM Identity Center organization instance with permission sets assigned to groups across accounts", correct: true, explain: "The organization instance is the only one that manages access to AWS accounts and supports permission sets provisioned across accounts." }
      - { text: "An Amazon Cognito identity pool in each account", correct: false, explain: "Cognito targets application end users; workforce multi-account access is the Identity Center use case." }
      - { text: "IAM users with access keys in each account", correct: false, explain: "Long-term keys are discouraged; temporary credentials via federation are preferred." }
      - { text: "Account instances of IAM Identity Center in each account", correct: false, explain: "Account instances are for isolated deployments of select managed applications and cannot manage account access." }
    source: https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html
  - q: "A role must only be able to call Converse on a specific model through an approved inference profile. Which policy element supports this?"
    type: single
    options:
      - { text: "Condition bedrock:InferenceProfileArn on the Allow for bedrock:InvokeModel, InvokeModelWithResponseStream and Converse", correct: true, explain: "The Service Authorization Reference lists bedrock:InferenceProfileArn as a condition key for these inference actions." }
      - { text: "Condition bedrock:GuardrailIdentifier on Converse", correct: false, explain: "GuardrailIdentifier is associated with bedrock:ApplyGuardrail on the guardrail resource, not profile selection." }
      - { text: "A service-linked role for Bedrock", correct: false, explain: "Bedrock does not support service-linked roles." }
      - { text: "An ACL on the model", correct: false, explain: "Bedrock does not support ACLs." }
    source: https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonbedrock.html
---

## 1. What it is and when to use it
IAM is the authorization plane for every Bedrock call: who can invoke which model, apply which guardrail, retrieve from which knowledge base, and which service roles Bedrock assumes. IAM Access Analyzer validates and audits those policies; IAM Identity Center gives the workforce federated, temporary, multi-account access. Exam questions test least privilege, resource-level scoping, and preventive (SCP) versus detective (Access Analyzer) controls.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Bedrock action/resource/condition (per Service Authorization Reference)**: `bedrock:InvokeModel`, `InvokeModelWithResponseStream`, `Converse` on `model` resources, condition `bedrock:InferenceProfileArn`; `bedrock:ApplyGuardrail` on `guardrail`, condition `bedrock:GuardrailIdentifier`; `bedrock:Retrieve` on `knowledge-base`; `bedrock:InvokeAgent` on `agent`.
- **ARNs**: `foundation-model/<id>` (no account, `arn:aws:bedrock:*::foundation-model/...`), `provisioned-model/<name>`, `inference-profile/*`, `guardrail/<id>`, `agent/...`, `knowledge-base/...`.
- **Deny pattern**: deny `InvokeModel`, `InvokeModelWithResponseStream`, `CreateModelInvocationJob` on a model; Converse and StartAsyncInvoke are blocked automatically. `bedrock:InvokeModel*` is a wildcard option.
- **Bedrock IAM support**: identity-based, resource-based (guardrails and guardrail inference profiles only, recommended for account-level enforced guardrails, required for organization-level enforced guardrails), ABAC (`aws:ResourceTag`, `aws:RequestTag`, `aws:TagKeys`), temporary credentials, service roles. No ACLs, no service-linked roles.
- **Guardrails**: `ApplyGuardrail` alone needs only `bedrock:ApplyGuardrail` (third-party models); with FMs you also need InvokeModel permissions. Passing tags on `CreateGuardrail` needs `bedrock:TagResource`.
- **Access Analyzer**: external access (zone of trust = account or org; Region-scoped; new policy analysed within about 30 minutes), internal access, unused access (priced per role/user analysed), policy validation (100+ checks), custom policy checks, policy generation from CloudTrail.
- **Identity Center**: organization instance (manages AWS account access, permission sets) versus account instance (isolated app use).

## 3. Architecture and integration patterns
- **Layers**: SCP (org ceiling) -> identity policy (role) -> resource policy (guardrail) -> VPC endpoint policy -> KMS key policy. All must allow.
- **Workload roles**: Lambda or agent execution role scoped to one model ARN or inference profile; separate Bedrock **service roles** (knowledge base, agent, customization job) that Bedrock assumes; do not edit service roles unless guided.
- **Cross-Region inference**: allow the inference-profile ARN plus foundation-model ARNs in every destination Region; SCPs must allow all destination Regions (geographic) or `aws:RequestedRegion: unspecified` (global).
- **Workforce**: IdP -> Identity Center -> permission sets -> accounts; builders use short-lived credentials.
- **Governance loop**: Access Analyzer unused-access findings feed permission trimming; policy generation turns CloudTrail history into a least-privilege policy.

## 4. Exam focus
**Signal keywords -> answer**
- "prevent org-wide / regardless of account admins" -> SCP explicit Deny
- "restrict to approved model / profile" -> resource ARN or `bedrock:InferenceProfileArn`
- "enforce guardrail" -> `bedrock:GuardrailIdentifier` condition and guardrail resource-based policy
- "unintended external sharing of a key or secret" -> Access Analyzer external access
- "remove unused permissions" -> Access Analyzer unused access / policy generation
- "workforce SSO many accounts" -> Identity Center organization instance

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| SCP vs identity policy | Org-wide guardrail on max permissions | Grant specific permissions to a role |
| Access Analyzer vs CloudTrail | Detect policy-level exposure | Audit who actually called an API |
| Identity Center vs Cognito | Employees to AWS accounts/apps | Customers of your app |
| Service role vs execution role | Bedrock acts for you (KB, agent, job) | Your Lambda/app calls Bedrock |

**Traps**: SCPs never grant; omitting an Allow is not a Deny; no service-linked roles in Bedrock; a console user needs list/get actions beyond InvokeModel; `Resource: "*"` on model ARNs defeats least privilege; the foundation-model ARN has no account ID.

## 5. Security, governance, cost, and performance
- Prefer temporary credentials and MFA; validate every policy with Access Analyzer.
- Add a confused-deputy condition (`aws:SourceAccount` / `aws:SourceArn`) to service-role trust policies `[unverified for Bedrock in fetched pages]`.
- Access Analyzer unused access is billed per role/user analysed, per analyzer (each analyzer in each Region is charged); external access analyzers must exist in each Region.
- IAM and Identity Center themselves carry no per-use fee `[unverified]`.

## 6. Diagram
No diagram: layered policy evaluation is better learned from the table and bullets above.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonbedrock.html (actions, resources, condition keys)
- https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_id-based-policy-examples.html (deny inference SCP, provisioned model, best practices)
- https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_service-with-iam.html (IAM feature support, resource-based policies)
- https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-permissions.html (ApplyGuardrail permissions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html (SCP requirements for profiles)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html (Access Analyzer capabilities)
- https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html (Identity Center instances, permission sets)
