---
id: svc-aws-codepipeline
kind: service
domain: services
title: "AWS CodePipeline for developers"
tasks: ["3.3"]
skills: []
services: ["AWS CodePipeline"]
sources:
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/pipeline-types-planning.html
diagram:
  nodes:
    - { id: trig, label: "Trigger", x: 0, y: 0, what: "Push/PR/tag via connection or webhook, EventBridge (CodeCommit/S3), or manual start", why: "Starts an execution for one source revision", tip: "Git tag triggers need a V2 pipeline" }
    - { id: src, label: "Source stage", x: 220, y: 0, what: "S3, ECR, CodeCommit, or CodeStarSourceConnection (GitHub/GitLab/Bitbucket)", why: "Produces the source artifact", tip: "Artifacts move through the pipeline artifact store" }
    - { id: build, label: "Build/Test stage", x: 440, y: 0, what: "CodeBuild (also Device Farm, Jenkins, Commands action in V2)", why: "Compile, test, package", tip: "Output artifact feeds deploy actions" }
    - { id: appr, label: "Approval", x: 660, y: 0, what: "Manual approval with SNS notification", why: "Human gate between environments", tip: "Fails if not answered within 7 days" }
    - { id: dep, label: "Deploy stage", x: 880, y: 0, what: "CodeDeploy, CloudFormation, ECS, ECS (Blue/Green), Beanstalk, S3, AppConfig, EKS", why: "Release to dev, test, prod stages", tip: "A stage handles one execution at a time (locked)" }
  edges:
    - { from: trig, to: src, label: "start" }
    - { from: src, to: build, label: "source artifact" }
    - { from: build, to: appr, label: "build artifact" }
    - { from: appr, to: dep, label: "approved" }
