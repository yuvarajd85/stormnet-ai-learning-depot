---
id: svc-aws-sts
kind: service
domain: services
title: "AWS STS for developers"
tasks: ["2.1"]
skills: []
services: ["AWS STS"]
sources:
  - https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html
  - https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html
  - https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithSAML.html
  - https://docs.aws.amazon.com/STS/latest/APIReference/API_GetSessionToken.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_permissions-to-switch.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_configure-api-require.html
  - https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc.html
diagram:
  nodes:
    - { id: caller, label: "Caller", x: 0, y: 0, what: "IAM user, role, or federated token holder", why: "Wants temporary credentials", tip: "AssumeRole is a signed call" }
    - { id: sts, label: "AWS STS", x: 220, y: 0, what: "Issues AccessKeyId, SecretAccessKey, SessionToken, Expiration", why: "Short-lived credentials", tip: "Global endpoint plus regional endpoints" }
    - { id: trust, label: "Role trust policy", x: 440, y: -80, what: "Decides who may assume", why: "Authorization on the target role", tip: "Cross-account needs both sides" }
    - { id: creds, label: "Temporary credentials", x: 440, y: 80, what: "Valid until Expiration", why: "Used to sign SigV4 requests", tip: "Always include the session token" }
    - { id: svc, label: "AWS service", x: 660, y: 0, what: "Evaluates role permissions", why: "Access with scoped rights", tip: "Role chaining limited to 1 hour" }
  edges:
    - { from: caller, to: sts, label: "AssumeRole" }
    - { from: sts, to: trust, label: "check" }
    - { from: sts, to: creds, label: "issue" }
    - { from: creds, to: svc, label: "SigV4" }
