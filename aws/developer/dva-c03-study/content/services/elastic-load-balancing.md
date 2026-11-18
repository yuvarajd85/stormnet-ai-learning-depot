---
id: svc-elastic-load-balancing
kind: service
domain: services
title: "Elastic Load Balancing for developers"
tasks: ["4.3", "2.1"]
skills: []
services: ["Elastic Load Balancing (ELB)"]
sources:
  - https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html
  - https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html
  - https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html
  - https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html
diagram:
  nodes:
    - { id: client, label: "Clients", x: 0, y: 0, what: "Browsers, mobile, services", why: "Single DNS name entry point", tip: "Map with Route 53 alias" }
    - { id: alb, label: "ALB listener + rules", x: 220, y: 0, what: "Layer 7: path, host, header, query, source IP conditions", why: "Content-based routing to target groups", tip: "Rules evaluated by priority; default rule required" }
    - { id: tg1, label: "Target group: instances/IP", x: 440, y: -100, what: "Targets with health checks per group", why: "Auto Scaling registers/deregisters instances", tip: "Deregistration delay default 300 s" }
    - { id: tg2, label: "Target group: Lambda", x: 440, y: 100, what: "Function as target", why: "Serverless HTTP backend", tip: "Needs cross-zone enabled at TG level" }
    - { id: asg, label: "Auto Scaling group", x: 660, y: -100, what: "Scales on ALBRequestCountPerTarget", why: "Matches capacity to load", tip: "Do not use raw RequestCount" }
  edges:
    - { from: client, to: alb, label: "HTTPS" }
    - { from: alb, to: tg1, label: "/app/*" }
    - { from: alb, to: tg2, label: "/api/*" }
    - { from: tg1, to: asg, label: "targets" }
quiz:
  - q: "An application needs to route /images/* to one fleet and /api/* to another behind a single hostname and load balancer. Which choice fits?"
    type: single
    options:
      - { text: "Application Load Balancer with path-based listener rules to separate target groups", correct: true, explain: "ALBs support path, host, header, and query conditions and route to different target groups." }
      - { text: "Network Load Balancer with two listeners on the same port", correct: false, explain: "NLB is layer 4 and cannot inspect URL paths." }
      - { text: "Two ALBs and DNS weighted records", correct: false, explain: "Unnecessary and cannot split by path." }
      - { text: "Gateway Load Balancer", correct: false, explain: "Used for virtual appliances." }
    source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html
  - q: "A partner requires fixed IP addresses to allow-list for a TCP service that must handle millions of requests per second. Which load balancer?"
    type: single
    options:
      - { text: "Network Load Balancer with Elastic IP addresses", correct: true, explain: "NLB operates at layer 4, handles millions of requests per second, and supports static IPs and one Elastic IP per subnet." }
      - { text: "Application Load Balancer", correct: false, explain: "ALB IPs change; no static IP support." }
      - { text: "Classic Load Balancer", correct: false, explain: "Legacy; lacks NLB benefits." }
      - { text: "Lambda function URL", correct: false, explain: "Not a load balancer." }
    source: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html
  - q: "A stateful web app keeps sessions in instance memory. Users are logged out when the ALB sends them to another instance, and there is no app-level session cookie. What is the simplest fix?"
    type: single
    options:
      - { text: "Enable duration-based sticky sessions (AWSALB cookie) on the target group", correct: true, explain: "Duration-based stickiness uses a load-balancer generated AWSALB cookie when the application has no cookie of its own." }
      - { text: "Enable application-based stickiness without naming a cookie", correct: false, explain: "Application-based stickiness needs the app to set a named cookie." }
      - { text: "Turn on cross-zone off", correct: false, explain: "Stickiness is not supported when cross-zone load balancing is disabled." }
      - { text: "Use an NLB", correct: false, explain: "NLB has no HTTP cookie stickiness." }
    source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html
  - q: "During a scale-in event users see errors on in-flight long requests. Which target group attribute governs how long ELB waits before fully deregistering a target?"
    type: single
    options:
      - { text: "Deregistration delay (default 300 seconds)", correct: true, explain: "Targets enter draining and in-flight requests may complete until the delay elapses." }
      - { text: "Slow start duration", correct: false, explain: "Gives new targets a warm-up ramp, not drain time." }
      - { text: "Health check interval", correct: false, explain: "Controls probing frequency." }
      - { text: "Stickiness duration", correct: false, explain: "Controls session binding." }
    source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html
  - q: "Which statements about ALB target groups are true? Choose TWO."
    type: multi
    options:
      - { text: "Lambda functions can be registered as targets", correct: true, explain: "Listed ALB benefit." }
      - { text: "Health checks are configured per target group", correct: true, explain: "Health checks are defined at the target group level." }
      - { text: "Slow start works with the least outstanding requests algorithm", correct: false, explain: "Slow start cannot be used with least outstanding requests or weighted random." }
      - { text: "Cross-zone load balancing can be turned off at the load balancer level", correct: false, explain: "For ALB it is always on at the load balancer level; it can be overridden per target group." }
      - { text: "A target can be registered with only one target group", correct: false, explain: "A target can be registered with multiple target groups." }
    source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html
  - q: "An Auto Scaling group behind an ALB should scale so each instance handles a steady number of requests. Which policy?"
    type: single
    options:
      - { text: "Target tracking with ALBRequestCountPerTarget and a ResourceLabel identifying the target group", correct: true, explain: "Predefined metric; ResourceLabel is required to identify the target group." }
      - { text: "Target tracking on RequestCount", correct: false, explain: "Does not change with group size, so unsuitable." }
      - { text: "Scheduled scaling only", correct: false, explain: "Not load-responsive." }
      - { text: "Simple scaling on Latency", correct: false, explain: "Latency does not scale proportionally." }
    source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html
