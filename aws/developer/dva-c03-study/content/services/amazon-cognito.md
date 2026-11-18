---
id: svc-amazon-cognito
kind: service
domain: services
title: "Amazon Cognito for developers"
tasks: ["2.1"]
skills: []
services: ["Amazon Cognito"]
sources:
  - https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-with-identity-providers.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/token-endpoint.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-lambda-trigger-syntax-shared.html
  - https://docs.aws.amazon.com/cognito/latest/developerguide/quotas.html
diagram:
  nodes:
    - { id: client, label: "App client", x: 0, y: 0, what: "Web/mobile app using managed login or SDK", why: "Starts sign-in", tip: "Public clients have no secret; use PKCE" }
    - { id: idp, label: "External IdP", x: 220, y: -90, what: "Google, Apple, Facebook, OIDC, SAML", why: "Federated sign-in", tip: "User pool normalizes to its own JWTs" }
    - { id: up, label: "User pool", x: 220, y: 0, what: "User directory + token service", why: "Sign-up, MFA, groups, triggers", tip: "Returns ID, access, refresh tokens" }
    - { id: apigw, label: "API Gateway", x: 440, y: -90, what: "Cognito authorizer validates JWT", why: "Protect REST APIs", tip: "Validates signature and expiry, no Lambda needed" }
    - { id: ip, label: "Identity pool", x: 440, y: 90, what: "Maps tokens to IAM roles", why: "Temporary AWS credentials", tip: "Authenticated and unauthenticated (guest) roles" }
    - { id: aws, label: "S3 / DynamoDB", x: 660, y: 90, what: "AWS resources", why: "Direct, scoped access", tip: "Use identity ID in policy variable" }
  edges:
    - { from: client, to: up, label: "sign in" }
    - { from: idp, to: up, label: "federate" }
    - { from: up, to: apigw, label: "JWT" }
    - { from: up, to: ip, label: "ID token" }
    - { from: ip, to: aws, label: "STS creds" }
