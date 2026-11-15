---
id: svc-aws-appconfig
kind: service
domain: services
title: "AWS AppConfig for dynamic model selection"
tasks: ["1.2"]
skills: []
services: ["AWS AppConfig"]
sources:
  - https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy-predefined.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions-config.html
diagram:
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "Calls the app endpoint", why: "Caller never names a model", tip: "Provider switching stays server side" }
    - { id: apigw, label: "API Gateway", x: 220, y: 0, what: "Internal endpoint", why: "Stable contract", tip: "Pairs with Lambda per skill 1.2.2" }
    - { id: fn, label: "Lambda + AppConfig extension", x: 440, y: 0, what: "Reads cached config from localhost:2772", why: "Model ID resolved at runtime", tip: "Extension polls every 45 s by default" }
    - { id: ac, label: "AWS AppConfig", x: 440, y: 160, what: "Feature flag or free-form profile holding model routing JSON", why: "Change model without code deploy", tip: "Gradual rollout + CloudWatch rollback" }
    - { id: br, label: "Amazon Bedrock", x: 660, y: 0, what: "Invoked with the resolved model ID", why: "Target model or provider", tip: "Check guardrail and quota per model" }
  edges:
    - { from: client, to: apigw }
    - { from: apigw, to: fn }
    - { from: fn, to: ac, label: "poll config" }
    - { from: fn, to: br, label: "InvokeModel/Converse" }