quiz:
  - q: "A mobile app obtains an OIDC token from a public identity provider. Which STS operation exchanges it for AWS credentials?"
    type: single
    options:
      - { text: "AssumeRoleWithWebIdentity", correct: true, explain: "Web identity federation takes an OIDC token; no AWS credentials needed to call it." }
      - { text: "AssumeRoleWithSAML", correct: false, explain: "For SAML 2.0 assertions." }
      - { text: "GetSessionToken", correct: false, explain: "For IAM users, mainly MFA." }
      - { text: "DecodeAuthorizationMessage", correct: false, explain: "Decodes denied-authorization messages." }
    source: https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html
  - q: "A script must call a MFA-protected API using an IAM user's permissions. Which call provides credentials flagged as MFA-authenticated?"
    type: single
    options:
      - { text: "GetSessionToken with SerialNumber and TokenCode", correct: true, explain: "The resulting credentials include MFA context." }
      - { text: "GetCallerIdentity", correct: false, explain: "Only returns identity info." }
      - { text: "AssumeRoleWithWebIdentity", correct: false, explain: "Not for IAM users." }
      - { text: "CreateAccessKey", correct: false, explain: "Creates long-term keys." }
    source: https://docs.aws.amazon.com/STS/latest/APIReference/API_GetSessionToken.html
  - q: "A Lambda function in account A assumes a role in account B. Which two things must be in place? Choose TWO."
    type: multi
    options:
      - { text: "The role in B has a trust policy allowing the Lambda execution role (or account A)", correct: true, explain: "Trust policy authorizes the assumer." }
      - { text: "The Lambda execution role is allowed sts:AssumeRole on the role ARN in B", correct: true, explain: "Identity-side permission is also required cross-account." }
      - { text: "Account B must create IAM users for Lambda", correct: false, explain: "Not needed." }
      - { text: "A VPC peering between the accounts", correct: false, explain: "STS is a regional/global API, not network-peered." }
      - { text: "Enable MFA on Lambda", correct: false, explain: "Not applicable." }
    source: https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html
  - q: "A script's assumed-role credentials expire after one hour and the role's max session duration is 12 hours. How can the script get a longer session when it assumes the role directly with an IAM user?"
    type: single
    options:
      - { text: "Pass DurationSeconds up to the role's maximum session duration in AssumeRole", correct: true, explain: "DurationSeconds is 900 seconds up to the role maximum (1 to 12 hours)." }
      - { text: "Retry AssumeRole on each call", correct: false, explain: "Inefficient and unnecessary." }
      - { text: "Edit the credentials file expiry", correct: false, explain: "Expiry is server-side." }
      - { text: "Chain roles repeatedly", correct: false, explain: "Role chaining limits to 1 hour." }
    source: https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html
  - q: "A request signed with temporary credentials fails with InvalidClientTokenId / security token invalid. What is a likely cause?"
    type: single
    options:
      - { text: "The session token was omitted from the request or the credentials expired", correct: true, explain: "Temporary credentials need all three parts and expire." }
      - { text: "STS credentials cannot be used with S3", correct: false, explain: "They can." }
      - { text: "The access key id is too long", correct: false, explain: "Not a limitation." }
      - { text: "KMS is disabled", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html
---

## 1. What it is and when to use it
STS issues temporary, limited-privilege credentials for IAM roles, federated users, and IAM users with MFA. Every workload role (Lambda, EC2, ECS) and every federation path ends in an STS call.

## 2. Key concepts, limits, quotas, pricing dimensions
| API | Who calls it | Purpose |
|---|---|---|
| `AssumeRole` | IAM user/role (signed) | Cross-account or elevated role; supports MFA, ExternalId, session tags, session policy |
| `AssumeRoleWithWebIdentity` | Unsigned, OIDC token | Web/mobile federation (Cognito, Google, EKS IRSA, GitHub OIDC) |
| `AssumeRoleWithSAML` | Unsigned, SAML assertion | Enterprise SSO |
| `GetSessionToken` | IAM user or root | Temporary creds, MFA enforcement; cannot call most IAM APIs without MFA |
| `GetFederationToken` | IAM user | Custom identity broker, scoped by policy |
| `GetCallerIdentity` | Anyone | Who am I; needs no permission |
| `DecodeAuthorizationMessage` | Anyone allowed | Decode encoded AccessDenied message |

- Output: AccessKeyId, SecretAccessKey, SessionToken, Expiration.
- `AssumeRole` DurationSeconds: 900 s minimum up to role MaxSessionDuration (1-12 h); default 1 h. Role chaining limits sessions to 1 hour.
- Session policies and session tags narrow or tag the session (ABAC).
- STS is free. Global endpoint `sts.amazonaws.com` plus regional endpoints (preferred for latency and resilience).

## 3. Architecture and integration patterns
- CLI profile with `role_arn`, `source_profile`, `mfa_serial`; SDK assume-role credential provider auto-refreshes.
- EKS IRSA / GitHub Actions: OIDC provider + `AssumeRoleWithWebIdentity`.
- Cognito identity pool calls STS on behalf of the user.
- Identity broker: `GetFederationToken` for custom auth.
- Lambda cross-account: `AssumeRole` then create clients with the returned credentials; cache until near expiry.

## 4. Exam focus
**Signal keywords -> answer**
- "temporary credentials" -> STS
- "SAML IdP/Active Directory" -> AssumeRoleWithSAML (or Identity Center)
- "social login, mobile" -> AssumeRoleWithWebIdentity / Cognito
- "MFA on CLI" -> GetSessionToken or AssumeRole with token code
- "decode authorization failure message" -> DecodeAuthorizationMessage
- "which identity am I using" -> `aws sts get-caller-identity`

| X vs Y | X | Y |
|---|---|---|
| AssumeRole vs GetSessionToken | Switch to another role/account | Same identity, add MFA |
| AssumeRole vs PassRole | Get credentials now | Delegate role to a service |

**Traps**: role chaining 1 h cap; forgetting the SessionToken; SAML/web-identity calls are unsigned, so they need no prior credentials; GetSessionToken credentials from root have restrictions.

## 5. Security, governance, cost, and performance
- Prefer short sessions; add `aws:SourceIdentity`/ExternalId conditions; log via CloudTrail (AssumeRole events with session name).
- Use regional STS endpoints; cache credentials to avoid throttling.

## 6. Diagram
Caller requests credentials from STS, trust policy checked, temporary credentials sign service calls.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html (AssumeRole)
- https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html (web identity)
- https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithSAML.html (SAML)
- https://docs.aws.amazon.com/STS/latest/APIReference/API_GetSessionToken.html (session token)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_permissions-to-switch.html (switch roles)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_configure-api-require.html (MFA)
- https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc.html (OIDC)