---

## 1. What it is and when to use it
Elastic Load Balancing distributes traffic across healthy targets in multiple Availability Zones and scales itself. Types: **Application (ALB)** layer 7, **Network (NLB)** layer 4, **Gateway (GWLB)** for inline virtual appliances (firewalls, inspection), and legacy Classic. Developers use ALB for HTTP/gRPC/WebSocket apps, NLB for TCP/UDP/TLS extreme throughput or static IPs.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Listener** (protocol/port) -> **rules** (priority, conditions, actions) -> **target group** (targets + health checks). Default rule required.
- ALB conditions: path, host, HTTP header/method, query string, source IP. Actions: forward, redirect, fixed response, authenticate (OIDC/Cognito).
- **Target types**: instance, IP (including outside the VPC), Lambda (ALB), another ALB (NLB target).
- **Routing algorithms (ALB)**: round robin (default), least outstanding requests, weighted random; slow start needs round robin; stickiness not with weighted random.
- **Sticky sessions**: duration-based (`AWSALB` cookie, 1 s to 7 days) or application-based (named app cookie; names `AWSALB`, `AWSALBAPP`, `AWSALBTG` reserved). Needs client cookies, not supported if cross-zone is off; WebSockets are inherently sticky.
- **Deregistration delay** default 300 s; draining state. **Slow start** ramps requests to new targets. **Cross-zone** always on for ALB (overridable per target group); off by default for NLB.
- NLB: millions of requests per second, static IP per AZ, Elastic IP per subnet, preserves client IP by target type, TCP/UDP/TLS/QUIC, flow-hash routing. ALB IPs are not static.
- ALB fails open when no healthy targets remain (sends to all). ALB returns 503 for empty AZs with cross-zone off.
- Pricing: hours plus load balancer capacity units (LCU/NLCU) [unverified detail]; see pricing page.

## 3. Architecture and integration patterns
- Route 53 alias -> ALB -> target groups per microservice (ECS dynamic ports, EC2 ASG, Lambda).
- ASG attached to target group: new instances auto-register, terminated ones deregister; scale on `ALBRequestCountPerTarget`.
- ACM certificates on HTTPS listeners; WAF on ALB; CloudWatch metrics per target group.
- NLB in front of PrivateLink endpoint services; GWLB for security appliances.
- CloudFront in front of ALB for caching.

## 4. Exam focus
| Signal | Answer |
|---|---|
| "path-based or host-based routing" | ALB |
| "static IP / Elastic IP, TCP/UDP, ultra-low latency" | NLB |
| "inline firewall/IDS appliances" | GWLB |
| "Lambda as HTTP backend behind load balancer" | ALB Lambda target |
| "session affinity" | Sticky sessions (duration cookie if no app cookie) |
| "drain connections on scale-in" | Deregistration delay |
| "warm up new instances" | Slow start |
| "uneven request cost" | Least outstanding requests |
| "authenticate users at the LB" | ALB OIDC/Cognito action |

Traps: NLB cannot do path routing; ALB has no static IP; sticky sessions break when cookies are disabled or cross-zone is off; unhealthy-target health checks are per target group, not per listener; target tracking on `RequestCount` is wrong; stickiness hides load imbalance after scale-out.

## 5. Security, governance, cost, and performance
- Security groups on the ALB and targets (targets allow only the ALB SG); TLS termination with ACM; WAF; access logs to S3.
- Keep ASG health check type ELB so unhealthy instances are replaced.
- Enable cross-zone and balance AZ capacity; avoid empty subnets.

## 6. Diagram
ALB listener rules route paths to instance and Lambda target groups; an ASG scales on request count per target.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html (ALB overview, target types)
- https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html (stickiness, deregistration, algorithms, cross-zone)
- https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html (NLB)
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html (scaling on ALB metrics)
