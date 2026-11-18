---
id: svc-amazon-ecs
kind: service
domain: services
title: "Amazon ECS for developers"
tasks: ["3.3"]
skills: []
services: ["Amazon ECS"]
sources:
  - https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html
  - https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-resources.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
diagram:
  nodes:
    - { id: img, label: "Image in ECR", x: 0, y: 0, what: "Container image built by CodeBuild", why: "Referenced by the task definition", tip: "Tags resolve to digests at deploy time by default" }
    - { id: td, label: "Task definition", x: 220, y: 0, what: "Family + revision: containers, cpu/memory, network mode, roles", why: "Immutable blueprint for tasks", tip: "Every change registers a new revision" }
    - { id: svc, label: "ECS service", x: 440, y: 0, what: "Keeps desired task count, integrates with ALB", why: "Rolling update or CodeDeploy blue/green", tip: "minimumHealthyPercent / maximumPercent control the roll" }
    - { id: fg, label: "Fargate / EC2", x: 660, y: 0, what: "Capacity running the tasks", why: "Fargate = serverless launch type", tip: "Fargate requires awsvpc network mode" }
    - { id: cb, label: "Circuit breaker / alarms", x: 440, y: 160, what: "Detect failed deployments", why: "Roll back to previous service revision", tip: "Breaker = tasks can't start; alarms = app metrics" }
  edges:
    - { from: img, to: td, label: "image URI" }
    - { from: td, to: svc, label: "new revision" }
    - { from: svc, to: fg, label: "run tasks" }
    - { from: cb, to: svc, label: "rollback" }
