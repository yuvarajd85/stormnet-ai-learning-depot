---
id: svc-amazon-route-53
kind: service
domain: services
title: "Amazon Route 53 for developers"
tasks: ["4.3", "2.1"]
skills: []
services: ["Amazon Route 53"]
sources:
  - https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
  - https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover.html
  - https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/health-checks-types.html
  - https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html
diagram:
  nodes:
    - { id: client, label: "Client resolver", x: 0, y: 0, what: "DNS query for app.example.com", why: "Starts name resolution", tip: "Clients cache by TTL" }
    - { id: zone, label: "Hosted zone + routing policy", x: 220, y: 0, what: "Records with weighted, latency, failover, geo policies", why: "Decides which answer to return", tip: "Policy is chosen per record set" }
    - { id: hc, label: "Health check", x: 440, y: -100, what: "Monitors endpoint, other checks, or a CloudWatch alarm", why: "Removes unhealthy answers", tip: "Private resources need a CloudWatch alarm check" }
    - { id: a, label: "Primary (ALB, Region A)", x: 660, y: -100, what: "Alias record target", why: "Normal traffic", tip: "Alias queries to AWS resources are free" }
    - { id: b, label: "Secondary (Region B)", x: 660, y: 100, what: "Failover or weighted target", why: "Takes traffic when primary fails", tip: "Active-passive = failover" }
  edges:
    - { from: client, to: zone, label: "query" }
    - { from: zone, to: hc, label: "consults" }
    - { from: hc, to: a, label: "healthy" }
    - { from: zone, to: b, label: "if primary unhealthy" }
