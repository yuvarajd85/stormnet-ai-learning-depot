---
id: svc-aws-x-ray
kind: service
domain: services
title: "AWS X-Ray for developers"
tasks: ["4.1", "4.2"]
skills: []
services: ["AWS X-Ray"]
sources:
  - https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - https://docs.aws.amazon.com/xray/latest/devguide/xray-console-sampling.html
  - https://docs.aws.amazon.com/xray/latest/devguide/xray-services-lambda.html
  - https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-python-segment.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "Sends request", why: "Trace starts at first instrumented hop", tip: "X-Amzn-Trace-Id header carries Root, Parent, Sampled" }
    - { id: apigw, label: "API Gateway (active tracing)", x: 220, y: 0, what: "Makes sampling decision", why: "Entry point creates the trace", tip: "Parent-based sampling: downstream honors it" }
    - { id: fn, label: "Lambda (Active tracing)", x: 440, y: 0, what: "Service segment + your subsegments", why: "Shows init, invocation, downstream calls", tip: "You cannot edit the Lambda-made segment" }
    - { id: ddb, label: "DynamoDB / HTTP APIs", x: 660, y: 0, what: "Inferred nodes from subsegments", why: "Dependency latency and errors", tip: "Instrumented SDK clients create the subsegments" }
    - { id: xr, label: "X-Ray service", x: 440, y: 200, what: "Assembles traces, service graph, groups, sampling rules", why: "Central analysis", tip: "Data kept 30 days" }
  edges:
    - { from: client, to: apigw }
    - { from: apigw, to: fn, label: "trace header" }
    - { from: fn, to: ddb }
    - { from: fn, to: xr, label: "segments" }