quiz:
  - q: "A Fargate task's container writes to S3 using the AWS SDK and the ECS agent must pull the image from ECR and send logs to CloudWatch. Which roles are involved?"
    type: single
    options:
      - { text: "A task role for the container's S3 calls and a task execution role for the agent's image pull and logging", correct: true, explain: "taskRoleArn holds application permissions; executionRoleArn grants the ECS agent permissions to make AWS API calls on your behalf." }
      - { text: "Only the task role for both purposes", correct: false, explain: "The agent's calls use the execution role." }
      - { text: "Only an instance profile", correct: false, explain: "Fargate has no instance profile." }
      - { text: "A service-linked role for S3 access", correct: false, explain: "Application access to S3 comes from the task role." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html
  - q: "A service has 4 desired tasks with minimumHealthyPercent 50 and maximumPercent 200. During a rolling update, what can the scheduler do?"
    type: single
    options:
      - { text: "Stop up to two tasks and/or start up to four new tasks before stopping old ones", correct: true, explain: "Minimum healthy 50 percent of 4 allows two to be stopped; maximum 200 percent allows four new tasks to start first." }
      - { text: "Only replace one task at a time", correct: false, explain: "The percentages allow more than one." }
      - { text: "Stop all tasks, then start new ones", correct: false, explain: "That would violate minimumHealthyPercent 50." }
      - { text: "Run exactly 4 tasks at all times", correct: false, explain: "The max of 200 percent allows up to 8." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
  - q: "A rolling deployment ships an image that crashes at startup, and tasks keep failing to start. Which feature detects this and returns the service to the previous revision?"
    type: single
    options:
      - { text: "Deployment circuit breaker with rollback enabled", correct: true, explain: "Use the circuit breaker when you want to stop a deployment when tasks can't start; it supports rolling back." }
      - { text: "Increase desired count", correct: false, explain: "That does not diagnose or roll back." }
      - { text: "Task placement strategies", correct: false, explain: "Placement controls where tasks run." }
      - { text: "Service Connect", correct: false, explain: "Service Connect handles service discovery/networking." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
  - q: "Which settings are required for a Fargate task definition? Choose TWO."
    type: multi
    options:
      - { text: "networkMode set to awsvpc", correct: true, explain: "awsvpc network mode is required for tasks hosted on Fargate." }
      - { text: "Task-level cpu and memory using a valid combination", correct: true, explain: "Task-level CPU and memory are required for Fargate and must use valid combinations." }
      - { text: "An EC2 instance profile", correct: false, explain: "Not used for Fargate." }
      - { text: "A host port mapping in the ephemeral range", correct: false, explain: "Host ports in the ephemeral range are reserved for automatic assignment." }
      - { text: "Privileged mode", correct: false, explain: "Not required." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html
  - q: "A team wants a 10% canary release for an ECS service with Application Load Balancer test traffic validation. Which approach is correct?"
    type: single
    options:
      - { text: "Use CodeDeploy blue/green with CodeDeployDefault.ECSCanary10Percent5Minutes and an AppSpec TargetService", correct: true, explain: "ECS canary/linear/all-at-once traffic shifting is provided by CodeDeploy configurations." }
      - { text: "Set maximumPercent to 110", correct: false, explain: "That is a rolling update capacity setting and not traffic splitting." }
      - { text: "Use the rolling update with minimumHealthyPercent 10", correct: false, explain: "It controls task counts, not a traffic percentage." }
      - { text: "Use Beanstalk immutable", correct: false, explain: "That is a Beanstalk policy." }
    source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html
  - q: "Pushing a new image to the same tag (latest) does not change running tasks. What makes tasks pick up the new image?"
    type: single
    options:
      - { text: "Force a new deployment (or register a new task definition revision) so new tasks start and resolve the image digest", correct: true, explain: "ECS resolves tags to digests when a deployment starts and uses them for consistency; forceNewDeployment establishes updated digests." }
      - { text: "Wait; ECS restarts running tasks when ECR changes", correct: false, explain: "Running tasks are not affected." }
      - { text: "Reduce desired count to zero permanently", correct: false, explain: "With zero tasks, digests are not established until another deployment with desired count above zero." }
      - { text: "Change the task role", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
---

## 1. What it is and when to use it
Amazon ECS is AWS's container orchestrator. You describe containers in a **task definition**, run them as one-off **tasks** or long-running **services**, on **Fargate** (serverless) or EC2 capacity. For developers, ECS is the deployment target for container images from ECR, updated by rolling updates or CodeDeploy blue/green, usually through CodePipeline.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Task definition**: `family` (required) with sequential revisions starting at 1; `containerDefinitions` (required; image, ports, env, secrets, logging, `essential`); `taskRoleArn`; `executionRoleArn`; `networkMode` (must be `awsvpc` on Fargate); task-level `cpu` and `memory` (required on Fargate, valid combinations only); `requiresCompatibilities: ["FARGATE"]` validates Fargate rules; `ephemeralStorage` can expand Fargate storage.
- **Roles**: **task role** = permissions for your application code; **task execution role** = permissions for the ECS agent (pull from ECR, send logs, fetch secrets).
- **Service**: keeps desired count; deployment types: rolling update (`ECS`) and blue/green via CodeDeploy.
- **Rolling update parameters**: `minimumHealthyPercent` (rounded up) and `maximumPercent` (rounded down) must leave room to stop/start at least one task, otherwise the deployment can get stuck. Unhealthy tasks are replaced using the same service revision.
- **Failure detection**: deployment circuit breaker (use when tasks cannot start) and CloudWatch alarms (use for application metrics); either can mark the deployment failed and roll back to the previous service revision. Early success criteria can finish a rolling deployment sooner.
- **Image digest resolution**: tags resolve to digests by default (`versionConsistency`); to refresh use `forceNewDeployment`. Requires agent 1.31.0+ on EC2; Fargate Linux platform 1.3.0+.
- **CodeDeploy blue/green**: AppSpec `resources.TargetService` with `TaskDefinition` ARN (revision optional), `LoadBalancerInfo` (ContainerName, ContainerPort), optional `PlatformVersion`, `NetworkConfiguration`, `CapacityProviderStrategy`. Predefined configs: `ECSLinear10PercentEvery1Minutes/3Minutes`, `ECSCanary10Percent5Minutes/15Minutes`, `ECSAllAtOnce` (only AllAtOnce with a Network Load Balancer).
- **CodePipeline** has two ECS deploy providers: "Amazon ECS" (rolling) and "Amazon ECS (Blue/Green)" (CodeDeployToECS).
- Default percent values and task-count quotas `[unverified: not in fetched pages]`. Pricing: Fargate per vCPU and memory per second; EC2 launch type pays for instances `[unverified]`.

## 3. Architecture and integration patterns
- CodePipeline: Source -> CodeBuild (build, push to ECR) -> ECS deploy action (rolling, uses the image definition artifact) or CodeDeploy (blue/green, AppSpec + task definition).
- ALB with two target groups for blue/green; optional test listener for pre-production checks (AfterAllowTestTraffic hook).
- Secrets: reference Secrets Manager/Parameter Store values in the container definition; execution role fetches them.
- Logging with the `awslogs` driver to CloudWatch Logs `[unverified]`.

## 4. Exam focus
**Signal keywords -> answer**
- "task definition", "family:revision" -> ECS blueprint; changes require new revision
- "serverless containers, no instances" -> Fargate launch type
- "agent can't pull image / write logs" -> execution role
- "container needs to call DynamoDB/S3" -> task role
- "stop deployment when tasks keep failing" -> circuit breaker; "stop on error-rate metric" -> CloudWatch alarms
- "gradual traffic shift for ECS" -> CodeDeploy canary/linear
- "same tag, no update" -> force new deployment / new revision with digest

| X vs Y | X | Y |
|---|---|---|
| Task role vs execution role | App permissions | Agent permissions |
| Rolling vs blue/green | In-place task replacement within one service | New task set + traffic shift via CodeDeploy |
| Fargate vs EC2 | No instance management, awsvpc | You manage capacity and AMI |
| Circuit breaker vs alarms | Task launch failure | Metric thresholds |

**Traps**: Fargate needs awsvpc plus task-level cpu/memory; minimum/maximum percent that block any change stall deployments; mutable `latest` tags are risky; NLB limits CodeDeploy to AllAtOnce; rolling updates have no traffic percentage control.

## 5. Security, governance, cost, and performance
- Least-privilege task roles per service; keep secrets out of environment plaintext.
- Use immutable image tags or digests for reproducibility.
- Right-size Fargate cpu/memory; scale tasks with Application Auto Scaling `[unverified]`.
- Tune min/max percent: higher max speeds deploys and costs more temporarily.

## 6. Diagram
ECR image -> task definition revision -> service -> Fargate/EC2 tasks, with circuit breaker or alarms driving rollback.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html (task definition)
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html (rolling update, circuit breaker, digests)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-resources.html (ECS AppSpec)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html (ECS configs)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html (ECS deploy providers)
