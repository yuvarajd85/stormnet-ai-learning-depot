---
id: svc-amazon-cloudwatch
kind: service
domain: services
title: "Amazon CloudWatch and CloudWatch Logs for developers"
tasks: ["4.1", "4.2"]
skills: []
services: ["Amazon CloudWatch", "Amazon CloudWatch Logs"]
sources:
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format_Specification.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Monitoring-Sections.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Investigations.html
diagram:
  nodes:
    - { id: src, label: "Sources", x: 0, y: 0, what: "AWS services, CloudWatch agent, SDK, Lambda stdout", why: "Produce metrics and logs", tip: "AWS services publish default metrics free; custom metrics are billed" }
    - { id: logs, label: "Log group / stream", x: 220, y: 0, what: "Events grouped by shared retention and access settings", why: "Store and search logs", tip: "Retention default: never expire" }
    - { id: mf, label: "Metric filter / EMF", x: 440, y: 0, what: "Turns log events into metrics", why: "Alarm on log content", tip: "Not retroactive" }
    - { id: met, label: "Metrics", x: 660, y: 0, what: "Namespace + name + dimensions", why: "Graph, statistics, percentiles", tip: "15 months retention, rolled up" }
    - { id: alarm, label: "Alarm", x: 660, y: 200, what: "Threshold over periods", why: "Trigger actions", tip: "SNS, Auto Scaling, EC2, OpsItem" }
    - { id: sub, label: "Subscription filter", x: 440, y: 200, what: "Real-time stream to Kinesis, Firehose, Lambda, OpenSearch", why: "Process or archive logs", tip: "Payload is gzip + base64" }
    - { id: ins, label: "Logs Insights", x: 220, y: 200, what: "Ad hoc query language", why: "Troubleshooting", tip: "Narrow time range to save cost" }
  edges:
    - { from: src, to: logs }
    - { from: logs, to: mf }
    - { from: mf, to: met }
    - { from: met, to: alarm }
    - { from: logs, to: sub }
    - { from: logs, to: ins }
