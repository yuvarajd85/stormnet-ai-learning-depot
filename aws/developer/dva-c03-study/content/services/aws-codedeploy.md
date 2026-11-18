---
id: svc-aws-codedeploy
kind: service
domain: services
title: "AWS CodeDeploy for developers"
tasks: ["3.3"]
skills: []
services: ["AWS CodeDeploy"]
sources:
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-resources.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/deployments-rollback-and-redeploy.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html
diagram:
  nodes:
    - { id: rev, label: "Revision + AppSpec", x: 0, y: 0, what: "Bundle in S3/GitHub containing appspec.yml (EC2) or AppSpec for Lambda/ECS", why: "Describes what to deploy and which hooks to run", tip: "AppSpec version is always 0.0" }
    - { id: dg, label: "Deployment group", x: 220, y: 0, what: "Targets, deployment config, alarms, auto rollback, load balancer", why: "Where and how to deploy", tip: "Rollback and alarm settings live here (overridable per deployment)" }
    - { id: cfg, label: "Deployment configuration", x: 440, y: 0, what: "Predefined or custom: OneAtATime, HalfAtATime, AllAtOnce, canary, linear", why: "Controls pace and success criteria", tip: "Default for EC2 is CodeDeployDefault.OneAtATime" }
    - { id: hooks, label: "Lifecycle hooks", x: 660, y: 0, what: "Scripts (EC2) or Lambda functions (Lambda/ECS)", why: "Validate and prepare at defined events", tip: "Hook Lambda must report Succeeded/Failed within 1 hour" }
    - { id: target, label: "EC2 / Lambda / ECS", x: 880, y: 0, what: "Compute platform receiving the revision", why: "Runs new version", tip: "EC2 needs the CodeDeploy agent" }
    - { id: alarm, label: "Alarms / failure", x: 440, y: 160, what: "CloudWatch alarm or failed deployment", why: "Triggers automatic rollback", tip: "Rollback is a new deployment of last good revision" }
  edges:
    - { from: rev, to: dg, label: "create deployment" }
    - { from: dg, to: cfg, label: "uses" }
    - { from: cfg, to: hooks, label: "runs" }
    - { from: hooks, to: target, label: "deploy" }
    - { from: alarm, to: dg, label: "rollback" }
