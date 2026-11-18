---
id: svc-aws-cloudtrail
kind: service
domain: services
title: "AWS CloudTrail for developers"
tasks: ["4.1"]
skills: []
services: ["AWS CloudTrail"]
sources:
  - https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Investigations.html
diagram:
  nodes:
    - { id: actor, label: "Console / SDK / CLI / service", x: 0, y: 0, what: "Makes an API call", why: "Every call can be recorded", tip: "Includes calls made by AWS services on your behalf" }
    - { id: ct, label: "CloudTrail", x: 220, y: 0, what: "Records events as JSON", why: "Audit and troubleshooting", tip: "Management events on by default" }
    - { id: hist, label: "Event history", x: 440, y: 0, what: "90 days management events per Region", why: "Quick lookup, no setup", tip: "Immutable, searchable, downloadable" }
    - { id: trail, label: "Trail -> S3 / CloudWatch Logs", x: 440, y: 200, what: "Long-term delivery of selected events", why: "Retention beyond 90 days, alarms", tip: "Data events must be added explicitly" }
    - { id: lake, label: "CloudTrail Lake", x: 660, y: 200, what: "Event data store with SQL queries", why: "Analytics", tip: "Also stores Insights events" }
  edges:
    - { from: actor, to: ct }
    - { from: ct, to: hist }
    - { from: ct, to: trail }
    - { from: trail, to: lake }
quiz:
  - q: "A developer needs to know who deleted an SQS queue yesterday and has not configured any trail. Where can they look?"
    type: single
    options:
      - { text: "CloudTrail event history", correct: true, explain: "Event history provides a searchable, immutable record of the past 90 days of management events per Region with no setup." }
      - { text: "CloudWatch Logs Insights on the queue", correct: false, explain: "Queues have no such log group." }
      - { text: "X-Ray service map", correct: false, explain: "Shows request paths, not API audit." }
      - { text: "SQS dead-letter queue", correct: false, explain: "Holds failed messages." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
  - q: "An auditor needs a record of every GetObject call on a sensitive S3 bucket. What must be done?"
    type: single
    options:
      - { text: "Enable data event logging for S3 on a trail or event data store", correct: true, explain: "Data events are not logged by default; each resource type must be explicitly added." }
      - { text: "Nothing; management events include GetObject", correct: false, explain: "GetObject is a data event." }
      - { text: "Enable Insights events", correct: false, explain: "Insights detects unusual account activity, not object reads." }
      - { text: "Increase event history retention", correct: false, explain: "Event history is fixed at 90 days and management events only." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
  - q: "Alert whenever the root user makes any API call. Which design works? Choose TWO."
    type: multi
    options:
      - { text: "Deliver the trail to CloudWatch Logs and create a metric filter matching userIdentity.type = Root with an alarm", correct: true, explain: "Trail logs in CloudWatch Logs can drive metric filters and alarms." }
      - { text: "Use a CloudWatch Logs subscription filter on the CloudTrail log group to a destination", correct: true, explain: "The documented example forwards Root activity via a subscription filter." }
      - { text: "Enable X-Ray active tracing", correct: false, explain: "Not for account API calls." }
      - { text: "Enable ALB access logs", correct: false, explain: "Unrelated." }
      - { text: "Use Parameter Store policies", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html
  - q: "Which is a CloudTrail event type?"
    type: single
    options:
      - { text: "Insights events", correct: true, explain: "The four types are management, data, network activity and Insights events." }
      - { text: "Trace events", correct: false, explain: "X-Ray concept." }
      - { text: "Metric events", correct: false, explain: "Not a type." }
      - { text: "Health events", correct: false, explain: "AWS Health, separate service." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
  - q: "Which cannot be answered by CloudTrail?"
    type: single
    options:
      - { text: "How long did a function's code take to run on a request", correct: true, explain: "Performance data comes from CloudWatch metrics/logs and X-Ray; CloudTrail records API activity." }
      - { text: "Which IAM role called PutParameter", correct: false, explain: "Recorded in management events." }
      - { text: "From which IP a console login happened", correct: false, explain: "Recorded." }
      - { text: "When a security group was modified", correct: false, explain: "Recorded." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
---

## 1. What it is and when to use it
CloudTrail records account activity (API and non-API) from the console, SDKs, CLI and AWS services as JSON events. For developers it answers "who or what changed this resource, from where, when" during root cause analysis and underpins audit/compliance.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Event types**: management (control plane; logged by default), data (resource operations such as S3 object or Lambda invoke; NOT default), network activity, Insights (unusual activity; not default).
- **Event history**: viewable, searchable, downloadable, immutable record of the past 90 days of management events per Region; no setup.
- **Trail**: delivers selected events to S3 (and optionally CloudWatch Logs/EventBridge); organization trails cover all accounts.
- **CloudTrail Lake / event data store**: managed store for SQL queries.
- **Global service events** have their own section in the concepts page `[unverified: details]`.
- Log files are not an ordered stack trace; do not rely on event order.
- Pricing dimensions: additional management event copies, data events, Insights, Lake ingestion/storage/query `[unverified: exact rates]`.

## 3. Architecture and integration patterns
- Trail -> S3 (retention, Athena queries) and -> CloudWatch Logs (metric filters, alarms, subscription filters for Root activity).
- EventBridge rules on CloudTrail API events trigger Lambda/SNS reactions.
- CloudWatch investigations and Application Signals use CloudTrail change events to link incidents to changes.
- Systems Manager and Session Manager API calls are logged by CloudTrail.

## 4. Exam focus
**Signal keywords -> answer**
- "who/when/which IP made API call", "audit", "deleted resource" -> CloudTrail
- "more than 90 days" -> create a trail (S3) or Lake
- "object-level S3 access logging" -> data events
- "alert on specific API call" -> trail -> CloudWatch Logs metric filter + alarm, or EventBridge rule
- "unusual API call rate" -> Insights events

| X vs Y | X | Y |
|---|---|---|
| CloudTrail vs CloudWatch | API audit | Performance telemetry |
| CloudTrail vs Config | Who did it / when | What the resource configuration is over time |
| Management vs data events | Control plane, default | High-volume resource ops, opt-in, extra cost |

**Traps**: event history excludes data events and older than 90 days; trails are per Region unless multi-Region; CloudTrail does not log application-level actions inside your code.

## 5. Security, governance, cost, and performance
- Protect log bucket (SSE-KMS, log file validation, restricted bucket policy); enable organization trail.
- Data events can be expensive; scope by resource ARN / event selectors.
- Read-only developer role: `cloudtrail:LookupEvents`.

## 6. Diagram
API call recorded by CloudTrail, visible in 90-day event history, optionally delivered by a trail to S3/CloudWatch Logs and Lake.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html (event types, history)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/SubscriptionFilters.html (CloudTrail root-activity subscription example)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Investigations.html (CloudTrail change events in investigations)