quiz:
  - q: "A team stores application logs in CloudWatch Logs and has never changed settings. Storage cost keeps growing. What is the default behavior?"
    type: single
    options:
      - { text: "Log data is stored indefinitely until a retention period is set", correct: true, explain: "Default is never expire; set retention per log group or by account-level policy (minimum 30 days)." }
      - { text: "Logs expire after 30 days", correct: false, explain: "No such default." }
      - { text: "Logs expire after 15 months like metrics", correct: false, explain: "15 months applies to metrics." }
      - { text: "Logs are deleted when the stream is idle", correct: false, explain: "Not documented." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html
  - q: "A metric filter was created today to count 'PaymentFailed'. Will it show last week's failures?"
    type: single
    options:
      - { text: "No, filters only publish data points for events that occur after the filter is created", correct: true, explain: "Metric filters are not retroactive; use Logs Insights for historical data." }
      - { text: "Yes, within the retention period", correct: false, explain: "They do not backfill." }
      - { text: "Yes, for the last 24 hours", correct: false, explain: "No backfill window." }
      - { text: "Only if default value is 0", correct: false, explain: "Default value fills empty periods going forward." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html
  - q: "Which resolution does CloudWatch retain for a 1-minute data point after 20 days?"
    type: single
    options:
      - { text: "5-minute aggregates", correct: true, explain: "1-minute data is kept 15 days, then retrievable at 5-minute resolution until 63 days, then hourly up to 455 days." }
      - { text: "1-minute", correct: false, explain: "Only for 15 days." }
      - { text: "Deleted", correct: false, explain: "Aggregated, not deleted." }
      - { text: "1-hour", correct: false, explain: "Hourly applies after 63 days." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html
  - q: "Security wants all log events containing 'Root' sent to a Lambda function in near real time. Which feature?"
    type: single
    options:
      - { text: "A CloudWatch Logs subscription filter with Lambda destination", correct: true, explain: "Subscription filters stream matching events to Kinesis, Firehose, Lambda or OpenSearch; Lambda gets gzip data base64 encoded in awslogs.data." }
      - { text: "A metric filter", correct: false, explain: "Produces metrics, not event delivery." }
      - { text: "Logs Insights scheduled query", correct: false, explain: "Not real time streaming." }
      - { text: "CloudTrail Insights", correct: false, explain: "Detects unusual API activity." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html
  - q: "Which statements about CloudWatch alarms are true? Choose TWO."
    type: multi
    options:
      - { text: "Actions are invoked when the alarm changes state", correct: true, explain: "Alarms invoke actions only on state change (Auto Scaling actions repeat every minute)." }
      - { text: "A composite alarm can reduce noise by combining other alarms", correct: true, explain: "Composite alarms use a rule expression over other alarm states." }
      - { text: "Alarms re-send an SNS message every period while in ALARM", correct: false, explain: "Not for SNS." }
      - { text: "Composite alarms can perform EC2 actions", correct: false, explain: "They cannot perform EC2 or Auto Scaling actions." }
      - { text: "Alarms can only watch metrics in the same account always", correct: false, explain: "Cross-account alarms are supported when enabled." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html
  - q: "Which tool provides automatic service maps, SLOs and standard application metrics for Java and Python apps without custom dashboards?"
    type: single
    options:
      - { text: "CloudWatch Application Signals", correct: true, explain: "Auto-collects metrics and traces, service topology and SLOs; supports Java, Python, Node.js and .NET." }
      - { text: "CloudTrail Lake", correct: false, explain: "Event store." }
      - { text: "Metric filters", correct: false, explain: "Log-derived metrics only." }
      - { text: "Parameter Store", correct: false, explain: "Configuration." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Monitoring-Sections.html
---

## 1. What it is and when to use it
CloudWatch is the AWS-native telemetry platform: metrics, alarms, dashboards, Logs (log groups/streams, Insights, metric filters, subscriptions), Application Signals, and AI-assisted investigations. Developers use it to observe Lambda, containers and EC2 apps and to alarm on custom metrics derived from code.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Metric** = namespace + name + dimensions (up to 30). No default namespace; AWS namespaces are `AWS/<service>`. Metrics are Regional, cannot be deleted, expire after 15 months without data.
- **Retention**: <60 s data 3 h; 60 s 15 days; 5 min 63 days; 1 h 455 days. Timestamps: up to 2 weeks past, 2 hours future.
- **Resolution**: standard 1 min, high 1 s. Alarm periods 10/30 s only for high-resolution metrics (extra cost).
- **Statistics**: Average, Sum, Min, Max, SampleCount, percentiles (needs raw data, no negatives).
- **Alarms**: metric, composite, log and PromQL types; states OK/ALARM/INSUFFICIENT_DATA; configurable missing-data handling; history 30 days; max evaluation window 7 days (period >= 1 h) or 1 day.
- **Logs**: group (shared retention, access, monitoring) > stream; default never expire; account retention policy min 30 days; up to 72 h lag deleting expired data; 50 tags per group.
- **Logs Insights**: pipe commands; `fields filter parse stats sort limit dedup pattern diff`; Essentials class lacks pattern/diff/unmask.
- **Metric filters**: Standard class only; not retroactive; default value; dimensions disable default value.
- **EMF**: event <= 1 MB, <= 100 metric definitions, <= 30 dimension keys per set, values within +/-2^360.
- **Pricing dimensions**: custom metrics (per unique dimension set), PutMetricData calls, alarms (high-res extra), log ingestion, storage, Insights data scanned, dashboards, Application Signals.

## 3. Architecture and integration patterns
- Lambda stdout -> `/aws/lambda/<fn>` log group automatically; EC2/containers via CloudWatch agent.
- Logs -> metric filter or EMF -> alarm -> SNS/Auto Scaling/Systems Manager OpsItem.
- Logs -> subscription filter -> Kinesis/Firehose (archive to S3), Lambda, OpenSearch. Throttled deliveries retry up to 24 h; use `random` distribution for Kinesis.
- Cross-account observability via Observability Access Manager (sink/link).
- CloudWatch investigations: AI assistant over alarms/metrics/logs/CloudTrail/X-Ray; Application Signals adds SLOs and change events.

## 4. Exam focus
**Signal keywords -> answer**
- "retain logs 90 days" -> set retention policy
- "count errors in logs and alert" -> metric filter + alarm
- "query past logs ad hoc" -> Logs Insights
- "stream logs to S3/analytics" -> subscription filter -> Firehose
- "custom metric from Lambda without API call" -> EMF
- "SLO / service map without code" -> Application Signals
- "one alert for several conditions" -> composite alarm
- "memory/disk metrics on EC2" -> CloudWatch agent (not default metrics)

| X vs Y | X | Y |
|---|---|---|
| Metrics vs Logs | Numeric time series | Text events |
| CloudWatch vs CloudTrail | Telemetry | API audit |
| Standard vs high-res | 60 s | 1 s, costlier |
| Insights vs metric filter | Ad hoc | Continuous |

**Traps**: INSUFFICIENT_DATA is not ALARM; metric filters do not backfill; high-cardinality dimensions create many billed metrics; EC2 basic monitoring is 5-min so alarm period >= 300 s; metrics are Regional.

## 5. Security, governance, cost, and performance
- IAM: `logs:*` scoped to log group ARNs; confused-deputy `aws:SourceArn` on role trust for subscription destinations.
- KMS encryption for log groups; data protection (masking) policies.
- Cost: retention, Insights scope, dimension cardinality, EMF vs many PutMetricData calls (batch up to API limits).

## 6. Diagram
How sources feed log groups, metric filters/EMF produce metrics, alarms act, and subscription filters/Insights consume logs.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html (metrics, retention)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html (alarms)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format_Specification.html (EMF)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html (Insights)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html (metric filters)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html (retention)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html (subscriptions)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Monitoring-Sections.html (Application Signals)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Investigations.html (investigations)
