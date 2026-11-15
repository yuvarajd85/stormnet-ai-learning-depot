---
id: svc-amazon-api-gateway
kind: service
domain: services
title: "Amazon API Gateway for GenAI APIs"
tasks: ["1.2", "2.1", "2.3", "2.4", "2.5", "3.1"]
skills: []
services: ["Amazon API Gateway"]
sources:
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-aws-waf.html
  - https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "Web or mobile chat UI", why: "Consumes generated text", tip: "SSE or chunked via STREAM mode" }
    - { id: waf, label: "AWS WAF (Regional ACL)", x: 220, y: 0, what: "Rate limits and managed rules", why: "First line of defense, evaluated before authorizers", tip: "REST APIs only, not HTTP APIs" }
    - { id: apigw, label: "API Gateway REST API", x: 440, y: 0, what: "Auth, request validation, throttling, STREAM transfer mode", why: "Front door for the FM backend", tip: "Request validation returns 400 before the backend" }
    - { id: lambda, label: "Lambda proxy", x: 660, y: 0, what: "Backend that calls Bedrock", why: "Streams chunks back", tip: "Streaming allows up to 15 min, beyond the 29 s default" }
    - { id: bedrock, label: "Bedrock", x: 880, y: 0, what: "Foundation model inference", why: "Generates responses", tip: "Token-based quotas apply downstream of API throttling" }
  edges:
    - { from: client, to: waf }
    - { from: waf, to: apigw }
    - { from: apigw, to: lambda, label: "AWS_PROXY (STREAM)" }
    - { from: lambda, to: bedrock, label: "ConverseStream" }