quiz:
  - q: "A web app needs sign-up, sign-in, MFA and a JWT to call API Gateway. No direct AWS service access from the browser is required. What should be used?"
    type: single
    options:
      - { text: "A Cognito user pool with an API Gateway Cognito authorizer", correct: true, explain: "User pools authenticate and issue JWTs that API Gateway validates." }
      - { text: "A Cognito identity pool only", correct: false, explain: "Identity pools hand out AWS credentials; they are not a user directory." }
      - { text: "IAM users for every customer", correct: false, explain: "Does not scale and is not intended for app users." }
      - { text: "Lambda authorizer reading a DynamoDB users table", correct: false, explain: "Reinvents a managed directory." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
  - q: "Guests (not signed in) of a mobile app should be able to read public S3 content with temporary AWS credentials. What enables this?"
    type: single
    options:
      - { text: "An identity pool with unauthenticated identities enabled and a limited unauthenticated IAM role", correct: true, explain: "Identity pools support guest access via a separate unauthenticated role." }
      - { text: "A user pool app client without a secret", correct: false, explain: "Still requires users to authenticate." }
      - { text: "Embedding root keys", correct: false, explain: "Never." }
      - { text: "Cognito groups", correct: false, explain: "Groups label users in a user pool." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html
  - q: "Which token should a backend verify to authorize API calls for scopes and groups, and which carries user profile attributes? Choose TWO correct statements."
    type: multi
    options:
      - { text: "The access token carries scopes and groups for authorizing API access", correct: true, explain: "Access tokens are used for authorization against resource servers." }
      - { text: "The ID token carries user identity claims such as email", correct: true, explain: "ID tokens contain profile claims for the client." }
      - { text: "The refresh token is sent to API Gateway on every call", correct: false, explain: "Refresh tokens are only sent to Cognito to obtain new tokens." }
      - { text: "Tokens are opaque and cannot be decoded", correct: false, explain: "They are JWTs signed with the pool's keys (JWKS)." }
      - { text: "Tokens never expire", correct: false, explain: "ID and access tokens are short-lived." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-with-identity-providers.html
  - q: "After sign-up a user must automatically be added to a DynamoDB profile table and custom claims must be added to the ID token. Which feature?"
    type: single
    options:
      - { text: "Cognito Lambda triggers (post confirmation and pre token generation)", correct: true, explain: "Triggers hook into the user pool lifecycle for custom logic and claim customization." }
      - { text: "Cognito Sync", correct: false, explain: "Legacy sync of app data, not lifecycle hooks." }
      - { text: "S3 events", correct: false, explain: "Not related to sign-up." }
      - { text: "CloudTrail", correct: false, explain: "Logging only." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-lambda-trigger-syntax-shared.html
  - q: "A company wants employees to sign in to a customer-facing app with their corporate SAML IdP and get a Cognito JWT. What is configured?"
    type: single
    options:
      - { text: "SAML identity provider in the user pool", correct: true, explain: "User pools federate with SAML/OIDC/social IdPs and issue their own tokens." }
      - { text: "An IAM user per employee", correct: false, explain: "Not appropriate." }
      - { text: "A KMS key", correct: false, explain: "Unrelated." }
      - { text: "ALB listener on port 22", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html
---

## 1. What it is and when to use it
Cognito adds sign-up, sign-in and access control to apps. Two parts: **user pools** (authentication, user directory, JWT issuer, federation) and **identity pools** (federated identities that obtain temporary AWS credentials via STS). Use it whenever an app's end users (not employees with IAM Identity Center) need login or AWS access.

## 2. Key concepts, limits, quotas, pricing dimensions
| | User pool | Identity pool |
|---|---|---|
| Purpose | Who are you? Authentication | What AWS can you use? Authorization |
| Output | ID, access, refresh JWTs | AccessKey/Secret/SessionToken |
| Federation | Social, OIDC, SAML, or local users | Accepts user pool, social, OIDC, SAML, developer-authenticated identities |
| Guests | No | Yes (unauthenticated role) |
- **Tokens**: ID token (identity claims), access token (scopes, `cognito:groups`), refresh token (get new ID/access tokens). Defaults: access/ID 1 hour (configurable from 5 minutes up to 1 day), refresh 30 days (configurable) `[unverified: exact ranges]`. Verify with the pool's JWKS (`/.well-known/jwks.json`): signature, `exp`, `iss`, `aud`/`client_id`, `token_use`.
- **Features**: password policies, MFA (SMS/TOTP), adaptive auth, groups (map to IAM roles), custom attributes, hosted UI/managed login, OAuth2 flows (authorization code + PKCE recommended; implicit discouraged), app clients (with/without secret), resource servers and custom scopes, device tracking, user import.
- **Lambda triggers**: pre sign-up, post confirmation, pre authentication, post authentication, pre token generation, custom message, user migration, define/create/verify auth challenge (custom auth).
- **Identity pool roles**: authenticated vs unauthenticated; rules/token-based role mapping; enhanced vs basic flow; policy variable `${cognito-identity.amazonaws.com:sub}`.
- **Pricing**: user pools by monthly active users (tiered, features like advanced security cost more) `[unverified: rates]`; identity pools free for basic usage `[unverified]`. Rate and resource quotas apply (see quotas page).

## 3. Architecture and integration patterns
- SPA/mobile -> Cognito managed login -> JWT -> API Gateway (Cognito authorizer or JWT authorizer for HTTP APIs) -> Lambda; Lambda reads claims from `requestContext.authorizer.claims`.
- ALB can authenticate with Cognito (`authenticate-cognito` action).
- Direct S3 upload: identity pool role with per-user prefix.
- Fine-grained: user pool groups with role ARN -> identity pool role resolution.
- Custom auth/passwordless via challenge triggers.
- Amplify libraries wrap Cognito (Auth).

## 4. Exam focus
**Signal keywords -> answer**
- "user sign-up/sign-in, MFA, social login" -> user pool
- "temporary AWS credentials for app users" -> identity pool
- "guest access" -> identity pool unauthenticated role
- "authorize API Gateway with minimal code" -> Cognito authorizer
- "custom claims, modify token" -> pre token generation trigger
- "migrate users from legacy DB on first login" -> user migration trigger
- "hosted login page" -> managed login/hosted UI
- "access token scopes" -> resource server custom scopes

| X vs Y | X | Y |
|---|---|---|
| User pool vs identity pool | JWTs, directory | AWS credentials |
| ID vs access token | Who the user is | What they may call |
| Cognito vs IAM Identity Center | App end users | Workforce access to AWS accounts |
| Cognito authorizer vs Lambda authorizer | JWT from pool | Any custom token logic |

**Traps**: user pool alone does not grant AWS credentials; do not send ID token where access token is expected (API with scopes); refresh token goes only to Cognito; API Gateway API keys are not user authentication.

## 5. Security, governance, cost, and performance
- Use authorization code + PKCE, enable MFA, restrict callback URLs, short token lifetimes, token revocation, advanced security features for risk.
- Least-privilege identity pool roles; never grant unauthenticated roles write access broadly.
- Cost driven by MAU and add-ons; caching of JWKS in the verifier.

## 6. Diagram
Federated login through a user pool, JWT to API Gateway, and identity pool exchange for AWS credentials.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html (overview)
- https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html (identity pools)
- https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-with-identity-providers.html (tokens)
- https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html (access token)
- https://docs.aws.amazon.com/cognito/latest/developerguide/token-endpoint.html (token endpoint)
- https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-lambda-trigger-syntax-shared.html (Lambda triggers)
- https://docs.aws.amazon.com/cognito/latest/developerguide/quotas.html (quotas)
