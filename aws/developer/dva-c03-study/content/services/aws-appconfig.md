---
id: svc-aws-appconfig
kind: service
domain: services
title: "AWS AppConfig for developers"
tasks: ["3.1", "3.3", "4.3"]
skills: []
services: ["AWS AppConfig"]
sources:
  - https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-validators.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-feature-flags.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-deploying.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html
  - https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions-config.html
  - https://docs.aws.amazon.com/general/latest/gr/appconfig.html
diagram:
  nodes:
    - { id: author, label: "Configuration profile", x: 0, y: 0, what: "Feature flags or free-form config with optional validators", why: "Defines where config lives and how it is checked", tip: "Up to two validators: JSON Schema or Lambda" }
    - { id: strat, label: "Deployment strategy", x: 220, y: 0, what: "Linear or exponential rollout with deployment time and bake time", why: "Limits blast radius of a bad value", tip: "Bake time monitors CloudWatch alarms after 100%" }
    - { id: env, label: "Environment", x: 440, y: 0, what: "Logical deployment group (dev, prod) with CloudWatch alarm monitors", why: "Targets for deployment", tip: "One deployment at a time per environment" }
    - { id: agent, label: "AppConfig Agent / Lambda extension", x: 660, y: -80, what: "Local cache and HTTP endpoint (port 2772) for config", why: "Avoids per-request API calls", tip: "Add as a Lambda layer; poll interval is configurable" }
    - { id: app, label: "Application", x: 880, y: 0, what: "Reads flags and config at runtime", why: "Behaviour changes without redeploy", tip: "Rollback is automatic when an alarm fires" }
  edges:
    - { from: author, to: strat, label: "StartDeployment" }
    - { from: strat, to: env, label: "gradual rollout" }
    - { from: env, to: agent, label: "config version" }
    - { from: agent, to: app, label: "localhost:2772" }