quiz:
  - q: "A trace shows a DynamoDB node although DynamoDB sends no segments. Why?"
    type: single
    options:
      - { text: "X-Ray creates inferred segments from the caller's subsegments", correct: true, explain: "For services that do not send their own segments, subsegments generate inferred segments and downstream nodes." }
      - { text: "DynamoDB runs the X-Ray daemon", correct: false, explain: "It does not." }
      - { text: "CloudTrail adds it", correct: false, explain: "Not related." }
      - { text: "Sampling rules create it", correct: false, explain: "No." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - q: "A scheduled (EventBridge) Lambda is not traced although the X-Ray SDK is bundled. What is missing?"
    type: single
    options:
      - { text: "Active tracing must be enabled on the function because the invoker is not instrumented", correct: true, explain: "Lambda only traces already-sampled upstream requests automatically; for scheduled or uninstrumented invokers enable active tracing." }
      - { text: "A larger reservoir", correct: false, explain: "Sampling is irrelevant if tracing is off." }
      - { text: "CloudTrail data events", correct: false, explain: "Unrelated." }
      - { text: "A VPC endpoint only", correct: false, explain: "Not the cause." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-services-lambda.html
  - q: "Filter traces by order tier. Which is correct?"
    type: single
    options:
      - { text: "put_annotation('tier','premium') then filter annotation.tier = \"premium\"", correct: true, explain: "Annotations are indexed (up to 50 per trace) and usable in filter expressions." }
      - { text: "put_metadata('tier','premium') then filter", correct: false, explain: "Metadata is not indexed." }
      - { text: "Add a sampling rule attribute", correct: false, explain: "SDK ignores attribute rules." }
      - { text: "Use CloudTrail LookupEvents", correct: false, explain: "Wrong service." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-python-segment.html
  - q: "Trace every PUT /history/* request for a day while keeping the default for everything else. Which?"
    type: single
    options:
      - { text: "Add a high-priority sampling rule (e.g., priority 1, rate 100) matching that method and path", correct: true, explain: "Rules are evaluated in ascending priority; first match decides; no redeploy needed when rules are read from X-Ray." }
      - { text: "Change the default rule to 100 percent", correct: false, explain: "Would trace everything." }
      - { text: "Disable the daemon", correct: false, explain: "Stops tracing." }
      - { text: "Use metadata", correct: false, explain: "Irrelevant to sampling." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-console-sampling.html
  - q: "Which HTTP status classes does X-Ray label as Error, Fault and Throttle? Choose THREE."
    type: multi
    options:
      - { text: "4xx = Error", correct: true, explain: "Client errors." }
      - { text: "5xx = Fault", correct: true, explain: "Server faults." }
      - { text: "429 = Throttle", correct: true, explain: "Too Many Requests." }
      - { text: "3xx = Fault", correct: false, explain: "Not a category." }
      - { text: "2xx = Error", correct: false, explain: "Success." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
---

## 1. What it is and when to use it
X-Ray traces requests across distributed services, building a service graph with latency and error data per node/edge. Use it to find which hop is slow or failing; instrument with ADOT (OpenTelemetry, recommended) or the X-Ray SDK.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Segment** (a resource's work), **subsegment** (downstream call/custom block), **trace** (all segments of a request), **service graph**, **tracing header** `X-Amzn-Trace-Id: Root=...;Parent=...;Sampled=1`.
- Segment document max 64 kB; trace and service graph data retained 30 days.
- **Annotations**: indexed key-values (string/number/boolean), 50 per trace, keys alphanumeric plus dot (<=500 chars), values <=1,000 chars. **Metadata**: any JSON, not indexed. `set_user` records a searchable user ID.
- **Filter expressions** and **groups** (filter-defined collections with own graph and CloudWatch metrics; billed per matching retrieved traces).
- **Sampling**: default reservoir 1/s + 5 percent; rule fields: name, priority 1-9999, reservoir, rate, service name/type, host, method, URL path, resource ARN; parent-based; optional anomaly-driven rate boost. Local JSON rules are per instance (reservoirs add up) vs central rules that distribute the reservoir.
- **Error / Fault / Throttle** = 4xx / 5xx / 429.
- **SDK/daemon maintenance mode from Feb 25 2026**; migrate to OpenTelemetry (ADOT).
- Pricing: traces recorded and retrieved/scanned `[unverified: rates]`.

## 3. Architecture and integration patterns
- Lambda: enable Active tracing (permissions `xray:PutTraceSegments`, `xray:PutTelemetryRecords` via execution role); bundle SDK to instrument AWS SDK/HTTP calls; annotate subsegments.
- API Gateway stage, AppSync, Step Functions support active tracing and sampling.
- EC2/ECS/EKS/Beanstalk: ADOT collector or SDK; sampling calls proxy through the CloudWatch agent.
- SQS + Lambda traces are linked end to end (trace linking).
- Link to logs by logging the trace ID; CloudWatch console shows traces, and Application Signals builds on traces.

## 4. Exam focus
**Signal keywords -> answer**
- "identify which service in the chain adds latency" -> X-Ray service map
- "search traces by custom key" -> annotation
- "reduce tracing cost/volume" -> sampling rules
- "trace Lambda invoked by schedule" -> Active tracing
- "same ID across services" -> trace header propagation
- "OpenTelemetry" -> ADOT (SDK going to maintenance)

| X vs Y | X | Y |
|---|---|---|
| Annotation vs metadata | Indexed, simple | Unindexed, rich |
| X-Ray vs CloudWatch Logs | Request path/latency | Event text |
| X-Ray vs CloudTrail | App request tracing | API audit |
| Segment vs subsegment | Whole service's work | Downstream call detail |

**Traps**: cannot annotate the Lambda-created segment; downstream rules ignored if parent sampled; all-instance local rules inflate sampling; X-Ray does not trace itself without instrumentation of outgoing calls; 30-day retention.

## 5. Security, governance, cost, and performance
- IAM write permissions for apps; read via `AWSXrayReadOnlyAccess`-style permissions.
- Strip untrusted `X-Amzn-Trace-Id` inbound; client IP from X-Forwarded-For can be forged.
- Control cost with sampling and groups; keep PII out of annotations.

## 6. Diagram
A request path from API Gateway to Lambda to DynamoDB with sampling decided at the entry point and X-Ray assembling the trace.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html (concepts, retention, errors)
- https://docs.aws.amazon.com/xray/latest/devguide/xray-console-sampling.html (sampling rules)
- https://docs.aws.amazon.com/xray/latest/devguide/xray-services-lambda.html (Lambda)
- https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-python-segment.html (annotations, metadata)
