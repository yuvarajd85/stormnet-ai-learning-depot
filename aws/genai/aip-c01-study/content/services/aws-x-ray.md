---
id: svc-aws-x-ray
kind: service
domain: services
title: "AWS X-Ray tracing for GenAI apps"
tasks: ["2.4", "2.5", "5.2"]
skills: []
services: ["AWS X-Ray"]
sources:
  - https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html
  - https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html
quiz:
  - q: "A RAG app chains API Gateway, a Lambda orchestrator, OpenSearch retrieval and a Bedrock call. P95 latency doubled but CloudWatch Bedrock metrics look normal. Which tool shows which hop added the time?"
    type: single
    options:
      - { text: "AWS X-Ray traces and the service map", correct: true, explain: "X-Ray groups segments and subsegments for one request into a trace and shows per-hop timing and downstream calls, which isolates the slow hop." }
      - { text: "CloudTrail event history", correct: false, explain: "CloudTrail records API actors and actions, not per-hop latency inside a request." }
      - { text: "Bedrock model invocation logging", correct: false, explain: "It records prompts, responses and tokens for the model call only, not the other hops." }
      - { text: "CloudWatch Logs metric filters", correct: false, explain: "They derive metrics from log text and give no cross-service request timeline." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - q: "You want to find all traces for premium-tier tenants that used a specific prompt template version. Which X-Ray feature should carry that data so it is searchable via filter expressions?"
    type: single
    options:
      - { text: "Annotations", correct: true, explain: "Annotations are indexed key-value pairs usable in filter expressions and GetTraceSummaries (up to 50 indexed per trace)." }
      - { text: "Metadata", correct: false, explain: "Metadata can hold any type of value but is not indexed, so you cannot search on it." }
      - { text: "Segment name", correct: false, explain: "Segment names should match the logical service name and are not for per-request attributes." }
      - { text: "Sampling rule priority", correct: false, explain: "Sampling rules decide which requests get traced, they do not make attributes searchable." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - q: "Cost is a concern, but compliance requires every request that modifies customer state through a GenAI workflow to be traced. How should sampling be configured?"
    type: single
    options:
      - { text: "Add a custom sampling rule that traces all matching state-changing requests, and keep a low rate for the rest", correct: true, explain: "The default is the first request each second plus five percent of the rest; you can modify the default and add rules by service/request properties, e.g. trace everything for state-changing calls." }
      - { text: "Keep the default; it traces every request", correct: false, explain: "Default sampling traces only the first request each second and 5 percent of additional ones." }
      - { text: "Increase the number of annotations", correct: false, explain: "Annotations add searchable data to sampled traces; they do not change what is sampled." }
      - { text: "Enable X-Ray groups", correct: false, explain: "Groups filter stored traces and publish metrics; they do not change sampling." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - q: "Which statements about X-Ray data are correct? Choose TWO."
    type: multi
    options:
      - { text: "Trace data is retained for 30 days", correct: true, explain: "The concepts page states traces and service graph data are retained for 30 days." }
      - { text: "Downstream services that do not send segments, such as DynamoDB, still appear on the service map via inferred segments", correct: true, explain: "X-Ray builds inferred segments from the caller's subsegments." }
      - { text: "Throttling errors (429) are classified as Fault", correct: false, explain: "429 is classified as Throttle; Fault is 5xx and Error is 4xx." }
      - { text: "A segment document has no size limit", correct: false, explain: "Segment documents can be up to 64 kB." }
      - { text: "Metadata values are indexed for filter expressions", correct: false, explain: "Only annotations are indexed." }
    source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
  - q: "A synthetic canary tests a GenAI API every minute. The team wants the canary to appear on the same trace map as the backend services. What is required?"
    type: single
    options:
      - { text: "Turn on X-Ray active tracing for the canary", correct: true, explain: "Canaries integrate with the X-Ray trace map and appear connected to the services they call when active tracing is enabled." }
      - { text: "Replace the canary with a metric filter", correct: false, explain: "Metric filters do not generate requests or traces." }
      - { text: "Send canary output to CloudTrail", correct: false, explain: "CloudTrail does not build trace maps." }
      - { text: "Nothing; canaries cannot be traced", correct: false, explain: "Docs describe canaries appearing on the X-Ray trace map with tracing on." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html
---

## 1. What it is and when to use it
X-Ray collects **segments** from instrumented services, groups them into **traces** per request, and builds a **service graph/map**. In GenAI solutions it answers "where did the latency or error come from" across API Gateway, Lambda, retrieval, tools and the FM call, which neither Bedrock metrics nor invocation logs can do. Exam-map hooks: AWS X-Ray for observability across service boundaries (2.4.3), tracing FM API calls (2.5.6), and prompt observability pipelines (5.2.5).

## 2. Key concepts, limits, quotas, pricing dimensions
- **Segment**: a compute resource's record of its work (host, request, response, start/end, errors). Max 64 kB per segment document.
- **Subsegment**: granular timing for downstream calls (AWS services, HTTP APIs, SQL) or custom code blocks. For services that send no segments, X-Ray creates **inferred segments**.
- **Trace ID** (`X-Amzn-Trace-Id` header: `Root`, `Parent`, `Sampled`): propagated by the first X-Ray-integrated service. Apps can strip it from inbound requests to prevent client-forged IDs.
- **Sampling**: default = first request each second + 5% of additional. Configurable rules by service/request properties.
- **Annotations** (indexed, up to 50 per trace, for filter expressions and `GetTraceSummaries`) vs **metadata** (any type, not indexed).
- **Filter expressions** and **groups** (group publishes trace-count metrics to CloudWatch every minute; billed by matching traces retrieved).
- **Error categories**: Error = 4xx, Fault = 5xx, Throttle = 429.
- Retention: traces and service graph data 30 days. Client SDKs send to the X-Ray **daemon** over UDP, which batches uploads (daemon is included on Lambda and Elastic Beanstalk platforms).
- Pricing: by traces recorded and retrieved/scanned (see pricing page; not fetched).

## 3. Architecture and integration patterns
- API Gateway -> Lambda -> Bedrock/Knowledge Base: enable tracing end to end so one trace covers the whole user request; add annotations such as `tenant`, `model_id`, `prompt_version`, `agent_step`.
- Put large payloads in **metadata** (e.g. retrieval chunk IDs), searchable attributes in **annotations**; never put raw PII in either.
- Resilience (2.4.3): combine SDK exponential backoff, API Gateway rate limiting and fallbacks with X-Ray to see retries and fallback paths as subsegments.
- Synthetics canaries with active tracing appear on the trace map next to the services they call, giving a synthetic-user view of GenAI endpoints.
- Prompt observability pipeline (5.2.5): attach prompt template version and token counts as annotations/subsegments, then correlate with invocation logs by request ID in Logs Insights [correlation key choice is design guidance, not a doc claim].

## 4. Exam focus
Signal keywords -> X-Ray: "trace a request across services", "service map", "identify bottleneck/latency hop", "distributed tracing", "observability across service boundaries".

| Question | X-Ray | CloudWatch Logs / invocation logs | CloudTrail |
|---|---|---|---|
| Which hop is slow? | Yes | No | No |
| What prompt/response was sent? | No (avoid payloads) | Yes | No |
| Who made the API call? | No | `identity.arn` field only | Yes |
| Aggregate token trend | No | Metrics/Insights | No |

Traps
- Annotations are searchable, metadata is not.
- Default sampling is not 100%.
- X-Ray is not an audit service; 30-day retention.
- "Bedrock agent tracing" (reasoning traces shown for agents) is a separate Bedrock feature, not X-Ray.

## 5. Security, governance, cost, and performance
- Instrumentation needs permission to call `PutTraceSegments` (any principal with it can send segments with any name).
- Treat inbound `X-Amzn-Trace-Id` as untrusted; client IP from `X-Forwarded-For` can be forged.
- Cost scales with sampled traces: sample aggressively for read-only polling/health checks, fully for state-changing or high-risk flows.
- Avoid putting prompt text or PII in annotations (indexed, visible in console).

## 6. Diagram
No diagram: X-Ray is a cross-cutting observability layer; the trace flow adds no architecture beyond services already diagrammed elsewhere.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html (service overview, daemon, trace map)
- https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html (segments, sampling, annotations, retention, error types)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html (canaries on the trace map)
- https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html (what Bedrock metrics cover, for contrast)
