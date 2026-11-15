---
id: svc-amazon-cloudwatch
kind: service
domain: services
title: "Amazon CloudWatch for GenAI observability"
tasks: ["1.3", "1.6", "2.5", "3.2", "3.3", "3.4", "4.3", "5.1", "5.2"]
skills: []
services: ["Amazon CloudWatch", "Amazon CloudWatch Logs", "Amazon CloudWatch Synthetics"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs-MetricFilters.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html
quiz:
  - q: "A platform team runs a Bedrock-backed assistant. Finance wants an alert when token consumption deviates from its normal daily and weekly pattern, without hand-tuning static thresholds. What is the best approach?"
    type: single
    options:
      - { text: "Create a CloudWatch anomaly detection alarm on the AWS/Bedrock InputTokenCount and OutputTokenCount metrics", correct: true, explain: "Anomaly detection builds a model of expected values that accounts for hourly, daily and weekly seasonality and alarms when the metric leaves the band; Bedrock publishes InputTokenCount/OutputTokenCount in AWS/Bedrock." }
      - { text: "Create a static-threshold alarm on Invocations", correct: false, explain: "Invocations counts requests, not tokens, and a static threshold cannot adapt to seasonal patterns." }
      - { text: "Query CloudTrail Event history every hour with a Lambda function", correct: false, explain: "CloudTrail management events record who called the API; they are not a metric stream, and non-streaming events do not carry token counts." }
      - { text: "Enable CloudWatch Synthetics canaries against the model endpoint", correct: false, explain: "Canaries verify availability and latency of endpoints via scripts; they do not track real token usage." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html
  - q: "A compliance officer needs the full prompt and completion text for every Bedrock Converse call, plus token counts, searchable within seconds. Nothing is configured yet. What must the team do?"
    type: single
    options:
      - { text: "Enable model invocation logging with a CloudWatch Logs destination and query with Logs Insights", correct: true, explain: "Invocation logging is disabled by default; once enabled it records request/response bodies and token counts, and CloudWatch Logs destinations can be queried with Logs Insights." }
      - { text: "Nothing; Bedrock logs prompts to CloudWatch Logs by default", correct: false, explain: "Model invocation logging is disabled by default." }
      - { text: "Enable a CloudTrail trail for management events only", correct: false, explain: "CloudTrail records API call metadata (who, when, model ID), not the prompt and response bodies." }
      - { text: "Turn on X-Ray active tracing on the application", correct: false, explain: "X-Ray traces latency and call paths, not full prompt/response payloads with token counts as an audit record." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - q: "Invocation logs are delivered to CloudWatch Logs. Some Converse requests include large images and 300 KB prompts. Which statements are correct? Choose TWO."
    type: multi
    options:
      - { text: "Bodies larger than 100 KB and binary data are not stored inline in the log event", correct: true, explain: "Inline input/output JSON is limited to 100 KB; larger bodies and binary data go to S3 under the data prefix." }
      - { text: "To keep large payloads you must also provide an S3 location for large data delivery", correct: true, explain: "CloudWatch Logs cannot hold them; only S3 supports large input/output and binary image outputs, so configure an S3 location." }
      - { text: "CloudWatch Logs automatically stores payloads of any size inline", correct: false, explain: "The 100 KB inline limit applies to both destinations." }
      - { text: "The log group can be in a different Region than the invocation", correct: false, explain: "Only destinations in the same account and Region are supported." }
      - { text: "Large payloads are silently truncated and cannot be retained", correct: false, explain: "They are uploaded as separate S3 objects when an S3 location is configured, and the log entry references them." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
  - q: "A shared gateway calls Bedrock for 12 internal teams through one IAM role. Invocation logs go to CloudWatch Logs. Leadership wants token usage per team per model per day with minimal code change in the gateway. Which design works?"
    type: single
    options:
      - { text: "Pass a team key in requestMetadata on each Converse call, then use Logs Insights stats grouped by requestMetadata.team and modelId", correct: true, explain: "requestMetadata (max 16 entries, 256-char keys/values) is written to invocation logs and can be grouped in Logs Insights alongside input/output token counts." }
      - { text: "Use CloudWatch Metrics filtered by ModelId only", correct: false, explain: "Bedrock runtime metrics have ModelId dimensions but no team dimension." }
      - { text: "Group Logs Insights by identity.arn", correct: false, explain: "All teams share one role, so identity.arn would be identical for every call." }
      - { text: "Rely on Cost Explorer to show requestMetadata as cost allocation tags", correct: false, explain: "Request metadata is not delivered as a cost allocation tag and does not appear in Cost Explorer or CUR." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html
  - q: "Users report intermittent failures only during peak hours. You suspect Bedrock throttling. Which CloudWatch metric most directly confirms it, and what caveat applies?"
    type: single
    options:
      - { text: "InvocationThrottles; throttled requests are not counted in Invocations, client errors or server errors", correct: true, explain: "InvocationThrottles counts throttled invocations and these are excluded from Invocations/InvocationClientErrors/InvocationServerErrors; SDK retry settings affect the count you see." }
      - { text: "InvocationServerErrors; throttles are always counted there", correct: false, explain: "Throttled requests are not counted in InvocationServerErrors." }
      - { text: "InvocationLatency; high latency proves throttling", correct: false, explain: "Latency can rise from longer outputs or service-side changes; it does not prove throttling." }
      - { text: "EstimatedTPMQuotaUsage; it is the exact quota used for throttling decisions", correct: false, explain: "It is an approximation; throttling uses an upfront reservation of input tokens plus max_tokens, so it must not be the sole indicator." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html
  - q: "A team wants to proactively detect that a customer-facing RAG API is broken overnight when there is no real traffic, by simulating a user calling the API every few minutes and alarming on failure. Which service fits?"
    type: single
    options:
      - { text: "Amazon CloudWatch Synthetics canaries", correct: true, explain: "Canaries are scheduled scripts (as often as once per minute) that call endpoints/APIs like a customer, verifying availability and latency without real traffic." }
      - { text: "CloudWatch Logs metric filters", correct: false, explain: "Metric filters only evaluate log events that arrive; with no traffic there is nothing to evaluate." }
      - { text: "CloudWatch anomaly detection", correct: false, explain: "It models existing metric behaviour; zero traffic would just look like low values, not a test of the endpoint." }
      - { text: "AWS CloudTrail Insights", correct: false, explain: "Insights flags unusual API call rates/error rates, not an active user simulation." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html
---

## 1. What it is and when to use it
CloudWatch is the metrics, logs, alarms and synthetic-monitoring backbone for GenAI apps. For Bedrock it gives you three distinct signals: **runtime metrics** (`AWS/Bedrock`), **model invocation logs** (full request/response, tokens) delivered to CloudWatch Logs and/or S3, and **alarms/anomaly detection** over both. Use CloudWatch to answer "how much, how slow, how many tokens, what was actually sent"; use CloudTrail for "who called what" and X-Ray for "where did the time go across services".

## 2. Key concepts, limits, quotas, pricing dimensions
**Bedrock runtime metrics (namespace `AWS/Bedrock`)**

| Metric | Unit | Note |
|---|---|---|
| Invocations | Count | Accepted requests (includes ones that later error); excludes throttled and input-validation rejects |
| InvocationLatency | ms | Request sent to last token received |
| InvocationClientErrors / InvocationServerErrors | Count | Also counted in Invocations |
| InvocationThrottles | Count | Not counted in Invocations or error metrics |
| InputTokenCount / OutputTokenCount | Count | Token usage |
| TimeToFirstToken | ms | Streaming APIs only (ConverseStream, InvokeModelWithResponseStream) |
| EstimatedTPMQuotaUsage | Count | Approximation only; throttling uses reservation of input tokens + max_tokens |
| CacheReadInputTokenCount / CacheWriteInputTokenCount | Count | Prompt caching; reads do not count toward TPM quota, writes do |
| OutputImageCount | Count | Image models |

- Dimensions: `ModelId` (all); `ModelId + ContextWindow` (long-context billed requests). Metrics are also published **without** `ModelId` when a request fails before the model is determined, so filtering by `ModelId` can undercount errors.
- Logging-delivery metrics: `ModelInvocationLogsCloudWatchDeliverySuccess/Failure`, `...S3DeliverySuccess/Failure`, `ModelInvocationLargeDataS3DeliverySuccess/Failure`. Alarm on these to detect a silently broken audit trail.
- Guardrails and Agents have their own metric sets (separate pages).

**Model invocation logging**
- Disabled by default; same account **and** Region destination only; ops covered: Converse, ConverseStream, InvokeModel, InvokeModelWithResponseStream on `bedrock-runtime`.
- Modalities selectable: text, image, embedding, video. Inline body max 100 KB; larger/binary goes to S3 (only S3 supports large data).
- Log fields: `operation`, `modelId`, `identity.arn`, `requestMetadata`, `input.inputBodyJson/inputTokenCount`, `output.outputBodyJson/outputTokenCount`.
- `requestMetadata`: up to 16 entries, 256-char keys and values; set via `requestMetadata` (Converse) or `X-Amzn-Bedrock-Request-Metadata` header (InvokeModel). Do not put PII in it.
- APIs: `PutModelInvocationLoggingConfiguration`, `Get...`, `Delete...`.

**CloudWatch Logs / Logs Insights**
- Insights supports Logs Insights QL, OpenSearch PPL and SQL; 100 concurrent Logs Insights QL queries per account; queries time out after 60 minutes; results kept 7 days; billed on uncompressed data scanned. Cannot see events older than the log group's creation. Field indexes reduce scan volume.
- Metric filters apply only to events arriving **after** filter creation.
- Retention default is never expire; account-level retention policies override log-group settings (min 30 days); events can persist up to ~72 h after expiry.

**Alarms**: metric, composite (reduces noise; cannot do EC2/Auto Scaling actions), log alarms (scheduled Logs Insights query), PromQL alarms. Anomaly detection trains on up to two weeks of data, handles seasonality, and can exclude deployment windows. Alarm history kept 30 days.

**Synthetics**: canaries (Node.js, Python, Java scripts) run on cron/rate (as often as 1/min), create Lambda functions, emit `CloudWatchSynthetics` metrics (`CanaryName` dimension), can enable X-Ray active tracing.

## 3. Architecture and integration patterns
- **Token/cost telemetry**: Bedrock metrics -> dashboard + anomaly alarm on token counts -> SNS. Logs Insights on invocation logs for per-team/per-model breakdown via `requestMetadata`.
- **Prompt regression / quality** (exam-map 1.6.4): Step Functions or Lambda runs a prompt test set, publishes custom metrics (pass rate, hallucination score) -> alarm gates a deployment.
- **Audit trail**: invocation logs to S3 (long retention, Athena) plus CloudWatch Logs (near-real-time search); CloudTrail for the API actor.
- **Troubleshooting** (2.5.6, 5.2.5): Logs Insights to find confused prompts; X-Ray to trace the FM call; compare `InvocationLatency` with OTPS to separate service slowdown from longer outputs.
- **Deployment validation** (5.1.9): Synthetics canaries as synthetic user workflows after each release.

## 4. Exam focus
Signal keywords -> answer
- "token usage / burst / drift alert" -> CloudWatch metrics + anomaly detection alarm
- "see full prompt and response", "audit input/output" -> model invocation logging (disabled by default)
- "analyze prompts and responses interactively" -> CloudWatch Logs Insights
- "simulate a user / detect before customers" -> CloudWatch Synthetics
- "per-team token chargeback" -> `requestMetadata` + Logs Insights (or application inference profiles for Cost Explorer tags)

| Need | Use | Not |
|---|---|---|
| Counts, latency, tokens over time | CloudWatch metrics (`AWS/Bedrock`) | Invocation logs (too heavy for trending) |
| Prompt/response text | Invocation logging | CloudTrail (no bodies) |
| Who invoked | CloudTrail / `identity.arn` | Metrics |
| Latency path across services | X-Ray | CloudWatch metrics alone |
| Active availability test | Synthetics | Metric filters |
| Dynamic baseline | Anomaly detection alarm | Static threshold |

Traps
- Assuming invocation logging is on by default; it is off.
- Cross-Region destination for logs: not allowed (same account/Region).
- Throttles are **not** in `Invocations` or error counts.
- Filtering by `ModelId` can undercount errors.
- Metric filters do not back-fill history.
- Large payloads need an S3 location.

## 5. Security, governance, cost, and performance
- Logs contain prompts/responses: encrypt (KMS for S3 and log groups), restrict log-group access, set retention, consider data protection policies [unverified in fetched pages].
- Bedrock service role for CloudWatch delivery needs `logs:CreateLogStream` and `logs:PutLogEvents` scoped to the log stream `aws/bedrock/modelinvocations`; S3 needs a bucket policy for `bedrock.amazonaws.com` (ACLs disabled).
- Cost levers: Logs Insights scan volume (field indexes, narrow time range), retention policy, number of custom metrics/anomaly detectors, canary run frequency.
- Keep `requestMetadata` low-cardinality (team, env, feature) for easy aggregation.

## 6. Diagram
No diagram: this page is a signal-selection reference; the Bedrock telemetry flow is covered by the Bedrock core diagram.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring.html (observability options for bedrock-runtime)
- https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html (metric names, units, dimensions)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html (invocation logging setup, limits, log format)
- https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html (requestMetadata limits and Insights queries)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html (Logs Insights capabilities and limits)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs-MetricFilters.html (metric filters)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html (retention)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html (alarm types)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html (anomaly detection)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html (Synthetics)
