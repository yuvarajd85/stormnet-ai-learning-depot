---
id: svc-amazon-api-gateway
kind: service
domain: services
title: "Amazon API Gateway for developers"
tasks: ["1.1", "1.2"]
skills: []
services: ["Amazon API Gateway"]
sources:
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/models-mappings.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 100, what: "Browser, mobile, partner", why: "Calls the public endpoint", tip: "Throttled clients get 429" }
    - { id: auth, label: "Authorizer", x: 220, y: 0, what: "IAM, Cognito, Lambda authorizer, JWT (HTTP API)", why: "Authenticate and authorize", tip: "Lambda authorizer for custom/bearer token logic" }
    - { id: gw, label: "API Gateway stage", x: 220, y: 100, what: "Validation, throttling, cache, WAF, usage plans", why: "Protects backend", tip: "Cache TTL default 300 s" }
    - { id: map, label: "Mapping templates", x: 440, y: 100, what: "VTL transforms request/response (non-proxy)", why: "Reshape payloads without code", tip: "Proxy integration skips mapping" }
    - { id: lam, label: "Lambda", x: 660, y: 0, what: "Proxy or custom integration", why: "Serverless backend", tip: "Return statusCode/headers/body" }
    - { id: aws, label: "AWS service (SQS, Step Functions...)", x: 660, y: 200, what: "Direct service integration", why: "No Lambda needed", tip: "Needs mapping template and IAM role" }
  edges:
    - { from: client, to: gw, label: "HTTPS" }
    - { from: gw, to: auth, label: "authorize" }
    - { from: gw, to: map, label: "integration request" }
    - { from: map, to: lam, label: "invoke" }
    - { from: map, to: aws, label: "SendMessage" }