quiz:
  - q: "A team wants to switch the foundation model for a use case, gradually, with automatic rollback if error alarms fire, and without redeploying Lambda code. Which design fits?"
    type: single
    options:
      - { text: "Store the model routing config in AWS AppConfig and deploy it with a gradual strategy and CloudWatch alarm monitoring", correct: true, explain: "AppConfig supports gradual deployment strategies, bake time monitoring of CloudWatch alarms and automatic rollback." }
      - { text: "Hardcode model IDs and redeploy with CodeDeploy", correct: false, explain: "Requires a code deployment, violating the requirement." }
      - { text: "Store the model ID in a Lambda environment variable", correct: false, explain: "Changing it requires a function configuration update and has no gradual rollout or alarm rollback." }
      - { text: "Use Amazon SQS to carry the model ID", correct: false, explain: "Not a configuration management service." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
  - q: "Which statements about AppConfig deployment strategies are correct? Choose TWO."
    type: multi
    options:
      - { text: "Bake time is the period after 100% deployment during which AppConfig monitors CloudWatch alarms and rolls back if one fires", correct: true, explain: "Defined this way in the deployment strategy docs." }
      - { text: "AppConfig.AllAtOnce deploys to all targets immediately and still monitors alarms for 10 minutes", correct: true, explain: "Predefined strategy per docs." }
      - { text: "Deployment time is a timeout after which the deployment fails", correct: false, explain: "It is a window during which the deployment is processed in intervals, not a timeout." }
      - { text: "Only exponential deployments are supported", correct: false, explain: "Linear and exponential are supported." }
      - { text: "Rollback requires manual action always", correct: false, explain: "Alarms can trigger automatic rollback." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html
  - q: "A Lambda function reads AppConfig data on every request, causing high API call cost and latency. What is the recommended fix?"
    type: single
    options:
      - { text: "Add the AWS AppConfig Agent Lambda extension layer and read from its local cache", correct: true, explain: "The extension caches and polls, reducing API calls and processing time." }
      - { text: "Call GetLatestConfiguration directly on every invocation", correct: false, explain: "More metered calls, higher cost." }
      - { text: "Copy the config into the deployment package", correct: false, explain: "Loses dynamic updates." }
      - { text: "Poll from a second Lambda every second", correct: false, explain: "Increases cost with no benefit." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html
  - q: "Which is the default poll interval and local port of the AppConfig Agent Lambda extension?"
    type: single
    options:
      - { text: "45 seconds and port 2772", correct: true, explain: "Documented defaults for AWS_APPCONFIG_EXTENSION_POLL_INTERVAL_SECONDS and HTTP_PORT." }
      - { text: "5 minutes and port 8080", correct: false, explain: "Not the defaults." }
      - { text: "1 second and port 443", correct: false, explain: "Not the defaults." }
      - { text: "No polling; push only", correct: false, explain: "The agent polls AppConfig." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions-config.html
  - q: "Which AppConfig profile type fits a JSON document mapping use cases to model IDs and temperature settings?"
    type: single
    options:
      - { text: "Free-form configuration (optionally with a JSON schema validator)", correct: true, explain: "Free-form profiles store arbitrary configuration; validators check syntax and semantics before deployment." }
      - { text: "None; AppConfig only stores booleans", correct: false, explain: "Feature flags can carry attributes, and free-form data is supported." }
      - { text: "AWS Secrets Manager rotation", correct: false, explain: "Secrets rotation is unrelated." }
      - { text: "Bedrock Prompt Management", correct: false, explain: "Manages prompts, not runtime routing config." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
  - q: "Which sources can AppConfig deploy configuration from? Choose TWO."
    type: multi
    options:
      - { text: "AppConfig hosted configuration store", correct: true, explain: "Listed as a source." }
      - { text: "Amazon S3", correct: true, explain: "Listed alongside Secrets Manager and Parameter Store." }
      - { text: "Amazon Kinesis", correct: false, explain: "Not a listed source." }
      - { text: "Amazon Athena", correct: false, explain: "Not a listed source." }
      - { text: "Amazon SQS", correct: false, explain: "Not a listed source." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
---

## 1. What it is and when to use it
AWS AppConfig (a capability of Systems Manager) changes application behavior in production without redeploying code, using feature flags and free-form configuration. For GenAI it is the config plane for dynamic model selection and provider switching (skill 1.2.2): the app reads a model-routing config at runtime, and operators change it through a safe, gradual deployment.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Profile types**: feature flags; free-form configuration. Sources: hosted store, Secrets Manager, Parameter Store, S3.
- **Validators**: syntactic and semantic checks; failed validation rolls the deployment back.
- **Deployment strategy**: type (linear or exponential), step percentage, deployment time (a window, not a timeout), bake time (alarm monitoring after 100%).
- **Predefined**: `AppConfig.Linear20PercentEvery6Minutes` (30 min, recommended), `AppConfig.Canary10Percent20Minutes` (recommended), `AppConfig.AllAtOnce`, `AppConfig.Linear50PercentEvery30Seconds` (testing only).
- **Rollback**: CloudWatch alarm during deployment or bake time triggers automatic rollback; AppConfig needs IAM permission to read alarms.
- **Retrieval**: AppConfig Agent local endpoint (cached); or `StartConfigurationSession` + `GetLatestConfiguration`. Retrieval is metered.
- **Lambda extension defaults**: port 2772, poll interval 45 s, poll timeout 3000 ms, `PREFETCH_LIST` for cold start.
- **Entity-based gradual deployment** (Agent 2.0.136060+): a user/segment keeps the same config version through a rollout. Experimentation (A/B) is also available.
- **Pricing**: pay-as-you-go on configuration retrievals; use the Agent to reduce calls.

## 3. Architecture and integration patterns
- API Gateway -> Lambda (+ AppConfig extension) -> Bedrock; config JSON holds model ID, inference parameters, fallback model, per use case.
- Container hosts (ECS/EKS) use the AppConfig Agent as a sidecar or process.
- CloudWatch alarms on error rate, latency or guardrail interventions gate the rollout.
- Complement with Bedrock inference profiles or cross-Region inference for capacity; AppConfig decides which one to call `[unverified: not in fetched sources]`.

## 4. Exam focus
**Signal keywords -> answer**
- "change model without code change / redeploy", "provider switching" -> AppConfig (with Lambda, API Gateway)
- "gradual rollout, automatic rollback on alarms" -> AppConfig deployment strategy + bake time
- "A/B test two models" -> AppConfig feature flag variants/experimentation

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| AppConfig vs Parameter Store | Safe staged deploys, validators, rollback | Simple key/value, no rollout controls |
| AppConfig vs Lambda env var | No redeploy, gradual | Static value |
| AppConfig vs Secrets Manager | Behavior/config | Credentials and rotation |
| Agent/extension vs direct API | Cost and latency | Unsupported runtime |

**Traps**: deployment time is not a timeout; AppConfig does not route traffic itself (your code reads the config); polling means changes are not instantaneous (default 45 s); retrievals are billed.

## 5. Security, governance, cost, and performance
- IAM fine-grained roles, KMS encryption, CloudTrail audit.
- Validate that a new model ID is allowed (JSON schema or Lambda validator) before deploy.
- Cross-account retrieval through an assumed role (`AWS_APPCONFIG_EXTENSION_ROLE_ARN`).
- Use prefetch to cut cold-start impact; tune poll interval vs cost.

## 6. Diagram
Request path where Lambda resolves the model ID from AppConfig before invoking Bedrock.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html (overview, profiles, safety)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html (strategy settings, bake time)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy-predefined.html (predefined strategies)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html (Lambda extension)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions-config.html (defaults)
