---
id: svc-cicd-pipeline
kind: service
domain: services
title: "CI/CD for GenAI: CodePipeline and CodeBuild"
tasks: ["1.2", "2.3", "5.1"]
skills: []
services: ["AWS CodePipeline", "AWS CodeBuild"]
sources:
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback-auto.html
  - https://docs.aws.amazon.com/codebuild/latest/userguide/welcome.html
  - https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - https://docs.aws.amazon.com/codebuild/latest/userguide/test-reporting.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html
quiz:
  - q: "A GenAI team stores prompt templates and agent configs in Git. They want every change built, unit tested, evaluated against a golden prompt set, and promoted to production only if the evaluation score meets a threshold. Which design is most appropriate?"
    type: single
    options:
      - { text: "CodePipeline with a CodeBuild test/build action that runs the evaluation and fails the build below threshold, then a manual approval and deploy stage", correct: true, explain: "CodePipeline models source/build/test/deploy/approval actions; a failing CodeBuild action stops the execution before the deploy stage. The evaluation script itself is your code." }
      - { text: "CodeDeploy alone, with an AppSpec file", correct: false, explain: "CodeDeploy deploys revisions; it does not orchestrate source, build and test stages." }
      - { text: "CodeArtifact only", correct: false, explain: "CodeArtifact is a package repository, not an orchestration or test service." }
      - { text: "A CloudWatch Synthetics canary on the developer laptop", correct: false, explain: "Canaries run in AWS against endpoints after deployment, not as pre-release gates." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - q: "A deploy stage for a GenAI gateway Lambda fails after an update. Operations wants the stage to automatically return to the last known good release without a human. What should be configured?"
    type: single
    options:
      - { text: "Configure the stage for automatic rollback on failure (onFailure result ROLLBACK)", correct: true, explain: "On stage failure the stage rolls back to the most recent successful execution, as long as that execution ran on the current pipeline structure version." }
      - { text: "Disable the inbound transition", correct: false, explain: "That only blocks executions from entering the stage." }
      - { text: "Add a manual approval action", correct: false, explain: "Approval gates promotion; it does not roll back a failure." }
      - { text: "Roll back the source stage", correct: false, explain: "Source stages cannot be rolled back." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback-auto.html
  - q: "After a production deployment, the team wants the stage to be rolled back automatically if a CloudWatch alarm on Bedrock InvocationServerErrors is in ALARM. Which CodePipeline feature expresses this?"
    type: single
    options:
      - { text: "An On Success condition with the CloudWatchAlarm rule and a rollback result", correct: true, explain: "On Success conditions check a successful run (e.g. for alarms in the deployment environment) and can roll the stage back." }
      - { text: "An Entry condition with a deployment-window rule", correct: false, explain: "Entry conditions control whether an execution may enter a stage, before it runs." }
      - { text: "A superseded execution mode", correct: false, explain: "Execution modes decide how concurrent executions are handled." }
      - { text: "A CodeBuild cache key", correct: false, explain: "Caches speed builds; they do not evaluate alarms." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - q: "Which statements about CodeBuild test reporting and buildspec are correct? Choose TWO."
    type: multi
    options:
      - { text: "Test reports can be produced from JUnit XML, Cucumber JSON, NUnit, TestNG or Visual Studio TRX files declared in the reports section", correct: true, explain: "These are the supported test report formats." }
      - { text: "Secrets should be pulled with the parameter-store or secrets-manager env mappings rather than plain env variables", correct: true, explain: "Docs discourage sensitive values in plain-text variables; parameter-store and secrets-manager are the recommended mappings." }
      - { text: "Test reports are retained forever by default", correct: false, explain: "Reports expire after 30 days unless raw data is exported to S3." }
      - { text: "The buildspec phases can be renamed freely", correct: false, explain: "Allowed phase names are install, pre_build, build and post_build." }
      - { text: "A CodeBuild project needs a pre-created report group", correct: false, explain: "CodeBuild creates the report group when you give a name in the buildspec." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/test-reporting.html
  - q: "A build occasionally fails in the install phase because a package mirror is flaky. Which buildspec setting retries just that phase rather than failing immediately?"
    type: single
    options:
      - { text: "on-failure: RETRY-3 (or RETRY-count-regex) on the install phase", correct: true, explain: "phases/*/on-failure accepts ABORT, CONTINUE, RETRY, RETRY-count, RETRY-regex and RETRY-count-regex (not supported for Lambda compute or reserved capacity)." }
      - { text: "finally block on the install phase", correct: false, explain: "finally runs commands after the commands block even on failure, but does not retry the phase." }
      - { text: "Set buildspec version 0.1", correct: false, explain: "Version 0.1 only changes shell behaviour; 0.2 is recommended." }
      - { text: "artifacts discard-paths: yes", correct: false, explain: "That flattens artifact directories." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
---

## 1. What it is and when to use it
**CodePipeline** orchestrates a release as stages of actions (source, build, test, deploy, approval, invoke). **CodeBuild** is the managed build/test runner (pay per build minute, no servers). Together they implement exam-map task 2.3.5: CI/CD for GenAI components with automated tests, security scans, and rollback support, plus quality gates for deployments (5.1.4) and customization/model deployment pipelines (1.2.4). What is *GenAI-specific* is what you test: prompt templates, guardrail configs, agent definitions, IaC for Bedrock resources, and evaluation scores, not the services themselves.

## 2. Key concepts, limits, quotas, pricing dimensions
**CodePipeline**
- Pipeline -> stages -> actions (serial or parallel via `runOrder`). Valid action types: `source`, `build`, `test`, `deploy`, `approval`, `invoke`.
- A stage processes **one execution at a time** (stage lock). Execution modes: SUPERSEDED (default), QUEUED, PARALLEL.
- **Transitions** can be disabled to hold executions before a stage.
- **Conditions** (gates): *Entry* (may we enter), *On Failure* (e.g. roll back), *On Success* (check after success, e.g. CloudWatchAlarm rule, result can be rollback). Rules are preconfigured checks.
- **Stage rollback**: manual or automatic on failure to the most recent successful execution; cannot roll back a source stage; target must have started in the current pipeline structure version; cannot roll back to a rollback execution; uses the target's artifacts and variables. Config key: `onFailure: result: ROLLBACK` (CloudFormation `OnFailure: Result: ROLLBACK`).
- Triggers: CloudWatch Events (recommended for CodeCommit/S3), webhooks (WebhookV2 for Git tags/branch/path/PR filters). Pipelines inactive over 30 days have polling disabled.
- Variables flow between actions; CodeBuild `exported-variables` feed later stages.

**CodeBuild**
- `buildspec.yml` (version 0.2 recommended) in source root or overridden; phases `install`, `pre_build`, `build`, `post_build`; each supports `commands`, `finally`, and `on-failure` (`ABORT | CONTINUE | RETRY | RETRY-count | RETRY-regex | RETRY-count-regex`; not for Lambda compute/reserved capacity).
- `env`: `variables` (plain), `parameter-store`, `secrets-manager`, `exported-variables`. Secret values are masked in logs only when the exact stored value appears.
- **Test reports**: formats JUnit XML (default), Cucumber JSON, NUnit/NUnit3, TestNG, VS TRX; coverage formats Clover, Cobertura, JaCoCo, SimpleCov. Up to five report groups per project; reports expire after 30 days unless exported to S3.
- `cache` keys with fallback keys (up to five); `artifacts` incl. secondary artifacts; batch builds.

**CodeDeploy** (companion): Lambda and ECS blue/green deployments with **canary, linear, all-at-once** traffic shifting; automatic or manual stop and rollback; EC2/on-prem supports in-place or blue/green.

## 3. Architecture and integration patterns
```
Git/S3 source -> CodeBuild (lint, unit tests, secret/dependency scan, prompt-eval suite vs golden set -> JUnit report)
 -> CodeBuild or CloudFormation/CDK deploy to staging (Bedrock guardrail, agent, prompt version, Lambda)
 -> test/invoke action (integration + Synthetics) -> manual approval -> prod deploy (CodeDeploy canary for Lambda)
 -> On Success condition: CloudWatchAlarm rule (Bedrock errors/throttles/latency) -> auto ROLLBACK
```
- Gates: fail build on eval score threshold, hallucination rate, or guardrail test regressions (the thresholds and eval harness are your design; Bedrock Model Evaluations can supply scores, per exam-map 5.1.2).
- Prompt versions: treat templates as code; pipeline publishes a Bedrock Prompt Management version, and rollback redeploys the previous version identifier.
- Secrets: CodeBuild pulls API keys from Secrets Manager/Parameter Store; service role least privilege; build in a VPC for private resources [VPC support exists; details not fetched].
- Observability: CodeBuild logs to CloudWatch Logs; CloudTrail records pipeline API calls.

## 4. Exam focus
Signals: "automated testing before deployment", "quality gate", "security scans", "rollback on failure", "canary", "continuous deployment of prompts/agents", "build and test managed, no servers".

| Need | Pick | Not |
|---|---|---|
| Orchestrate stages, approvals, gates | CodePipeline | CodeBuild alone |
| Compile, run tests, produce reports | CodeBuild | CodePipeline (orchestrator only) |
| Shift Lambda/ECS traffic gradually, auto rollback | CodeDeploy canary/linear | CodeBuild |
| Store internal packages/SDKs | CodeArtifact | S3 ad hoc |
| Declare Bedrock/IAM/infra | CloudFormation/CDK stage | Console clicks |
| Hold before a stage | Disable transition / manual approval | Rollback |

Traps
- Rollback is configured per **stage**; it needs a prior successful execution on the current structure.
- Entry condition vs On Success condition: pre-entry check vs post-run check.
- Source stages cannot be rolled back.
- Test report 30-day expiry.
- CodeBuild is not a deployment service; CodePipeline does not run your tests itself.

## 5. Security, governance, cost, and performance
- Separate roles for pipeline and build; scope CodeBuild service role (`ssm:GetParameters` needed for parameter-store).
- Never store secrets in plain `env.variables`; avoid `CODEBUILD_`-prefixed names.
- Artifact bucket encryption with KMS; cross-account deploy roles for prod.
- Cost: CodeBuild per build minute, so cache dependencies and keep eval sets small in PR builds; run the large evaluation nightly.
- Add static scans (IaC, dependency, secrets) as parallel actions in the build stage.

## 6. Diagram
No diagram: the pipeline flow is shown inline in section 3; each node is a standard service covered on its own pages.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html (service overview)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html (stages, actions, conditions, rules, execution modes)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback.html (rollback considerations)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/stage-rollback-auto.html (automatic rollback config)
- https://docs.aws.amazon.com/codebuild/latest/userguide/welcome.html (CodeBuild overview)
- https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html (buildspec syntax)
- https://docs.aws.amazon.com/codebuild/latest/userguide/test-reporting.html (test report formats and retention)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html (canary/linear/all-at-once, rollback)