quiz:
  - q: "A company wants example.com (the zone apex) to point at an Application Load Balancer. Which record should be created?"
    type: single
    options:
      - { text: "An alias A record to the load balancer", correct: true, explain: "Alias records can be created at the zone apex and route to ELB; a CNAME cannot exist at the apex." }
      - { text: "A CNAME record to the ALB DNS name", correct: false, explain: "CNAME is not allowed at the zone apex." }
      - { text: "An A record with the ALB IP address", correct: false, explain: "ELB IPs change; alias tracks them automatically." }
      - { text: "An NS record", correct: false, explain: "NS delegates a zone; it does not route to a load balancer." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html
  - q: "Users should be served from the AWS Region that gives them the lowest network latency. Which routing policy?"
    type: single
    options:
      - { text: "Latency routing", correct: true, explain: "Use latency routing when resources are in multiple Regions and you want the best latency." }
      - { text: "Geolocation routing", correct: false, explain: "Routes by the user's location, not measured latency." }
      - { text: "Weighted routing", correct: false, explain: "Splits traffic by proportions you set." }
      - { text: "Simple routing", correct: false, explain: "Single resource." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
  - q: "A team is rolling out a new version and wants 10 percent of traffic to reach it. Which policy?"
    type: single
    options:
      - { text: "Weighted routing", correct: true, explain: "Routes to multiple resources in proportions you specify." }
      - { text: "Failover routing", correct: false, explain: "Active-passive only." }
      - { text: "Multivalue answer routing", correct: false, explain: "Returns up to eight healthy records at random, not a controlled proportion." }
      - { text: "IP-based routing", correct: false, explain: "Routes by client IP ranges." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
  - q: "The application endpoint is inside a private VPC with no public IP, but you still want DNS failover when it degrades. What should the health check monitor?"
    type: single
    options:
      - { text: "A CloudWatch alarm (the health check watches the same metric stream)", correct: true, explain: "Health checks can monitor a CloudWatch alarm, which works for private resources; Route 53 does not wait for the alarm to enter ALARM state." }
      - { text: "The private IP address directly", correct: false, explain: "Route 53 health checkers are on the internet and cannot reach private IPs." }
      - { text: "A calculated health check with no children", correct: false, explain: "A calculated check aggregates other health checks." }
      - { text: "Nothing, failover works without health checks", correct: false, explain: "Failover needs health information." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/health-checks-types.html
  - q: "Which statements about Route 53 alias records are true? Choose TWO."
    type: multi
    options:
      - { text: "Route 53 does not charge for alias queries to AWS resources", correct: true, explain: "Documented pricing difference versus CNAME." }
      - { text: "You cannot set the TTL on an alias that points to an AWS resource", correct: true, explain: "Route 53 uses the resource default TTL." }
      - { text: "An alias can be created at the zone apex for any DNS name, including external domains", correct: false, explain: "Alias targets are limited to selected AWS resources or another record in the same zone." }
      - { text: "Alias records respond to queries of any type", correct: false, explain: "Name and type must match the query." }
      - { text: "Alias records are billed like CNAMEs", correct: false, explain: "CNAME queries are charged; alias to AWS resources are not." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html
  - q: "Which policy returns up to eight healthy records chosen at random, giving simple client-side load distribution?"
    type: single
    options:
      - { text: "Multivalue answer routing", correct: true, explain: "Documented as up to eight healthy records selected at random." }
      - { text: "Geoproximity routing", correct: false, explain: "Routes by resource location with optional bias." }
      - { text: "Failover routing", correct: false, explain: "Primary/secondary." }
      - { text: "Latency routing", correct: false, explain: "Chooses the lowest-latency Region." }
    source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
---

## 1. What it is and when to use it
Route 53 is AWS's authoritative DNS, domain registration, and health-checking service. Developers use it to map names to AWS resources, shift traffic between versions or Regions, and fail over automatically.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Hosted zones** (public/private) hold records; private zones attach to VPCs.
- **Routing policies**: simple, failover (active-passive), geolocation (user location), geoproximity (resource location with bias), latency (best Region), IP-based (client CIDR), multivalue answer (up to 8 healthy records), weighted (proportions).
- **Alias records**: Route 53-specific; allowed at the zone apex; targets include CloudFront, ELB (ALB/NLB/CLB), API Gateway, S3 website, Elastic Beanstalk, Global Accelerator, VPC interface endpoints, or another record in the same zone; no charge for queries to AWS targets; TTL not settable for AWS targets. CNAME cannot be at the apex, is charged, and applies to any type.
- **Health check types**: endpoint (IP or domain, optional URL path), calculated (other health checks), CloudWatch alarm (standard resolution, no M-of-N, no metric math, same account), ARC routing control. Check interval 30 s standard / 10 s fast [unverified].
- Alias with **Evaluate Target Health** uses the AWS resource health (for ELB) for failover.
- Pricing: hosted zones, standard queries (alias to AWS free), health checks, traffic flow policies.
- TTL: lower TTL before a planned cutover; clients and resolvers cache.

## 3. Architecture and integration patterns
- Active-passive multi-Region: failover alias records to ALBs with health checks.
- Blue/green or canary: weighted records (e.g. 90/10).
- Global app: latency alias records to Regional ALBs; CloudFront alias for static assets.
- Private service discovery inside VPC: private hosted zone.

## 4. Exam focus
| Signal | Policy |
|---|---|
| "lowest latency Region" | Latency |
| "users in Germany get EU site, legal/language" | Geolocation |
| "shift traffic gradually, 90/10, canary" | Weighted |
| "active-passive, DR" | Failover (+ health check) |
| "return several healthy IPs" | Multivalue answer |
| "move traffic toward a Region with a bias" | Geoproximity |
| "route by client network (ISP) range" | IP-based |
| "apex domain to ALB/CloudFront" | Alias A/AAAA |

Traps: CNAME at apex is invalid; failover without a health check never fails over; private endpoints need a CloudWatch-alarm health check; geolocation is not latency; multivalue is not a substitute for a load balancer; DNS failover is bounded by TTL caching.

## 5. Security, governance, cost, and performance
- DNSSEC signing and query logging available; restrict IAM `route53:ChangeResourceRecordSets`.
- Use alias to avoid query charges; lower TTL for fast failover at the cost of more queries.
- Health check alarms notify via CloudWatch/SNS.

## 6. Diagram
DNS resolution through a hosted zone, health check evaluation, and primary versus secondary targets.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html (routing policies)
- https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover.html (health checks and failover)
- https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/health-checks-types.html (health check types)
- https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html (alias vs CNAME)
