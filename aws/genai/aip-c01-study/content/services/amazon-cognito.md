---
id: svc-amazon-cognito
kind: service
domain: services
title: "Amazon Cognito for GenAI app access"
tasks: ["2.3", "3.1"]
skills: []
services: ["Amazon Cognito"]
sources:
  - https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
quiz:
  - q: "A chat front end signs in customers and calls an API Gateway REST API that invokes Bedrock through Lambda. Which Cognito component validates callers?"
    type: single
    options:
      - { text: "A user pool with a COGNITO_USER_POOLS authorizer on the API methods", correct: true, explain: "The client signs in to the user pool, gets an ID or access token and sends it in the Authorization header; API Gateway validates it." }
      - { text: "An identity pool only", correct: false, explain: "Identity pools issue AWS credentials; they do not provide the JWT-validating authorizer for this pattern." }
      - { text: "A Lambda layer that stores passwords", correct: false, explain: "Not a managed authentication mechanism." }
      - { text: "AWS WAF alone", correct: false, explain: "WAF filters requests; it does not authenticate users." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html
  - q: "A mobile app must let signed-in users upload files directly to S3 using temporary credentials scoped to their department. Which design fits?"
    type: single
    options:
      - { text: "User pool for sign-in, identity pool to exchange the token for STS credentials, using role-based or principal-tag (ABAC) access control", correct: true, explain: "Identity pools exchange trusted tokens for temporary AWS credentials and support RBAC and attribute mapping to principal tags." }
      - { text: "User pool only; ID tokens can sign S3 requests", correct: false, explain: "JWTs are not AWS credentials; an identity pool is required for STS credentials." }
      - { text: "Embed IAM user keys in the app", correct: false, explain: "Long-term keys in clients are insecure." }
      - { text: "Identity Center permission sets", correct: false, explain: "Identity Center is for workforce access, not app customers." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
  - q: "An API Gateway method must authorize based on custom OAuth scopes (for example genai/chat). Which Cognito token should the client send?"
    type: single
    options:
      - { text: "The access token", correct: true, explain: "API Gateway docs: the access token authorizes on custom scopes of resource servers; the ID token authorizes on identity claims." }
      - { text: "The ID token", correct: false, explain: "The ID token is for identity claims, not scope-based authorization." }
      - { text: "The refresh token", correct: false, explain: "Refresh tokens obtain new tokens; they are not sent to APIs." }
      - { text: "An STS session token", correct: false, explain: "That is for AWS_IAM authorization, not the Cognito authorizer." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html
  - q: "Which statements about Amazon Cognito are correct? Choose TWO."
    type: multi
    options:
      - { text: "User pools and identity pools can be used independently of each other", correct: true, explain: "The docs state neither component requires the other." }
      - { text: "A user pool can federate enterprise SAML or OIDC IdPs and social IdPs and issue a standard set of JWTs", correct: true, explain: "User pools act as service provider to IdPs and as IdP to your app." }
      - { text: "An identity pool authenticates users and stores their profiles", correct: false, explain: "The user directory and authentication belong to user pools." }
      - { text: "AWS WAF cannot protect Cognito", correct: false, explain: "A Cognito user pool is a supported WAF resource type." }
      - { text: "Federated users get all user pool MFA and custom auth flow features", correct: false, explain: "Several features, such as MFA and custom flows, are unavailable to federated users." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
  - q: "A backend agent service (no human) must call a protected GenAI API using OAuth. Which Cognito capability applies?"
    type: single
    options:
      - { text: "Machine-to-machine authorization with the client_credentials grant from a user pool", correct: true, explain: "M2M issues an access token to an app or service authenticating as itself." }
      - { text: "Guest access in an identity pool", correct: false, explain: "Guest access issues limited AWS credentials, not OAuth access tokens for your API." }
      - { text: "SMS MFA", correct: false, explain: "MFA applies to human users." }
      - { text: "Hosted SAML metadata", correct: false, explain: "Irrelevant to service-to-service tokens." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
---

## 1. What it is and when to use it
Cognito is the customer identity layer for GenAI apps: a **user pool** is a directory and OIDC provider that authenticates users and issues JWTs; an **identity pool** exchanges trusted tokens for temporary AWS credentials. In GenAI architectures it normally sits in front of API Gateway so each prompt request carries a verified user identity for per-user quotas, authorization and audit.

## 2. Key concepts, limits, quotas, pricing dimensions
- **User pool**: sign-up/sign-in, social (Google, Apple, Facebook, Amazon) and SAML/OIDC federation, MFA (TOTP, SMS), managed login, groups, token customization, custom attributes. Some features (MFA, custom flows, security monitoring) are not available to federated users.
- **Identity pool**: STS credentials from user pool, SAML, OIDC or social tokens; optional unauthenticated (guest) identities; role-based access control (default role, rule-based, or user pool group) and attribute-based access control (claims mapped to principal tags, used with `aws:PrincipalTag`).
- **Tokens**: ID token (identity claims), access token (OAuth scopes), refresh token. M2M uses `client_credentials`.
- **API Gateway**: authorizer type `COGNITO_USER_POOLS`; token goes in the `Authorization` header; cross-account user pools supported. For IAM credentials use authorization type `AWS_IAM`.
- **Compliance/pricing**: HIPAA-BAA eligible, SOC 1-3, ISO 27001; see pricing page (no numbers captured) `[unverified]`.
- **WAF**: Cognito user pools can be protected by AWS WAF web ACLs; user pools also support WAF on the authentication frontend.

## 3. Architecture and integration patterns
- **Standard GenAI API**: client -> Cognito sign-in -> JWT -> API Gateway (Cognito authorizer + WAF + usage plans) -> Lambda -> Bedrock (execution role). The user identity flows through claims for per-tenant prompt filtering and metadata filters on knowledge bases.
- **Direct AWS access**: user pool -> identity pool -> scoped STS credentials -> S3 (uploads) or other services. Granting end users direct Bedrock invocation is possible but usually avoided so you keep guardrails, quotas and logging server-side `[unverified exam guidance]`.
- **Enterprise users**: federate Okta/ADFS via SAML/OIDC into the user pool; map groups to roles.
- **Agents/tools**: machine clients use client credentials with custom scopes.

## 4. Exam focus
**Signal keywords -> answer**
- "sign-up / sign-in / social login / JWT" -> user pool
- "temporary AWS credentials for app users / guests" -> identity pool
- "per-user or per-tenant claims" -> Cognito groups/custom attributes with token claims
- "machine-to-machine" -> user pool client_credentials
- "employees to AWS accounts" -> not Cognito, use IAM Identity Center

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| User pool vs identity pool | Who is this user (authentication) | What AWS resources may they reach (authorization) |
| ID token vs access token | Identity claims | OAuth scopes on API |
| Cognito authorizer vs Lambda authorizer | Standard Cognito JWT | Custom or third-party token logic |
| Cognito vs Identity Center | App customers | Workforce |

**Traps**: identity pool does not authenticate; JWT is not an AWS credential; guest access is opt-in; the refresh token is never sent to the API.

## 5. Security, governance, cost, and performance
- Constrain identity pool role trust to your pool; use ABAC with principal tags for tenant isolation.
- Enable MFA for local users; attach WAF to the user pool and API.
- Validate scopes at API Gateway so unauthorized prompts never reach Lambda or Bedrock (cost control).
- Log sign-ins and API calls to CloudTrail/CloudWatch.

## 6. Diagram
No diagram: simple token flow described in section 3.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html (user pools, identity pools, comparison)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html (API Gateway authorizer, ID vs access token)
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html (WAF protects Cognito user pools)
