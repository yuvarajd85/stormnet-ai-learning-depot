---
id: svc-aws-waf
kind: service
domain: services
title: "AWS WAF for developers"
tasks: ["2.1", "2.2"]
skills: []
services: ["AWS WAF"]
sources:
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-rules.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups.html
  - https://docs.aws.amazon.com/waf/latest/developerguide/limits.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "Browser or bot sending HTTP(S) requests", why: "Source of both good and malicious traffic", tip: "WAF works at Layer 7" }
    - { id: acl, label: "Web ACL", x: 220, y: 0, what: "Ordered rules by priority + default action", why: "Allow, Block, Count, CAPTCHA, Challenge", tip: "Count mode to test rules first" }
    - { id: rules, label: "Rules / rule groups", x: 440, y: -90, what: "Managed groups (SQLi, XSS, IP reputation), rate-based, custom", why: "Match requests on IP, headers, body, geo, regex", tip: "Rate-based limits requests per IP in a window" }
    - { id: res, label: "Protected resource", x: 440, y: 90, what: "CloudFront, ALB, API Gateway REST, AppSync, Cognito user pool", why: "Where the web ACL attaches", tip: "Not NLB; CloudFront ACLs are global (us-east-1 scope)" }
    - { id: log, label: "Logs", x: 660, y: 0, what: "Firehose, S3, CloudWatch Logs", why: "Tuning and forensics", tip: "Redact sensitive fields in logs" }
  edges:
    - { from: client, to: acl, label: "request" }
    - { from: acl, to: rules, label: "evaluate" }
    - { from: acl, to: res, label: "allowed" }
    - { from: acl, to: log, label: "log" }