quiz:
  - q: "A REST API fronts a Lambda that streams model tokens. Users report responses are cut off at about 30 seconds. Which approach is documented to deliver long generations through API Gateway?"
    type: single
    options:
      - { text: "Set the proxy integration response transfer mode to STREAM", correct: true, explain: "STREAM mode for HTTP_PROXY/AWS_PROXY integrations lets a response stream for up to 15 minutes and lowers TTFB, avoiding the 29 s buffered limit." }
      - { text: "Convert to an HTTP API, which streams responses", correct: false, explain: "The REST vs HTTP comparison lists response streaming as supported for REST APIs and not for HTTP APIs." }
      - { text: "Enable API caching with a 3,600 s TTL", correct: false, explain: "Caching stores completed responses; it is also unsupported together with STREAM mode." }
      - { text: "Edge-optimized endpoint with a 5 minute idle timeout", correct: false, explain: "Edge-optimized streaming has a 30 second idle timeout; Regional and private endpoints have 5 minutes." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html
  - q: "Which features are NOT available with response transfer mode STREAM? Choose TWO."
    type: multi
    options:
      - { text: "Endpoint caching", correct: true, explain: "Documented as unsupported because it needs the full integration response buffered." }
      - { text: "Response transformation with VTL", correct: true, explain: "Also unsupported; content encoding must be done in the integration." }
      - { text: "Lambda proxy integrations", correct: false, explain: "AWS_PROXY (Lambda proxy) and HTTP_PROXY are exactly the supported integration types." }
      - { text: "Regional endpoints", correct: false, explain: "Streaming works for all REST API endpoint types." }
      - { text: "Private integrations using HTTP_PROXY", correct: false, explain: "They are listed as supported." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html
  - q: "You must stop malformed or oversized prompt JSON from reaching the backend and reduce wasted Bedrock tokens. What API Gateway feature does this, and what does the client see?"
    type: single
    options:
      - { text: "Request validation with a JSON schema model on the method; fails fast with a 400 response", correct: true, explain: "REST API request validators check required params and body against a model and return 400 without invoking the backend." }
      - { text: "Usage plan quota; returns 403", correct: false, explain: "Usage plans enforce rate/quota per API key and respond with 429 when throttled." }
      - { text: "Resource policy; returns 429", correct: false, explain: "Resource policies control who can call, not payload shape." }
      - { text: "HTTP API automatic validation", correct: false, explain: "Request validation is a REST API feature; HTTP APIs list it as not supported." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html
  - q: "A SaaS vendor wants per-customer rate limits and quotas on its LLM gateway, plus AWS WAF and a private endpoint. Which API type?"
    type: single
    options:
      - { text: "REST API with API keys and usage plans", correct: true, explain: "REST APIs support API keys, per-client throttling, usage plans, WAF, request validation, and private endpoints; HTTP APIs support none of these." }
      - { text: "HTTP API with JWT authorizer", correct: false, explain: "HTTP APIs lack API keys/usage plans, WAF and private endpoint type." }
      - { text: "WebSocket API", correct: false, explain: "WebSocket APIs provide two-way connections, not API-key usage plans." }
      - { text: "Lambda function URL", correct: false, explain: "Function URLs have no usage plans or WAF association." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html
  - q: "A chat app needs the backend to push model output to a browser over a persistent bidirectional connection. Which statements about API Gateway WebSocket APIs are correct? Choose TWO."
    type: multi
    options:
      - { text: "The backend sends messages to connected clients by POSTing to the @connections API", correct: true, explain: "Documented way to push data besides route responses." }
      - { text: "Connections close after 10 minutes idle or a 2 hour maximum lifetime (status 1001)", correct: true, explain: "Documented in the WebSocket status codes." }
      - { text: "Binary media types are supported", correct: false, explain: "Status 1003 is returned for binary media types; they are not supported." }
      - { text: "Routing uses the HTTP path only", correct: false, explain: "Routes are selected with a route selection expression such as ${request.body.action}, plus $connect, $disconnect, $default." }
      - { text: "WebSocket APIs use usage plans and API keys by default", correct: false, explain: "Not stated; do not assume REST-only features carry over." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html
  - q: "A REST API in front of Bedrock returns 429 under bursts even though Bedrock has headroom. What explains this, and what is the correct client behaviour?"
    type: single
    options:
      - { text: "Account/stage/method token-bucket throttling (default 10,000 RPS with 5,000 burst); clients should retry with backoff", correct: true, explain: "Throttling is token bucket, best-effort, returns 429 Too Many Requests; the account limit is raisable via Service Quotas." }
      - { text: "Bedrock's token quota; API Gateway never returns 429", correct: false, explain: "API Gateway itself returns 429 when throttled." }
      - { text: "A cache miss; clear the stage cache", correct: false, explain: "Cache misses do not cause 429." }
      - { text: "The 10 MB payload limit", correct: false, explain: "Oversized payloads fail differently and are not a throttle." }
    source: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
---

## 1. What it is and when to use it
API Gateway is the managed front door for GenAI backends: authentication, request validation, throttling, WAF, caching, streaming, and custom client APIs over Lambda, private HTTP services or AWS services. For GenAI the exam cares about three things: streaming long model output past the buffered 29 s limit, protecting token-metered backends with throttling and validation, and choosing REST vs HTTP vs WebSocket.

## 2. Key concepts, limits, quotas, pricing dimensions
| Feature | REST | HTTP | WebSocket |
|---|---|---|---|
| Response streaming | Yes | No | n/a (persistent two-way) |
| API keys / usage plans / per-client throttling | Yes | No | n/a |
| Request validation | Yes | No | n/a |
| AWS WAF | Yes | No | not covered in the pages fetched |
| JWT authorizer | No (use Lambda authorizer) | Yes | n/a |
| Private endpoint type | Yes | No | n/a |
| Caching, canary, X-Ray, execution logs | Yes | No | n/a |
| Cost posture | Higher | Lower (minimal features) | per message and connection `[unverified]` |

- **Integration timeout** (REST): 50 ms to 29 s for all integration types. Regional and private APIs can request an increase above 29 s (may require lowering the Region-level throttle quota); edge-optimized cannot.
- **Payload**: 10 MB. **Idle connection timeout**: 310 s.
- **Streaming mode STREAM**: REST only; `HTTP_PROXY` or `AWS_PROXY`; stream up to 15 minutes; idle 5 min (Regional/private) or 30 s (edge-optimized); first 10 MB unrestricted, then 2 MB/s; no caching, content encoding or VTL response transforms; no request streaming.
- **Throttling**: account default 10,000 RPS with 5,000 burst (token bucket), raisable; order of application: per-client/per-method usage plan, per-method stage, account, Regional. 429 on exceed; best-effort.
- **Caching**: default TTL 300 s, max 3,600 s, cached response <= 1,048,576 bytes; GET only by default; charged hourly by cache size.
- **WebSocket**: routes `$connect`, `$disconnect`, `$default`, custom via route selection expression; push via `@connections`; idle 10 min, 2 h max.

## 3. Architecture and integration patterns
- **Synchronous short**: REST + Lambda proxy; validate -> Lambda -> `Converse`.
- **Streaming chat**: REST `STREAM` + Lambda streaming handler, or Lambda Function URL for simpler cases; WebSocket when the client needs bidirectional push.
- **Async long**: POST returns 202 with job id; API Gateway -> SQS/Step Functions (AWS integration) -> poll or WebSocket callback.
- **Routing**: mapping templates and stage variables select a backend per request on REST APIs; or route in Step Functions for content-based routing.
- **Feedback collection** endpoint (human augmentation) writes ratings via API Gateway to DynamoDB/SQS.
- **Auth**: Cognito user pool authorizer (ID token for identity claims, access token for custom scopes), IAM, or Lambda authorizer.

## 4. Exam focus
**Signal keywords -> answer**
- "exceed 29 second timeout" / "TTFB for chatbot" / "SSE" -> REST API response streaming (STREAM) or Regional integration timeout increase
- "per-customer quota, API key" -> REST usage plans
- "validate payload before invoking FM" -> REST request validation (400)
- "block bots/IPs, SQLi, rate limit by IP" -> AWS WAF on REST stage

| X vs Y | Choose X | Choose Y |
|---|---|---|
| REST vs HTTP | WAF, keys, validation, streaming, private | Cheapest basic proxy, JWT |
| STREAM vs raising integration timeout | Incremental output, up to 15 min | Need caching/VTL transforms; accept throttle trade-off |
| WebSocket vs REST STREAM | Bidirectional, server push | One-directional token stream |
| Throttling vs usage plan quota | Protect backend from bursts | Per-client business limits |

**Traps**: HTTP API does not stream; WAF is evaluated before resource policies, IAM and authorizers; API Gateway throttles requests, not Bedrock tokens; STREAM disables caching; edge-optimized streams have only a 30 s idle timeout.

## 5. Security, governance, cost, and performance
- Use WAF rate-based rules plus API keys/usage plans to protect token spend; use Cognito/IAM/Lambda authorizers.
- Response filtering (defense in depth) can be implemented with gateway responses and mapping templates, but not with STREAM (no VTL response transforms).
- Request validation cuts wasted FM calls. Encrypt cache data if responses are sensitive.
- Logging: execution logs, X-Ray, Firehose access logs are REST-only features.

## 6. Diagram
REST front door with WAF, validation and STREAM mode to a Lambda that streams from Bedrock.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html (REST vs HTTP matrix)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html (streaming)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html (timeouts, payload, caching limits)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html (account throttle)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html (throttling model)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-method-request-validation.html (request validation)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html (WebSocket)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html (caching)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-aws-waf.html (WAF association)
- https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html (Cognito authorizer)
