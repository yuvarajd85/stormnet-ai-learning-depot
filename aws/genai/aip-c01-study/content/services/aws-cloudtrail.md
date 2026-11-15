---
id: svc-aws-cloudtrail
kind: service
domain: services
title: "AWS CloudTrail for Bedrock audit"
tasks: ["1.6", "3.3"]
skills: []
services: ["AWS CloudTrail"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html
  - https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html
  - https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
quiz:
  - q: "An auditor asks which IAM principal invoked a Bedrock model last Tuesday and from which IP. Invocation logging was never enabled and no trail exists. The event was 20 days ago. What can you do?"
    type: single
    options:
      - { text: "Search CloudTrail Event history, which retains 90 days of management events and includes InvokeModel/Converse", correct: true, explain: "Bedrock logs InvokeModel, InvokeModelWithResponseStream, Converse and ConverseStream as management events, visible in Event history for 90 days without a trail." }
      - { text: "Nothing; without a trail there is no record", correct: false, explain: "Event history exists by default for 90 days of management events." }
      - { text: "Query model invocation logs in CloudWatch Logs", correct: false, explain: "Invocation logging is disabled by default, so nothing was recorded." }
      - { text: "Check X-Ray traces", correct: false, explain: "X-Ray is not an audit trail and only has data if instrumented." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html
  - q: "Security wants every InvokeAgent call and every Knowledge Base Retrieve call recorded in the organization trail. What must be configured?"
    type: single
    options:
      - { text: "Advanced event selectors for data events on AWS::Bedrock::AgentAlias and AWS::Bedrock::KnowledgeBase", correct: true, explain: "Agents runtime operations and Retrieve/RetrieveAndGenerate are data events that need advanced event selectors per resource type." }
      - { text: "Nothing; all Bedrock calls are management events recorded by default", correct: false, explain: "Only some runtime APIs (InvokeModel, Converse variants) are management events; agent invocations and retrieval are data events." }
      - { text: "Enable model invocation logging", correct: false, explain: "Invocation logging covers Converse/InvokeModel variants, not InvokeAgent or Retrieve." }
      - { text: "Enable CloudTrail Insights", correct: false, explain: "Insights detects anomalous call rates/errors on management events; it does not enable data event capture." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html
  - q: "Your team counts Bedrock invocations from CloudTrail for streaming ConverseStream calls and the total is about double the real traffic. What is the most likely cause and fix?"
    type: single
    options:
      - { text: "Stream-completion events (eventType AwsServiceEvent) are being counted; filter to eventType AwsApiCall", correct: true, explain: "Streaming calls produce an extra AwsServiceEvent carrying token counts after the stream finishes; restrict counts to AwsApiCall." }
      - { text: "CloudTrail duplicates every event by design; deduplicate by eventID", correct: false, explain: "The second event is a distinct stream-completion event, with parentRequestId linking it to the API call." }
      - { text: "Cross-Region inference doubles requests", correct: false, explain: "inferenceRegion is recorded as an attribute; it does not double the events." }
      - { text: "Insights events are mixed in", correct: false, explain: "The documented cause is the AwsServiceEvent stream-completion event." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html
  - q: "Regulators require proof that archived CloudTrail logs for GenAI administrative actions have not been altered. Which TWO actions help? Choose TWO."
    type: multi
    options:
      - { text: "Enable log file integrity validation on the trail", correct: true, explain: "CloudTrail delivers hourly signed digest files (SHA-256 hashes, SHA-256 with RSA signatures) enabling detection of modification or deletion." }
      - { text: "Validate the logs with the AWS CLI against the delivered S3 location", correct: true, explain: "Enabling only delivers digest files; you must run validation, e.g. with the AWS CLI." }
      - { text: "Store logs in CloudWatch Logs only", correct: false, explain: "CloudWatch Logs delivery is optional and is not the integrity mechanism." }
      - { text: "Rely on Event history", correct: false, explain: "Event history is an immutable 90-day view, not an archive with digest-based proof." }
      - { text: "Enable model invocation logging", correct: false, explain: "That records model I/O, not tamper evidence for CloudTrail files." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
  - q: "A governance team must retain and run SQL over 7 years of API activity, including Bedrock guardrail changes, across all accounts in an organization. Which CloudTrail capability fits?"
    type: single
    options:
      - { text: "CloudTrail Lake event data stores with seven-year retention pricing", correct: true, explain: "Lake is a managed data lake with SQL-style queries; event data stores can retain up to about 7 years (seven-year option) or 10 years (extendable option) and can span an organization." }
      - { text: "Event history", correct: false, explain: "Event history covers 90 days only." }
      - { text: "CloudTrail Insights", correct: false, explain: "Insights analyses call/error rate anomalies; it is not a retention store." }
      - { text: "CloudWatch Logs Insights with default retention", correct: false, explain: "It does not provide CloudTrail's multi-account organization event store by default and retention must be set separately." }
    source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html
---

## 1. What it is and when to use it
CloudTrail records **who did what, when, from where** against AWS APIs. For GenAI it is the control-plane and API-actor audit layer: model access changes, guardrail edits, agent and prompt management changes, plus (selectively) invocation activity. It does **not** store prompts or completions; that is model invocation logging.

## 2. Key concepts, limits, quotas, pricing dimensions
- Three ways to record: **Event history** (90 days of management events per Region, free, immutable), **Trails** (to S3, optionally CloudWatch Logs and EventBridge; one copy of ongoing management events free of CloudTrail charge, S3 charges apply), **CloudTrail Lake** (event data stores, ORC columnar, up to 3,653 days on the extendable option, 2,557 days on the seven-year option, org-wide possible).
- **Insights events** flag unusual API call rates/error rates on management events.
- **Bedrock event classification**
  - Management events: `InvokeModel`, `InvokeModelWithResponseStream`, `Converse`, `ConverseStream`, `ListAsyncInvokes`, and control-plane APIs (CreateGuardrail, CreateAgent, StopModelCustomizationJob, etc.).
  - Data events (need advanced event selectors, extra charges): `InvokeModelWithBidirectionalStream`, `StartAsyncInvoke`/`GetAsyncInvoke` (`AWS::Bedrock::Model`, `AWS::Bedrock::AsyncInvoke`), Agents runtime `InvokeAgent` (`AWS::Bedrock::AgentAlias`), `InvokeInlineAgent` (`AWS::Bedrock::InlineAgent`), `Retrieve`/`RetrieveAndGenerate` (`AWS::Bedrock::KnowledgeBase`), `InvokeFlow` (`AWS::Bedrock::FlowAlias`), `RenderPrompt` (`AWS::Bedrock::Prompt`), `ApplyGuardrail` (`AWS::Bedrock::Guardrail`).
- **Streaming**: `ConverseStream`/`InvokeModelWithResponseStream` add an `AwsServiceEvent` after stream completion containing `inputTokens`, `outputTokens`, and `inferenceRegion`; join to the API call via `serviceEventDetails.parentRequestId`. Count invocations only with `eventType = AwsApiCall`.
- Event fields useful for audit: `userIdentity`, `sourceIPAddress`, `userAgent`, `requestParameters.modelId`, `resources`.
- **Log file integrity validation**: hourly digest files, SHA-256 hashing and SHA-256-with-RSA signing, separate folder in the same bucket, different key pair per Region; enabling does not itself validate.
- GuardDuty analyses CloudTrail for suspicious Bedrock activity (e.g. guardrail removal).

## 3. Architecture and integration patterns
- Org trail -> S3 (SSE-KMS, MFA Delete on digests) + CloudWatch Logs + EventBridge rule alerting on `DeleteGuardrail`, `PutModelInvocationLoggingConfiguration`/`Delete...`, or model-access changes.
- Prompt governance (1.6.3): Bedrock Prompt Management templates in S3, **CloudTrail tracks usage** (enable `AWS::Bedrock::Prompt` data events for `RenderPrompt`), **CloudWatch Logs** records access.
- Data-source traceability (3.3.2): CloudTrail audit logging alongside Glue Data Catalog and source-attribution metadata.
- Pair three layers: CloudTrail (actor), invocation logs (content/tokens), X-Ray (path).

## 4. Exam focus
Signal keywords -> CloudTrail: "who invoked / changed", "audit API calls", "compliance trail", "detect guardrail was removed", "tamper-evident logs", "retain for years".

| Need | CloudTrail | Invocation logging |
|---|---|---|
| Actor identity, source IP | Yes | `identity.arn` only |
| Prompt/response bodies | No | Yes |
| Token counts | Only on stream-completion event | Yes (all supported calls) |
| Control-plane changes (guardrail, agent, prompt) | Yes | No |
| Default state | On (Event history); trail is optional | Off |

Traps
- InvokeModel/Converse are **management** events (logged by default); InvokeAgent, Retrieve, InvokeFlow, ApplyGuardrail are **data** events needing selectors.
- Event history = 90 days, management events only.
- Double counting streaming invocations.
- "Prove logs weren't altered" -> log file integrity validation, not S3 versioning alone.
- Stream-completion events are not API calls and are not evaluated by IAM/SCP, so do not use them to judge policy enforcement.

## 5. Security, governance, cost, and performance
- Data events add cost and volume; scope selectors by resource type and ARN.
- Encrypt trail with KMS; centralize in a security account; restrict who can disable/modify trails.
- Multi-Region trail is the console default for new trails.
- Use `eventType`, `resources.ARN` filters to keep Lake queries cheap (Lake bills on data scanned).

## 6. Diagram
No diagram: CloudTrail is an audit layer whose value is the event-type taxonomy captured in the tables above.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html (management vs data events for Bedrock, stream-completion events)
- https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html (Event history, trails, Lake, Insights)
- https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html (integrity validation)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html (contrast: content logging)