quiz:
  - q: "A pipeline must start only when a Git tag matching v* is pushed to a GitHub repository connected through CodeConnections. What is required?"
    type: single
    options:
      - { text: "A V2 type pipeline with a trigger that filters on Git tags", correct: true, explain: "Triggers and filtering on Git tags, pull requests, branches, or file paths are supported only in V2 pipelines." }
      - { text: "A V1 pipeline with a polling source", correct: false, explain: "V1 does not support Git tag filtering." }
      - { text: "A CodeBuild project with a webhook only", correct: false, explain: "That starts builds, not pipeline executions." }
      - { text: "An S3 source with versioning", correct: false, explain: "S3 source revisions are object versions, not Git tags." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/pipeline-types-planning.html
  - q: "Two commits are pushed in quick succession. The first execution is waiting to enter a stage that is busy. In the default execution mode, what happens to it?"
    type: single
    options:
      - { text: "It is superseded by the newer execution and stops with status SUPERSEDED", correct: true, explain: "SUPERSEDED is the default mode: a newer execution can replace one waiting for a locked stage, and a superseded execution cannot be retried." }
      - { text: "Both run in parallel through the same stage", correct: false, explain: "A stage processes one execution at a time; PARALLEL mode is a separate V2 option." }
      - { text: "It is queued and runs next", correct: false, explain: "That is QUEUED mode, V2 only and not the default." }
      - { text: "It fails immediately", correct: false, explain: "It is superseded, not failed." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - q: "A release manager must approve before production deployment, and nobody responds for eight days. What is the result?"
    type: single
    options:
      - { text: "The approval action is treated as failed and the pipeline execution does not continue", correct: true, explain: "No response within seven days equals an action failure." }
      - { text: "The pipeline auto-approves", correct: false, explain: "There is no auto-approval." }
      - { text: "The stage transition re-enables itself", correct: false, explain: "Transitions are controlled separately." }
      - { text: "The pipeline restarts from the source", correct: false, explain: "It stops; you must start a new run." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html
  - q: "Which TWO statements about CodePipeline actions are correct? Choose TWO."
    type: multi
    options:
      - { text: "Valid action types are source, build, test, deploy, approval, and invoke", correct: true, explain: "Documented in the concepts page." }
      - { text: "Actions in a stage can run in series or in parallel using runOrder", correct: true, explain: "runOrder controls serial and parallel actions." }
      - { text: "Approval actions can be created only through the console", correct: false, explain: "They can be added with the CLI or console." }
      - { text: "Deploy actions only support CodeDeploy", correct: false, explain: "Providers include CloudFormation, ECS, Beanstalk, S3, AppConfig, EKS and more." }
      - { text: "Artifacts are passed directly between actions without a store", correct: false, explain: "Actions pass output through the pipeline artifact bucket." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - q: "The team wants to block promotion to production while a staging bug is investigated, without deleting the pipeline. What feature does this?"
    type: single
    options:
      - { text: "Disable the stage's inbound transition", correct: true, explain: "Disabling the transition keeps executions from entering the stage; newer executions supersede waiting ones until re-enabled." }
      - { text: "Delete the deploy action", correct: false, explain: "Destructive and unnecessary." }
      - { text: "Switch the pipeline to PARALLEL mode", correct: false, explain: "That does not block promotion." }
      - { text: "Reduce the SNS topic subscribers", correct: false, explain: "Notifications do not block stages." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
  - q: "A V2 pipeline's production deploy stage fails alarms check after deployment. Which V2-only capability can automatically revert the stage to a previous successful execution?"
    type: single
    options:
      - { text: "Stage rollback with an on-failure or on-success condition rule", correct: true, explain: "Conditions can roll back a failed stage or roll back a successful stage when a rule such as CloudWatchAlarm finds alarms." }
      - { text: "Setting runOrder to 1", correct: false, explain: "runOrder controls action sequencing." }
      - { text: "Pipeline variable overrides", correct: false, explain: "Variables configure actions at runtime." }
      - { text: "Switching the source to S3", correct: false, explain: "Source type is unrelated to rollback." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html
---

## 1. What it is and when to use it
CodePipeline is the continuous delivery orchestrator: it models a release process as stages of actions and moves a source revision through them (build, test, approve, deploy to multiple environments). It does not build or deploy itself; it calls CodeBuild, CodeDeploy, CloudFormation, ECS, Beanstalk and others. Use it to automate source-to-production with gates and visibility.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Hierarchy**: pipeline > stages > actions. Stage = logical environment/isolation; actions run serial or parallel (`runOrder`). **Transition** = movement to the next stage; can be disabled/enabled.
- **Action types**: `source`, `build`, `test`, `deploy`, `approval`, `invoke` (plus Compute/Commands in V2). Owners: AWS, ThirdParty, Custom.
- **Providers (examples)**: Source S3, ECR, CodeCommit, CodeStarSourceConnection (Bitbucket, GitHub, GitHub Enterprise Server, GitLab); Build/Test CodeBuild, Jenkins, Device Farm; Deploy CloudFormation, CodeDeploy, ECS, ECS (Blue/Green), Elastic Beanstalk, S3, AppConfig, Service Catalog, EKS (V2), EC2 (V2); Invoke Lambda, Step Functions.
- **Artifacts**: input/output collections handed between actions via the pipeline artifact store.
- **Executions**: each has an ID; statuses InProgress, Stopping, Stopped, Succeeded, Superseded, Failed. A stage handles **one execution at a time** (locked). Modes: **SUPERSEDED (default)**, QUEUED, PARALLEL (last two V2). Stop and wait vs stop and abandon. Failed executions can be retried unless superseded.
- **Triggers**: manual; EventBridge (recommended for CodeCommit/S3); webhooks/connections for third-party Git. V2 trigger filters on push (branches, Git tags, file paths) and pull request (opened/updated/closed, branches, paths). Pipelines inactive over 30 days have polling disabled.
- **Source revision** = commit (Git) or object version (S3). V2 supports source revision overrides.
- **V1 vs V2**: V2 adds pipeline-level variables, QUEUED/PARALLEL modes, stage rollback, stage conditions, Git tag/PR triggers, Commands action, automatic stage retry; V1 does not.
- **Variables**: pipeline-level (V2) and action-emitted (for example CodeBuild exported variables).
- **Conditions**: entry, on-failure, on-success with rules (for example CloudWatchAlarm); results include fail or roll back.
- **Manual approval**: optional SNS topic (same Region), review URL, comments; reject or no response in **7 days** = failed.
- Pricing: V2 charges per action execution minute; V1 per active pipeline `[unverified: pricing page not fetched; the doc's cost script uses $0.002 per minute as an example]`.

## 3. Architecture and integration patterns
- **Multi-environment**: Source -> Build -> Deploy-Dev -> Test (CodeBuild test actions) -> Approval -> Deploy-Prod.
- **Cross-service**: CloudFormation deploy action (change set create/execute), CodeDeploy for blue/green, ECS standard action for rolling update, Beanstalk deploy.
- **Notifications and monitoring**: pipeline events through EventBridge/notifications to SNS `[unverified]`.
- **Invoke** actions call Lambda or Step Functions for custom checks or post-deployment validation.

## 4. Exam focus
**Signal keywords -> answer**
- "orchestrate", "stages", "multiple environments" -> CodePipeline
- "start on Git tag / PR / file path filter" -> V2 triggers
- "human sign-off", "notify approvers" -> manual approval + SNS
- "latest commit should win while stage busy" -> SUPERSEDED (default)
- "process every commit in order" -> QUEUED (V2)
- "run custom code/test in pipeline" -> Lambda invoke action, CodeBuild action
- "revert stage to last good execution" -> V2 stage rollback

| X vs Y | X | Y |
|---|---|---|
| CodePipeline vs CodeBuild | Orchestrates | Executes build commands |
| CodePipeline vs CodeDeploy | Whole workflow | One deployment on a platform |
| V1 vs V2 | Standard, polling/events | Variables, tags, queued/parallel, rollback |
| Disable transition vs stop execution | Blocks entry to a stage | Halts an in-flight run |

**Traps**: only one execution occupies a stage; superseded executions cannot be retried; approval timeout is 7 days; SNS topic must be in the pipeline's Region; webhook/connection for GitHub, EventBridge for CodeCommit/S3; polling stops after 30 inactive days.

## 5. Security, governance, cost, and performance
- Pipeline service role with least privilege; separate roles per action where possible.
- IAM permissions to approve/reject limited to release managers; reviewer identity is logged.
- Artifact store S3 bucket encrypted; cross-Region pipelines need per-Region buckets `[unverified]`.
- Cost control: prune unused pipelines, avoid long-running actions, use CodeBuild caching.

## 6. Diagram
Trigger -> source stage -> build/test stage -> approval -> deploy stage.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/codepipeline/latest/userguide/concepts.html (concepts, execution modes, triggers)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html (providers)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html (manual approval)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/pipeline-types-planning.html (V1 vs V2)