quiz:
  - q: "Different customers must receive different request rate limits and monthly quotas on the same API. Which approach?"
    type: single
    options:
      - { text: "REST API usage plans with API keys", correct: true, explain: "Usage plans and API keys provide per-client throttling and quotas; HTTP APIs lack API keys and per-client rate limiting." }
      - { text: "HTTP API with a JWT authorizer", correct: false, explain: "Authorizes but does not give per-client quotas." }
      - { text: "A stage variable", correct: false, explain: "Stage variables parametrize configuration." }
      - { text: "Increase the account throttle quota", correct: false, explain: "Account-level, not per client." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html
  - q: "A Lambda proxy integration returns a plain string and API Gateway responds with 502. What is the likely cause?"
    type: single
    options:
      - { text: "The function did not return the required statusCode/headers/body structure", correct: true, explain: "Proxy integration requires an output object in that format; otherwise a malformed Lambda proxy response (502) results." }
      - { text: "The function timeout is 15 minutes", correct: false, explain: "Would cause a 504 at 29 s, not a format error." }
      - { text: "Cache TTL is 300", correct: false, explain: "Unrelated." }
      - { text: "WAF blocked the request", correct: false, explain: "WAF returns 403." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html
  - q: "Which setting stops invalid JSON bodies and missing required query parameters from reaching the backend, returning 400?"
    type: single
    options:
      - { text: "Request validator with a JSON schema model on a REST API method", correct: true, explain: "On failure API Gateway returns 400 and does not call the integration." }
      - { text: "Throttling", correct: false, explain: "Limits rates." }
      - { text: "Caching", correct: false, explain: "Stores responses." }
      - { text: "Canary release", correct: false, explain: "Shifts traffic between deployments." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html
  - q: "Choose TWO true statements about API Gateway limits."
    type: multi
    options:
      - { text: "Integration timeout default range is 50 ms to 29 seconds", correct: true, explain: "Per the quotas table for Regional, edge and private APIs." }
      - { text: "Payload size is 10 MB", correct: true, explain: "Quota table lists 10 MB payload and it cannot be increased." }
      - { text: "Integration timeout is 15 minutes to match Lambda", correct: false, explain: "Default max is 29 seconds." }
      - { text: "Payload size is 6 MB like Lambda sync", correct: false, explain: "API Gateway allows 10 MB but Lambda sync caps at 6 MB." }
      - { text: "Cache TTL maximum is 24 hours", correct: false, explain: "Maximum is 3,600 seconds." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
  - q: "Clients get HTTP 429 during a traffic spike. What does it mean and what is the right client behavior?"
    type: single
    options:
      - { text: "Throttled by the token bucket; retry with exponential backoff", correct: true, explain: "API Gateway throttles with a token bucket and returns 429 Too Many Requests; clients should resubmit in a rate-limiting way." }
      - { text: "Backend crashed; retry immediately in a tight loop", correct: false, explain: "Tight loops worsen throttling." }
      - { text: "Authentication failed", correct: false, explain: "Would be 401/403." }
      - { text: "Payload too large", correct: false, explain: "Would be 413." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
  - q: "A team wants to reduce latency and backend load for a GET endpoint whose data changes every few minutes. What should they enable?"
    type: single
    options:
      - { text: "Stage-level caching with an appropriate TTL (default 300 seconds)", correct: true, explain: "REST API caching stores endpoint responses per stage for the TTL (max 3,600 s)." }
      - { text: "A request validator", correct: false, explain: "Does not cache." }
      - { text: "An API key", correct: false, explain: "Does not reduce load." }
      - { text: "A Lambda layer", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html
---

## 1. What it is and when to use it
Amazon API Gateway is a managed service to create, publish and secure REST, HTTP and WebSocket APIs. Use it as the front door for Lambda or HTTP backends: authentication, validation, throttling, transformation, caching and monitoring without running servers.

## 2. Key concepts, limits, quotas, pricing dimensions
- **API types:** REST API (full features), HTTP API (cheaper, minimal; JWT authorizers, CORS, automatic deployments), WebSocket API (two-way).
- **REST vs HTTP:** REST only: API keys, usage plans/per-client throttling, request validation, caching, request body transformation, WAF, canary release, custom gateway responses, test invocations. Both: Lambda authorizers, Cognito/JWT, mTLS, CORS.
- **Endpoint types:** edge-optimized (CloudFront), Regional, private (VPC endpoint).
- **Integrations:** Lambda proxy (pass-through; function returns `statusCode`, `headers`, `body`), Lambda custom (mapping templates), HTTP, AWS service (SQS, Step Functions, DynamoDB...), mock, VPC link.
- **Limits:** integration timeout 50 ms to 29 s; payload 10 MB; stage variables 100 per stage; resources per API 300; stages per API 10; cache TTL default 300 s, max 3,600 s; account throttle 10,000 RPS with 5,000 burst (soft); mapping template max 300 KB; idle connection timeout 310 s.
- **Deployment:** stages (dev/prod), stage variables, canary releases; changes require a new deployment for REST APIs.
- **Pricing:** per million API calls (HTTP API lower than REST), data transfer, optional cache hourly by size.

## 3. Architecture and integration patterns
- API Gateway -> Lambda proxy for CRUD APIs; Cognito authorizer for user pools; Lambda authorizer for custom tokens.
- API Gateway -> SQS or EventBridge or Step Functions (direct integration) to accept and queue work, returning 202.
- Private API + VPC endpoint for internal consumers; usage plans for monetization.
- Response/request transformations: mapping templates (VTL) with `$input`, `$util`; models define JSON schema used for validation and SDK generation.

## 4. Exam focus
**Signal -> answer**
- "per-client throttle/quota/API key" -> REST usage plans
- "validate request before backend" -> request validator + model
- "reshape payload without code change" -> mapping template
- "cheapest, simple Lambda proxy, JWT" -> HTTP API
- "cache responses" -> REST stage cache
- "authenticate with custom token logic" -> Lambda authorizer
- "users from user pool" -> Cognito authorizer (or JWT on HTTP API)
- "IAM-signed callers (SigV4)" -> IAM authorization
- "block SQL injection/IP ranges" -> AWS WAF on REST API
- "gradual rollout" -> canary on stage
- "different Lambda versions per environment" -> stage variable + alias
**Traps:** 29-second timeout vs Lambda 15 minutes; HTTP API lacks validation, caching, API keys and WAF; 502 = malformed proxy response, 504 = integration timeout, 429 = throttled, 403 = authorizer/WAF/resource policy deny; CORS needs headers from the integration for proxy.

## 5. Security, governance, cost, and performance
- Authorizers, resource policies, WAF, mTLS, TLS 1.2, VPC endpoint for private APIs.
- CloudWatch access/execution logs, X-Ray tracing, metrics (4XX, 5XX, Latency, CacheHitCount).
- Cost: HTTP API cheaper; cache saves backend calls; throttle to protect downstream.

## 6. Diagram
Shows request flow through authorizer, stage controls and mapping templates to Lambda or a direct AWS service integration.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html (REST vs HTTP)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html , limits.html (quotas)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html , models-mappings.html (validation, mapping)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html , api-gateway-request-throttling.html
- https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html , set-up-lambda-proxy-integrations.html