quiz:
  - q: "An API behind API Gateway REST is hit by a single IP making thousands of requests per minute. What WAF feature mitigates this?"
    type: single
    options:
      - { text: "A rate-based rule that blocks IPs exceeding a request threshold in the evaluation window", correct: true, explain: "Rate-based rules aggregate requests per IP (or other keys) and block when exceeded." }
      - { text: "A KMS key policy", correct: false, explain: "Unrelated." }
      - { text: "A security group deny rule", correct: false, explain: "Security groups only allow, and don't operate on HTTP request rates." }
      - { text: "S3 bucket policy", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html
  - q: "A team wants quick protection against SQL injection and cross-site scripting on an ALB without writing custom rules. What is the best choice?"
    type: single
    options:
      - { text: "Add AWS Managed Rules rule groups (for example SQL database and Core rule set) to the web ACL", correct: true, explain: "Managed rule groups provide maintained protections." }
      - { text: "Write Lambda code to inspect each request", correct: false, explain: "More work." }
      - { text: "Enable VPC flow logs", correct: false, explain: "Not a protection." }
      - { text: "Use Cognito", correct: false, explain: "Authentication, not injection filtering." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups.html
  - q: "Before enforcing a new WAF rule in production, how can the team safely observe its impact?"
    type: single
    options:
      - { text: "Set the rule action to Count and review logs/metrics", correct: true, explain: "Count does not block, it records matches." }
      - { text: "Set it to Allow", correct: false, explain: "Allow terminates evaluation without insight." }
      - { text: "Delete the web ACL", correct: false, explain: "Removes protection." }
      - { text: "Use Block then revert", correct: false, explain: "Impacts users." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-rules.html
  - q: "Which resources can an AWS WAF web ACL be associated with? Choose TWO."
    type: multi
    options:
      - { text: "Amazon CloudFront distribution", correct: true, explain: "Supported." }
      - { text: "Application Load Balancer", correct: true, explain: "Supported." }
      - { text: "Network Load Balancer", correct: false, explain: "NLB is Layer 4; not supported." }
      - { text: "Amazon EC2 instance directly", correct: false, explain: "Attach to the fronting ALB/CloudFront instead." }
      - { text: "Amazon S3 bucket directly", correct: false, explain: "Front with CloudFront." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
  - q: "A web ACL must protect a CloudFront distribution. Which scope and Region apply?"
    type: single
    options:
      - { text: "Scope CLOUDFRONT, created in us-east-1", correct: true, explain: "CloudFront web ACLs are global, managed in us-east-1." }
      - { text: "Scope REGIONAL in the origin's Region", correct: false, explain: "Regional is for ALB/API Gateway etc." }
      - { text: "Any Region with CLOUDFRONT scope", correct: false, explain: "Must be us-east-1." }
      - { text: "No scope needed", correct: false, explain: "Scope is required." }
    source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html
---

## 1. What it is and when to use it
AWS WAF is a Layer 7 web application firewall. It inspects HTTP(S) requests reaching CloudFront, ALB, API Gateway (REST), AppSync, Cognito user pools and similar, and allows, blocks, counts or challenges them. Use it for OWASP-style protection, bot control and rate limiting; it does not authenticate users.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Web ACL**: ordered rules (priority) + default action (Allow/Block). Scope `REGIONAL` or `CLOUDFRONT` (us-east-1).
- **Rule actions**: Allow, Block, Count, CAPTCHA, Challenge; custom responses/headers.
- **Rule types**: regular (match statements on IP set, geo, header, URI, query string, body, regex pattern set, size, SQLi, XSS), **rate-based** (requests per IP/aggregate key in a window), rule groups (own or AWS Managed / Marketplace), Bot Control, Fraud Control, labels.
- **Capacity**: Web ACL Capacity Units (WCU) limit per web ACL and rule group `[unverified: default 1,500 WCU]`; body inspection size limits apply `[unverified]`.
- **Logging**: Firehose, S3, CloudWatch Logs; redact fields; sampled requests in console.
- **Pricing**: per web ACL per month, per rule, per million requests inspected, extras for Bot Control/Fraud Control `[unverified: rates]`.
- **Not supported**: NLB; direct S3/EC2. API Gateway HTTP APIs are not WAF-supported `[unverified]`; use REST APIs.

## 3. Architecture and integration patterns
- CloudFront + WAF at the edge in front of ALB/API Gateway.
- API Gateway REST stage + WAF + usage plans (rate limiting + throttling layers).
- Cognito user pool + WAF to defend sign-in endpoints.
- Firewall Manager (org-wide) `[unverified: out of core scope]`.
- Logs to S3/Athena for analysis.

## 4. Exam focus
**Signal keywords -> answer**
- "SQL injection, XSS" -> WAF managed rules
- "block IP address range / geo" -> WAF IP set / geo match
- "DDoS layer 7 request flood from single IPs" -> rate-based rule (Shield for L3/L4)
- "bot traffic" -> Bot Control, CAPTCHA/Challenge
- "test rule without blocking" -> Count

| X vs Y | X | Y |
|---|---|---|
| WAF vs Shield | L7 HTTP rules | DDoS protection L3/L4/L7 managed |
| WAF vs Security group/NACL | HTTP content | IP/port |
| WAF vs API Gateway throttling | Per-IP rules, content | Per-API/key throttling |
| WAF vs Cognito | Filter requests | Authenticate users |

**Traps**: WAF is not authentication; CloudFront ACL must be us-east-1; no NLB support; default action Allow with only Block rules; managed rules can yield false positives -> Count first.

## 5. Security, governance, cost, and performance
- Layer with Shield, CloudFront, API Gateway throttling; keep logs; tune; alarm on blocked-request spikes.
- Cost grows with rules and requests; remove unused rules; minimal added latency.

## 6. Diagram
Request flows through a web ACL with managed/rate-based rules before reaching the protected resource, with logging.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html (overview and resources)
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-rules.html (rules and actions)
- https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html (rate-based rules)
- https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups.html (managed rule groups)
- https://docs.aws.amazon.com/waf/latest/developerguide/limits.html (quotas)