quiz:
  - q: "A Lambda function is deployed with CodeDeploy and the team wants 10% of traffic on the new version for 10 minutes, then the remainder. Which predefined configuration matches?"
    type: single
    options:
      - { text: "CodeDeployDefault.LambdaCanary10Percent10Minutes", correct: true, explain: "Canary shifts 10 percent first and the remaining 90 percent after the interval." }
      - { text: "CodeDeployDefault.LambdaLinear10PercentEvery10Minutes", correct: false, explain: "Linear shifts 10 percent every 10 minutes until complete, which takes about 100 minutes." }
      - { text: "CodeDeployDefault.HalfAtATime", correct: false, explain: "That is an EC2/on-premises configuration." }
      - { text: "CodeDeployDefault.LambdaAllAtOnce", correct: false, explain: "All traffic moves immediately." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html
  - q: "An EC2 in-place deployment must create a backup before new files are copied and configure permissions after copy. Which hooks should the scripts attach to?"
    type: single
    options:
      - { text: "BeforeInstall for the backup and AfterInstall for configuration", correct: true, explain: "BeforeInstall handles preinstall tasks such as backups; AfterInstall handles configuration and file permissions." }
      - { text: "Install for both", correct: false, explain: "Install is reserved for the agent and cannot run scripts." }
      - { text: "DownloadBundle and Install", correct: false, explain: "Both are reserved agent events." }
      - { text: "ValidateService for both", correct: false, explain: "ValidateService is the last event and verifies the deployment." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html
  - q: "A deployment fails and automatic rollback is enabled. What does CodeDeploy do?"
    type: single
    options:
      - { text: "Creates a new deployment, with a new ID, that redeploys the last known good revision", correct: true, explain: "Rolled-back deployments are technically new deployments rather than restored versions." }
      - { text: "Reverts the original deployment ID to its earlier state", correct: false, explain: "CodeDeploy does not restore the old deployment." }
      - { text: "Undoes changes made by hook scripts", correct: false, explain: "CodeDeploy does not revert actions taken by scripts; only files from the last install are removed via the cleanup file." }
      - { text: "Deletes the deployment group", correct: false, explain: "The deployment group is unaffected." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployments-rollback-and-redeploy.html
  - q: "For an Amazon ECS blue/green deployment, which AppSpec properties are REQUIRED in the resources section? Choose TWO."
    type: multi
    options:
      - { text: "TaskDefinition (ARN of the task definition to deploy)", correct: true, explain: "TaskDefinition is required; the revision part is optional and defaults to the latest ACTIVE revision." }
      - { text: "LoadBalancerInfo with ContainerName and ContainerPort", correct: true, explain: "Container name and port tell CodeDeploy where to route traffic." }
      - { text: "CapacityProviderStrategy", correct: false, explain: "Optional." }
      - { text: "PlatformVersion", correct: false, explain: "Optional; LATEST is used by default." }
      - { text: "os: linux", correct: false, explain: "The os section is for EC2/on-premises AppSpec files." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-resources.html
  - q: "A hook script for ApplicationStop does not run on a brand-new instance. Why?"
    type: single
    options:
      - { text: "No AppSpec file exists on the instance before the first deployment, and ApplicationStop uses the previous successful revision's AppSpec and scripts", correct: true, explain: "ApplicationStop does not run on the first deployment to an instance." }
      - { text: "ApplicationStop is only for Lambda deployments", correct: false, explain: "It is an EC2/on-premises hook." }
      - { text: "The hook timed out at 60 seconds", correct: false, explain: "Hook timeout defaults to 3600 seconds." }
      - { text: "ApplicationStop is reserved for the agent", correct: false, explain: "DownloadBundle, Install, BlockTraffic and AllowTraffic are reserved, not ApplicationStop." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html
  - q: "A team must keep at least half of its instances serving traffic while updating a fleet in place, with no custom configuration. Which predefined configuration fits, and what is the behavior with nine instances?"
    type: single
    options:
      - { text: "CodeDeployDefault.HalfAtATime, deploying to up to four instances at a time", correct: true, explain: "Fractions are rounded down for concurrency; overall success needs at least half (rounded up, five) to succeed." }
      - { text: "CodeDeployDefault.AllAtOnce, deploying to nine at once", correct: false, explain: "That risks full outage." }
      - { text: "CodeDeployDefault.OneAtATime, deploying to half", correct: false, explain: "OneAtATime deploys to one instance at a time." }
      - { text: "CodeDeployDefault.ECSCanary10Percent5Minutes", correct: false, explain: "That configuration is for ECS traffic shifting." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html
---

## 1. What it is and when to use it
CodeDeploy automates application deployments to **EC2/on-premises instances, Lambda functions, and Amazon ECS services**. You provide a revision plus an AppSpec file; CodeDeploy runs lifecycle hooks, controls pace via a deployment configuration, shifts traffic, monitors alarms, and rolls back. Use it when you need controlled releases (in-place, blue/green, canary, linear) rather than just updating a stack. (Elastic Beanstalk and CloudFormation have their own mechanisms.)

## 2. Key concepts, limits, quotas, pricing dimensions
- **Application** > **deployment group** (targets, config, alarms, rollback, LB) > **deployment** of a **revision**.
- **AppSpec** `version: 0.0` always. EC2: `os` (linux/windows), `files` (source/destination copied at Install), `permissions` (Linux only), `hooks` (scripts: `location`, `timeout` default and max 3600 s, `runas`). Lambda/ECS: `resources` + `hooks` (Lambda function names).
- **EC2 lifecycle**: ApplicationStop -> DownloadBundle* -> BeforeInstall -> Install* -> AfterInstall -> ApplicationStart -> ValidateService. With a load balancer add BeforeBlockTraffic, BlockTraffic*, AfterBlockTraffic, BeforeAllowTraffic, AllowTraffic*, AfterAllowTraffic (*agent-reserved). ApplicationStop runs the previous revision's scripts and is skipped on first deployment. Hook env vars: `APPLICATION_NAME`, `DEPLOYMENT_ID`, `DEPLOYMENT_GROUP_NAME`, `DEPLOYMENT_GROUP_ID`, `LIFECYCLE_EVENT`.
- **Lambda lifecycle**: BeforeAllowTraffic, AfterAllowTraffic. Resources: `name`, `alias`, `currentversion`, `targetversion`.
- **ECS lifecycle**: BeforeInstall, AfterInstall, AfterAllowTestTraffic, BeforeAllowTraffic, AfterAllowTraffic (rollback possible from AfterInstall on; not at BeforeInstall). ECS resources: `TargetService` with `TaskDefinition`, `LoadBalancerInfo` (container, port), optional `PlatformVersion`, `NetworkConfiguration` (all or none), `CapacityProviderStrategy`.
- **Hook functions** call `PutLifecycleEventHookExecutionStatus` (Succeeded/Failed); no answer in 1 hour = failed.
- **Deployment configurations**:
  - EC2: `CodeDeployDefault.AllAtOnce`, `HalfAtATime`, `OneAtATime` (default if none specified); custom with minimum healthy hosts (and per-zone for custom only).
  - Lambda: `LambdaCanary10Percent5Minutes/10/15/30`, `LambdaLinear10PercentEvery1Minute/2/3/10Minutes`, `LambdaAllAtOnce`.
  - ECS: `ECSLinear10PercentEvery1Minutes/3Minutes`, `ECSCanary10Percent5Minutes/15Minutes`, `ECSAllAtOnce` (Network Load Balancer supports only ECSAllAtOnce).
  - Custom canary/linear configs for Lambda and ECS (not for CloudFormation-managed ECS blue/green).
- **Deployment types (EC2)**: in-place (instances taken out and updated) or blue/green (replacement instances, reroute traffic).
- **Rollback**: automatic on deployment failure or alarm threshold, configured per deployment group and overridable per deployment; manual = redeploy an earlier revision. Always a new deployment. For files not from a prior deployment you choose fail, overwrite, or retain at deploy time.
- Pricing: no extra charge for EC2/Lambda/ECS deployments `[unverified: pricing page not fetched]`.

## 3. Architecture and integration patterns
- CodePipeline deploy action (provider CodeDeploy, or "Amazon ECS (Blue/Green)" which is CodeDeployToECS) is the usual trigger.
- SAM: `AutoPublishAlias` + `DeploymentPreference` generate the CodeDeploy application and shift alias traffic; `Alarms` and `Hooks` (PreTraffic/PostTraffic) map to CodeDeploy alarms and BeforeAllowTraffic/AfterAllowTraffic. A first gradual deploy needs an earlier version, so deploy the alias first.
- ECS blue/green: replacement task set behind a second target group; optional test listener for `AfterAllowTestTraffic` checks, then production listener swap.
- EC2: instances need the CodeDeploy agent and an instance profile; integrates with Auto Scaling groups and ELB.

## 4. Exam focus
**Signal keywords -> answer**
- "appspec.yml", "ApplicationStop/ValidateService" -> EC2 in-place
- "BeforeAllowTraffic" with Lambda function names -> Lambda/ECS hooks
- "10 percent then rest in 5 minutes" -> canary; "10 percent every N minutes" -> linear
- "roll back on CloudWatch alarm" -> deployment group alarms + automatic rollback
- "test listener" -> ECS blue/green `AfterAllowTestTraffic`
- "keep at least half healthy" -> HalfAtATime or custom minimum healthy hosts

| X vs Y | X | Y |
|---|---|---|
| Canary vs linear | Two steps (10% then rest) | Equal increments each interval |
| In-place vs blue/green (EC2) | Same fleet, reduced capacity | New fleet, instant reroute and rollback |
| EC2 hooks vs ECS/Lambda hooks | Scripts with location/timeout/runas | Lambda function names |
| Automatic vs manual rollback | Failure or alarm triggers | You redeploy a prior revision |

**Traps**: rollback creates a new deployment ID; scripts' side effects are not undone; DownloadBundle/Install/BlockTraffic/AllowTraffic cannot run scripts; `files` and `permissions` are EC2 only; the zonal minimum-healthy feature exists only in custom configs; hook Lambda must call back; HalfAtATime across multiple ASGs can succeed with only one ASG updated.

## 5. Security, governance, cost, and performance
- CodeDeploy service role for the deployment group; instance profile for EC2 (S3 read of revisions).
- Use alarms on error rate/latency during canary windows; send SNS notifications for rollbacks.
- Longer canary intervals reduce risk but slow releases; EC2 HalfAtATime balances speed and capacity.
- `runas` cannot impersonate users needing passwords.

## 6. Diagram
Revision and AppSpec go to a deployment group that applies a deployment configuration, runs hooks, and deploys; alarms or failure trigger rollback.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure.html (AppSpec structure)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html (hooks)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-resources.html (Lambda/ECS resources)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html (configs)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/deployments-rollback-and-redeploy.html (rollback)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html (SAM + CodeDeploy)
