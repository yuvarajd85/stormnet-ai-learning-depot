---
id: svc-aws-iam
kind: service
domain: services
title: "AWS IAM for developers"
tasks: ["2.1"]
skills: []
services: ["AWS IAM"]
sources:
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_terms-and-concepts.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user_externalid.html
diagram:
  nodes:
    - { id: principal, label: "Principal", x: 0, y: 0, what: "User, role, federated user or service making a request", why: "Identity of the caller", tip: "Workloads should use roles" }
    - { id: idp, label: "Identity-based policy", x: 220, y: -80, what: "Attached to user/group/role", why: "Defines what the principal may do", tip: "Managed vs inline" }
    - { id: boundary, label: "Permissions boundary / SCP / session policy", x: 220, y: 80, what: "Maximum-permission filters", why: "Cap, never grant", tip: "Effective perms = intersection" }
    - { id: eval, label: "Policy evaluation", x: 440, y: 0, what: "Explicit deny > allow > implicit deny", why: "Decision engine", tip: "Same account: either identity or resource allow suffices" }
    - { id: rp, label: "Resource-based policy", x: 660, y: -80, what: "On S3, SQS, KMS, Lambda...", why: "Cross-account without role assumption", tip: "KMS key policy is mandatory" }
    - { id: res, label: "Resource", x: 660, y: 80, what: "Target of the API call", why: "Access allowed or denied", tip: "Condition keys narrow scope" }
  edges:
    - { from: principal, to: idp, label: "attached" }
    - { from: idp, to: eval, label: "allow" }
    - { from: boundary, to: eval, label: "limit" }
    - { from: eval, to: res, label: "decision" }
    - { from: rp, to: res, label: "protects" }