quiz:
  - q: "A team wants to enable a new checkout feature for 10 percent of users, increase gradually over two hours, and automatically revert if the error-rate alarm fires, all without redeploying code. Which service fits?"
    type: single
    options:
      - { text: "AWS AppConfig feature flags with a gradual deployment strategy and a CloudWatch alarm monitor", correct: true, explain: "AppConfig releases flags gradually and rolls back automatically when a configured CloudWatch alarm fires during the deployment or bake time." }
      - { text: "Lambda environment variables updated by a script", correct: false, explain: "Changing env vars creates a new configuration with no gradual rollout or automatic rollback." }
      - { text: "SSM Parameter Store standard parameter", correct: false, explain: "Parameter Store stores values but has no deployment strategies or validators." }
      - { text: "API Gateway stage variables", correct: false, explain: "They are per-stage static values, not gradual rollout." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html
  - q: "A configuration JSON must be checked so that a numeric 'maxConnections' stays between 1 and 100 before any host receives it. What should be configured?"
    type: single
    options:
      - { text: "A JSON Schema validator (or Lambda validator) on the configuration profile", correct: true, explain: "Validators check configuration is syntactically and semantically correct; a failed validation stops the deployment." }
      - { text: "A bake time of 100 minutes", correct: false, explain: "Bake time monitors alarms after rollout; it does not validate content." }
      - { text: "A CloudWatch Logs metric filter", correct: false, explain: "Detects problems after the fact." }
      - { text: "AWS KMS key policy", correct: false, explain: "Encryption, not validation." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-validators.html
  - q: "A Lambda function reads AppConfig data on every invocation by calling the AppConfig API, causing latency and cost. What is the recommended improvement?"
    type: single
    options:
      - { text: "Add the AWS AppConfig Agent Lambda extension as a layer and read from its local HTTP endpoint", correct: true, explain: "The extension caches and polls in the background, lowering API calls and function duration; the default local port is 2772." }
      - { text: "Increase function memory only", correct: false, explain: "Does not remove the API calls." }
      - { text: "Move config into the deployment package", correct: false, explain: "Defeats dynamic configuration." }
      - { text: "Store config in an environment variable", correct: false, explain: "Requires a function update to change." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html
  - q: "Which are valid configuration data sources or features of AppConfig? Choose TWO."
    type: multi
    options:
      - { text: "Hosted configuration store, with feature flags stored in it", correct: true, explain: "Feature flag profiles are stored in the AppConfig hosted configuration store." }
      - { text: "Deploying configuration sourced from Secrets Manager, Parameter Store or Amazon S3", correct: true, explain: "AppConfig can deploy configuration from the hosted store, Secrets Manager, Parameter Store or S3." }
      - { text: "Up to ten validators per profile", correct: false, explain: "A profile supports up to two validators." }
      - { text: "Deploying two configurations at once to the same environment", correct: false, explain: "Only one configuration can be deployed at a time to an environment." }
      - { text: "Automatic encryption-free storage of secrets in the profile", correct: false, explain: "Use Secrets Manager as source; secrets need KmsKeyIdentifier handling with customer managed keys." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html
  - q: "A deployment strategy rolls out 20 percent more targets every step over a 10 hour deployment time. Which type is this, and what does bake time do?"
    type: single
    options:
      - { text: "Linear; bake time keeps monitoring CloudWatch alarms after 100 percent and rolls back if one fires", correct: true, explain: "Linear deploys by evenly distributed increments of the growth factor; bake time is the monitoring window after reaching all targets." }
      - { text: "Exponential; bake time delays the start of the deployment", correct: false, explain: "Exponential uses G*(2^N); bake time is after, not before." }
      - { text: "All-at-once; bake time is the validator timeout", correct: false, explain: "All-at-once has no increments; validator Lambda timeout is 15 seconds." }
      - { text: "Canary; bake time encrypts the data", correct: false, explain: "Not an AppConfig type." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html
  - q: "A Lambda-based validator is attached to an AppConfig profile. What happens if the validator function throws an exception?"
    type: single
    options:
      - { text: "AppConfig sees the X-Amz-Function-Error header and treats validation as failed, so the configuration is not deployed", correct: true, explain: "Lambda validators signal failure by throwing; AppConfig verifies the error header. Run time is limited to 15 seconds." }
      - { text: "AppConfig ignores the error and deploys", correct: false, explain: "Failed validation blocks deployment." }
      - { text: "The Lambda is retried forever", correct: false, explain: "There is a 15 second limit." }
      - { text: "Only a CloudWatch alarm is created", correct: false, explain: "Validation failure stops the deployment." }
    source: https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-validators.html
---

## 1. What it is and when to use it
AWS AppConfig (a capability of AWS Systems Manager) lets you change application behaviour in production without redeploying code. It manages feature flags and free-form configuration, validates them before delivery, rolls them out gradually and rolls back automatically when CloudWatch alarms fire. Use it for feature toggles, allow/block lists, throttling limits, logging levels and A/B experiments.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Hierarchy**: application (logical container) -> environments (deployment targets, can have CloudWatch alarm monitors) -> configuration profiles (source URI + type) -> deployments (profile version + environment + strategy).
- **Profile types**: *feature flags* (stored in the hosted configuration store, with attributes and constraints; multi-variant flags supported; "enabled" is reserved) and *free-form* (hosted store, Secrets Manager, Parameter Store, S3, SSM documents).
- **Validators**: up to two per profile; JSON Schema (free-form only; feature flags are validated automatically) or Lambda (feature flags and free-form). Lambda validator runs at StartDeployment and ValidateConfigurationActivity, limited to 15 seconds; failure = thrown exception.
- **Deployment strategy**: deployment type (Linear or Exponential `G*(2^N)`), step percentage (growth factor), deployment time (window, not timeout), bake time (monitor alarms after 100%, rollback on alarm). Predefined strategies exist or create your own; entity-based gradual deployments keep a user on the same version (Agent 2.0.136060+).
- **Limits** (General Reference): hosted configuration size limit 2,048 KB default (adjustable up to 4,000 KB per version); deployment size limit 2,048 KB default (4,000 KB maximum). One deployment at a time per environment (different environments in parallel).
- **Encryption**: customer-managed key sources (Secrets Manager, S3, SecureString) need `KmsKeyIdentifier` on deploy and `kms:GenerateDataKey`.
- **Pricing dimensions**: configuration requests and configuration received `[unverified exact rates]`; no extra cost for hosted configuration storage.

## 3. Architecture and integration patterns
- **Lambda**: AppConfig Agent Lambda extension (layer) caches config and exposes `http://localhost:2772`; env vars include `AWS_APPCONFIG_EXTENSION_POLL_INTERVAL_SECONDS`, `AWS_APPCONFIG_EXTENSION_PREFETCH_LIST`, `AWS_APPCONFIG_EXTENSION_HTTP_PORT` (default 2772) and `AWS_APPCONFIG_EXTENSION_ROLE_ARN` for cross-account.
- **EC2 / ECS / EKS**: run AppConfig Agent as a sidecar/daemon; SDK path uses `StartConfigurationSession` and `GetLatestConfiguration` (data plane `appconfigdata`).
- **CodePipeline/CodeDeploy**: pipeline stage can deploy config; combine flags with canary code deployments (decouple deploy from release, trunk-based development).
- **Do not confuse** with SAM/CodeDeploy gradual deployments (Canary10Percent10Minutes etc.), which shift Lambda alias traffic; AppConfig strategies roll out configuration data.

## 4. Exam focus
**Signal keywords -> answer**
- "feature flag", "toggle without redeploy", "gradual rollout of configuration" -> AppConfig
- "validate config before it reaches the app" -> validators (JSON Schema / Lambda)
- "roll back configuration automatically on alarm" -> deployment strategy bake time + CloudWatch alarm monitor
- "reduce AppConfig API calls in Lambda" -> AppConfig Agent Lambda extension
- "same user keeps same flag value during rollout" -> entity-based deployment

**X vs Y**
| Need | AppConfig | Parameter Store | Secrets Manager |
|---|---|---|---|
| Gradual rollout | yes | no | no |
| Validators | yes | no | no |
| Secrets with rotation | no | SecureString only | yes |
| Auto rollback on alarm | yes | no | no |
| Plain hierarchical config | possible | yes (cheap) | no |

**Traps**
- Deployment time is a window, not a timeout.
- Linear vs exponential: exponential doubles steps (2%, 4%, 8%).
- Validators run before deployment; alarms (bake time) after.
- Only one deployment at a time per environment.
- AppConfig stores references to Secrets Manager/SSM; it is not a secrets rotator.

## 5. Security, governance, cost, and performance
- IAM fine-grained roles for configuration authors vs consumers; KMS encryption; CloudTrail for audit.
- Permissions for CloudWatch alarm-based rollback must be configured (service role).
- Use the Agent cache with a sensible poll interval to cut cost and latency.
- Keep configs under the size limits; split into several profiles.

## 6. Diagram
Profile with validators goes through a deployment strategy to an environment, the Agent/extension caches it locally, and the application reads from localhost:2772.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html (overview, sources)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-deployment-strategy.html (strategies, bake time)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-validators.html (validators)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-configuration-and-profile-feature-flags.html (feature flags)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-deploying.html (deploy, KmsKeyIdentifier)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions.html (Lambda extension)
- https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-lambda-extensions-config.html (env vars, port 2772)
- https://docs.aws.amazon.com/general/latest/gr/appconfig.html (quotas)
