---
id: svc-aws-waf
kind: service
domain: services
title: "AWS WAF for GenAI endpoints"
tasks: ["3.1"]
skills: []
services: ["AWS WAF"]
sources:
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-list.html
quiz:
  - q: "A public chat API (API Gateway REST) fronts Bedrock. A scraper floods it, driving token spend. Which AWS WAF feature throttles per client at the edge of the API?"
    type: single
    options:
      - { text: "A rate-based rule aggregating by IP address (or custom keys) in a web ACL associated with the API stage", correct: true, explain: "Rate-based rules count requests per aggregation instance in an evaluation window and rate limit or block when the limit is exceeded." }
      - { text: "A Bedrock guardrail denied topic", correct: false, explain: "Guardrails filter content, not request volume." }
      - { text: "Core rule set managed group", correct: false, explain: "It targets common exploits, not volumetric abuse." }
      - { text: "KMS key policy", correct: false, explain: "Irrelevant to request rate." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html
  - q: "Which resources can an AWS WAF web ACL protect directly in a GenAI chat stack? Choose TWO."
    type: multi
    options:
      - { text: "Amazon API Gateway REST API", correct: true, explain: "Listed protected resource type." }
      - { text: "Amazon CloudFront distribution", correct: true, explain: "Listed protected resource type, common edge layer for chat UIs." }
      - { text: "The Bedrock runtime endpoint (InvokeModel) directly", correct: false, explain: "Not in the list of protectable resource types; protect your own front door instead." }
      - { text: "An AWS Lambda function URL directly", correct: false, explain: "Lambda function URLs are not listed; front with API Gateway or CloudFront." }
      - { text: "An Amazon S3 bucket", correct: false, explain: "S3 is not a listed WAF resource type." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
  - q: "A rate-based rule uses two custom aggregation keys (header and query argument) with no scope-down statement. What is its base WCU cost?"
    type: single
    options:
      - { text: "62 (2 base + 30 per custom key)", correct: true, explain: "The doc states 2 WCUs base plus 30 for each custom aggregation key, plus any scope-down statement." }
      - { text: "2", correct: false, explain: "That omits the custom key cost." }
      - { text: "32", correct: false, explain: "That counts only one custom key." }
      - { text: "92", correct: false, explain: "That would imply three custom keys." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html
  - q: "A login endpoint for the GenAI portal suffers credential stuffing. Which AWS managed rule group is purpose-built for that?"
    type: single
    options:
      - { text: "Account takeover prevention (ATP) rule group", correct: true, explain: "AWS WAF Fraud Control ATP is the managed group for account takeover; ACFP covers account creation fraud." }
      - { text: "SQL database rule group", correct: false, explain: "Targets SQL injection patterns." }
      - { text: "WordPress application rule group", correct: false, explain: "Targets WordPress exploits." }
      - { text: "Amazon IP reputation list", correct: false, explain: "Blocks known bad IPs but is not designed for credential stuffing detection." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-list.html
  - q: "A team expects AWS WAF to block semantic prompt-injection attempts inside JSON chat bodies. What is the correct architectural view?"
    type: single
    options:
      - { text: "WAF is a layer 7 request filter; combine it with Bedrock Guardrails for content and prompt-attack filtering", correct: true, explain: "WAF filters HTTP(S) requests by criteria such as IPs, rates and patterns; model-aware content safety is handled by Guardrails in a defense-in-depth design." }
      - { text: "WAF replaces Guardrails entirely", correct: false, explain: "WAF has no model-aware safety classifiers `[unverified beyond rule-group list]`." }
      - { text: "Guardrails replace WAF for DDoS", correct: false, explain: "Volumetric and bot abuse are WAF concerns." }
      - { text: "Macie handles it", correct: false, explain: "Macie scans S3 data at rest." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
---

## 1. What it is and when to use it
AWS WAF is a layer 7 web application firewall for HTTP(S) requests. For GenAI it protects the public front door (CloudFront, API Gateway, ALB, AppSync, Cognito user pools, and Amazon Bedrock AgentCore Gateway) against abuse, bots, known-bad inputs and runaway request rates that would translate directly into token cost. It does not understand model semantics, so pair it with Bedrock Guardrails.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Protected resources (docs list)**: CloudFront, API Gateway REST API, ALB, AppSync GraphQL API, Cognito user pool, App Runner service, Bedrock AgentCore Gateway, Verified Access instance, Amplify. Not Bedrock runtime itself.
- **Model**: web ACL (console now says protection pack) -> rules -> rule groups; actions allow, block (default 403 or custom response), count, plus CAPTCHA/challenge `[unverified in fetched pages]`.
- **Rate-based rules**: count requests per aggregation instance in an evaluation window; take scope-down statements; not nestable; base **2 WCU**, **+30 WCU per custom aggregation key**; each instance of the rule gets its own tracking; Bot Control targeted level also rate limits at extra fees.
- **AWS Managed Rules groups**: Baseline (Core rule set, Admin protection, Known bad inputs); use-case (SQL database, Linux, POSIX, Windows, PHP, WordPress); IP reputation (Amazon IP reputation list, Anonymous IP list); Fraud Control ACFP (account creation) and ATP (account takeover); Bot Control (protection levels); Anti-DDoS. All support labels.
- **Other**: IP sets and regex pattern sets, web request labeling, custom responses, logging and data protection, testing and tuning guidance (use count mode first), WCU capacity per web ACL, oversize request component handling.
- **Pricing**: per web ACL, per rule and per request plus fees for Bot Control/ATP/ACFP groups `[unverified exact amounts]`.

## 3. Architecture and integration patterns
- **Edge**: CloudFront (+WAF) -> API Gateway (+WAF, Cognito authorizer, usage plans) -> Lambda -> Bedrock. Rate-based rules per IP and per API key or header (custom keys).
- **Auth surface**: WAF on the Cognito user pool frontend and ATP on login routes.
- **Agent tools**: WAF on AgentCore Gateway.
- **Layered safety**: WAF (volume, bots, known exploits) -> API Gateway validation (JSON schema) -> Lambda pre-filter (Comprehend/regex) -> Bedrock Guardrails -> post-validation.
- **Observability**: WAF logs and labels to analyse blocked abuse; CloudWatch metrics.

## 4. Exam focus
**Signal keywords -> answer**
- "DDoS / scraping / token cost spike / per-IP throttle" -> rate-based rule
- "SQLi / XSS / known bad inputs" -> Core rule set, Known bad inputs, SQL database groups
- "credential stuffing" -> ATP; "fake sign-ups" -> ACFP; "bots" -> Bot Control
- "anonymous proxies / VPN" -> Anonymous IP list

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| WAF vs Guardrails | HTTP-level abuse, bots, rate | Content filters, denied topics, prompt attacks |
| WAF rate rule vs API Gateway usage plan | Per-IP/attribute throttle, edge blocking | Per-API-key quota and throttle |
| WAF vs Shield | Layer 7 rules | Network/transport DDoS `[Shield not fetched]` |
| Managed vs custom rules | Common patterns, fast adoption | App-specific logic |

**Traps**: WAF cannot attach to Bedrock runtime or Lambda function URLs directly; rate rules default to per-IP aggregation only if configured so (use custom keys for per-tenant); roll out new rules in count mode; WAF does not authenticate.

## 5. Security, governance, cost, and performance
- Test and tune before enforcing; label-based custom logic to reduce false positives on long prompts.
- Mind WCU budgets (custom keys cost 30 each).
- Rate limiting protects spend: blocked requests never invoke Bedrock.
- Large prompt bodies may hit oversize component handling; configure inspection behavior `[unverified limits]`.

## 6. Diagram
No diagram: placement is a linear front-door chain covered in section 3.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html (protected resource types, feature topics)
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html (rate-based rules, WCUs)
- https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-list.html (managed rule groups)