quiz:
  - q: "A user has an identity policy allowing s3:GetObject on a bucket, but the bucket policy contains an explicit Deny for that user. Both are in the same account. What happens?"
    type: single
    options:
      - { text: "Access is denied because an explicit Deny overrides any Allow", correct: true, explain: "In policy evaluation an explicit deny always wins." }
      - { text: "Access is allowed because identity policies beat resource policies", correct: false, explain: "There is no such precedence; explicit deny overrides." }
      - { text: "Access is allowed because they are in the same account", correct: false, explain: "Same account only means one allow is enough absent a deny." }
      - { text: "The result is undefined", correct: false, explain: "Evaluation is deterministic." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html
  - q: "A developer is granted iam:CreateRole and iam:AttachRolePolicy but has a permissions boundary that allows only S3 and DynamoDB actions. What can the developer's effective permissions be?"
    type: single
    options:
      - { text: "Only actions allowed by both the identity policy and the boundary", correct: true, explain: "A boundary is a maximum; effective permissions are the intersection." }
      - { text: "Everything in the identity policy", correct: false, explain: "The boundary still filters." }
      - { text: "Everything in the boundary", correct: false, explain: "Boundaries do not grant." }
      - { text: "Nothing, boundaries block all IAM actions", correct: false, explain: "Only actions outside the intersection are blocked." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html
  - q: "Which statement about IAM roles is correct?"
    type: single
    options:
      - { text: "A role has no long-term credentials; it provides temporary credentials to whoever assumes it and has a trust policy", correct: true, explain: "Roles use trust policies and STS temporary credentials." }
      - { text: "A role has a password and access keys", correct: false, explain: "Those belong to users." }
      - { text: "A trust policy defines what the role can do", correct: false, explain: "That is the permissions policy." }
      - { text: "Roles can only be assumed by IAM users in the same account", correct: false, explain: "Services, other accounts and federated identities can assume roles." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_terms-and-concepts.html
  - q: "Which policy elements restrict an S3 action so it only works when the request uses TLS and comes from the company's AWS Organization? Choose TWO."
    type: multi
    options:
      - { text: "Condition Bool aws:SecureTransport", correct: true, explain: "Evaluates whether the request used TLS." }
      - { text: "Condition StringEquals aws:PrincipalOrgID", correct: true, explain: "Restricts to principals in the organization." }
      - { text: "Principal: *", correct: false, explain: "Principal alone does not restrict." }
      - { text: "NotResource", correct: false, explain: "Not a condition on transport or org." }
      - { text: "Version 2008-10-17", correct: false, explain: "Version needed for policy variables is 2012-10-17; it is not a restriction." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html
  - q: "An engineer wants developers to launch EC2 instances with only an approved role. What is the minimum control?"
    type: single
    options:
      - { text: "Allow iam:PassRole only for the approved role ARN, optionally with iam:PassedToService condition", correct: true, explain: "PassRole scoping prevents privilege escalation." }
      - { text: "Allow iam:* on the account", correct: false, explain: "Overly broad." }
      - { text: "Attach AdministratorAccess", correct: false, explain: "Violates least privilege." }
      - { text: "Use access keys inside the instance", correct: false, explain: "Not best practice." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html
  - q: "A SaaS provider asks to access a customer's account through a role. Which trust-policy addition prevents the confused deputy problem?"
    type: single
    options:
      - { text: "sts:ExternalId condition", correct: true, explain: "The external ID is a shared secret per customer." }
      - { text: "aws:SecureTransport", correct: false, explain: "Only enforces TLS." }
      - { text: "A deny on iam:*", correct: false, explain: "Does not address it." }
      - { text: "A bigger session duration", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user_externalid.html
---

## 1. What it is and when to use it
IAM controls who (authentication) can do what (authorization) on which AWS resources. For the DVA exam you are not administering IAM; you need to read and write policies, choose roles over keys, understand evaluation logic, cross-account access, and PassRole.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Principals**: root, IAM users, roles, federated users, AWS services. IAM is free.
- **Policy types**: identity-based (managed AWS/customer, inline), resource-based (bucket, queue, key, function policies), permissions boundaries, SCPs, session policies, ACLs, trust policies.
- **Policy JSON elements**: `Version` ("2012-10-17"), `Statement` with `Effect`, `Action`/`NotAction`, `Resource`/`NotResource`, `Principal` (resource/trust policies only), `Condition`.
- **Evaluation**: default implicit deny; explicit deny always wins; otherwise needs an allow; SCP, boundary and session policies must also allow (intersection). Same account: identity OR resource-based allow works; cross-account: both must allow.
- **Roles**: trust policy (who can assume) + permissions policy (what). Service roles, service-linked roles, instance profiles for EC2.
- **Conditions**: `StringEquals`, `ArnLike`, `IpAddress`, `Bool`, `...IfExists`; keys `aws:SourceIp`, `aws:PrincipalOrgID`, `aws:SecureTransport`, `aws:MultiFactorAuthPresent`, `aws:ResourceTag/*`, `aws:PrincipalTag/*`, `aws:SourceArn`/`aws:SourceAccount` (service confused deputy).
- **Policy variables**: `${aws:username}`, `${cognito-identity.amazonaws.com:sub}`.
- **ABAC**: tag principals and resources, one policy scales.

## 3. Architecture and integration patterns
- Lambda execution role, ECS task role, EC2 instance profile, EKS IRSA/Pod Identity.
- Cross-account: role + trust policy; or resource policy granting the other account (principal keeps its own permissions).
- Federation: IAM Identity Center, SAML/OIDC providers, Cognito.
- Org guardrails: SCP; delegated developer admin: permissions boundary.
- Tools: IAM Access Analyzer (policy validation, external access), IAM policy simulator, credential report, last-accessed data.

## 4. Exam focus
**Signal keywords -> answer**
- "application on EC2/Lambda needs access" -> role
- "limit maximum permissions delegated admin can grant" -> permissions boundary
- "restrict across all accounts in org" -> SCP
- "access without assuming a role, cross-account S3" -> bucket policy
- "service-specific permission to pass a role" -> iam:PassRole
- "AccessDenied but identity policy allows" -> check explicit deny, boundary, SCP, resource policy, KMS key policy
- "unexpected account access by a vendor" -> ExternalId

| X vs Y | X | Y |
|---|---|---|
| Identity vs resource policy | Attached to principal; no Principal element | Attached to resource; has Principal |
| Trust vs permissions policy | Who may assume | What the role may do |
| Boundary vs SCP | One identity | Whole account/OU |
| Managed vs inline | Reusable, versioned (up to 5 versions) | One-to-one, deleted with identity |
| Role vs user | Temporary | Long-term |

**Traps**: SCPs and boundaries never grant; Allow `Resource: *` for the wrong ARN level (bucket vs `bucket/*`); `NotAction` with Allow grants everything else; root user is not limited by IAM policies but is limited by SCP in member accounts.

## 5. Security, governance, cost, and performance
- Least privilege, start with managed policy then refine from Access Analyzer generated policies.
- MFA for humans; no root keys; rotate/disable unused keys; use Identity Center.
- Use `aws:SourceArn` / `aws:SourceAccount` on resource policies for service principals.
- No cost for IAM; mind IAM eventual consistency after create (propagation delay).

## 6. Diagram
How identity, resource, and boundary policies combine in evaluation.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html (evaluation)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html (best practices)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html (boundaries)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_terms-and-concepts.html (roles)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html (PassRole)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html (condition operators)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html (condition keys)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user_externalid.html (ExternalId)
