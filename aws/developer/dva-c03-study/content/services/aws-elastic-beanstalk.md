---
id: svc-aws-elastic-beanstalk
kind: service
domain: services
title: "AWS Elastic Beanstalk for developers"
tasks: ["3.3"]
skills: []
services: ["AWS Elastic Beanstalk"]
sources:
  - https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
  - https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/ebextensions.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
diagram:
  nodes:
    - { id: bundle, label: "Source bundle", x: 0, y: 0, what: "Zipped app code with .ebextensions/*.config at the root", why: "An application version is an updated source bundle", tip: "The .ebextensions folder name starts with a dot; make sure it is zipped" }
    - { id: app, label: "Application version", x: 220, y: 0, what: "Labeled, deployable version of your code", why: "Deploy or redeploy any version to a compatible environment", tip: "Old versions can be redeployed" }
    - { id: env, label: "Environment", x: 440, y: 0, what: "ELB + Auto Scaling group + EC2 (or single instance)", why: "Runs the application", tip: "Rolling and Immutable apply to load-balanced; single-instance supports all-at-once and immutable" }
    - { id: pol, label: "Deployment policy", x: 660, y: 0, what: "All at once, Rolling, Rolling + additional batch, Immutable, Traffic splitting", why: "Controls availability vs speed", tip: "Immutable launches a second ASG; rollback = terminate new instances" }
    - { id: bg, label: "Blue/green (CNAME swap)", x: 660, y: 160, what: "New environment, swap URLs", why: "For changes that cannot run side by side", tip: "Not the same as a deployment policy; involves a DNS/CNAME change" }
  edges:
    - { from: bundle, to: app, label: "upload" }
    - { from: app, to: env, label: "deploy" }
    - { from: env, to: pol, label: "uses" }
    - { from: env, to: bg, label: "alt strategy" }
quiz:
  - q: "A Beanstalk web application must keep full serving capacity during a deployment (no reduced bandwidth) while still updating existing instances in batches. Which policy fits?"
    type: single
    options:
      - { text: "Rolling with an additional batch", correct: true, explain: "Elastic Beanstalk launches an extra batch first, then performs a rolling deployment so capacity stays the same." }
      - { text: "All at once", correct: false, explain: "Fastest but can cause downtime." }
      - { text: "Rolling", correct: false, explain: "Avoids downtime but a batch is out of service, reducing capacity." }
      - { text: "Blue/green CNAME swap", correct: false, explain: "That is a new environment swap, not a deployment policy." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
  - q: "A team wants to send a small share of live traffic to the new version for health evaluation before switching fully, using an Application Load Balancer. Which policy?"
    type: single
    options:
      - { text: "Traffic splitting", correct: true, explain: "It is a canary-style policy that routes a portion of traffic to new instances; supported on load-balanced environments with Application Load Balancer." }
      - { text: "Immutable", correct: false, explain: "Immutable validates new instances with health checks but does not split production traffic by percentage." }
      - { text: "All at once", correct: false, explain: "No gradual exposure." }
      - { text: "Rolling", correct: false, explain: "Batches replace instances; not a percentage traffic split." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
  - q: "Where do you place configuration files to customize Beanstalk environment resources and option settings, and what constraints apply?"
    type: single
    options:
      - { text: "In a folder named .ebextensions in the source bundle root; files use .config extension and YAML or JSON", correct: true, explain: "Each key may appear only once per file; duplicate sections are dropped." }
      - { text: "In a folder named .beanstalk with .yml files", correct: false, explain: "The folder must be .ebextensions with .config files." }
      - { text: "In the CodeBuild buildspec.yml", correct: false, explain: "buildspec configures CodeBuild." }
      - { text: "Only through the console", correct: false, explain: "Configuration files are the code-based approach." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/ebextensions.html
  - q: "The new application version needs a different RDS configuration and cannot run alongside the old version. What is the documented approach? Choose TWO."
    type: multi
    options:
      - { text: "Launch a new environment with the new version", correct: true, explain: "The docs recommend a new environment for changes where versions cannot run side by side." }
      - { text: "Perform a CNAME swap between environments (blue/green)", correct: true, explain: "Swapping URLs completes the blue/green deployment; rollback is another swap." }
      - { text: "Use Rolling with additional batch", correct: false, explain: "Old and new versions would run simultaneously." }
      - { text: "Use Traffic splitting", correct: false, explain: "It serves both versions at once." }
      - { text: "Use All at once on a single instance", correct: false, explain: "Not suited when configuration resources change and downtime is unacceptable." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
  - q: "Which deployment policies are NOT available for single-instance environments?"
    type: single
    options:
      - { text: "Rolling, Rolling with an additional batch, and Traffic splitting", correct: true, explain: "Single-instance environments support only All at once and Immutable." }
      - { text: "All at once and Immutable", correct: false, explain: "These are supported." }
      - { text: "Only Immutable", correct: false, explain: "All at once also works." }
      - { text: "None; all policies work", correct: false, explain: "Rolling variants and traffic splitting need a load-balanced environment." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
  - q: "A deployment using the Immutable policy fails health checks on the new instances. What is the rollback process?"
    type: single
    options:
      - { text: "Terminate the new instances (the original instances were never modified)", correct: true, explain: "The documentation lists terminating new instances as the rollback process for immutable deployments." }
      - { text: "Manually redeploy the old version to the existing instances", correct: false, explain: "That is the rollback for all-at-once and rolling policies." }
      - { text: "Swap the CNAME", correct: false, explain: "That is for blue/green with a separate environment." }
      - { text: "Run ContinueUpdateRollback", correct: false, explain: "That is a CloudFormation operation." }
    source: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html
---

## 1. What it is and when to use it
Elastic Beanstalk is a PaaS: upload a source bundle, and Beanstalk provisions and manages the environment (EC2, Auto Scaling, load balancer, health monitoring) for you. Developers keep control of the resources through configuration files and option settings. Use it to get a web app running quickly with sensible defaults and several built-in deployment policies; use ECS/EKS/Lambda for container- or function-first designs.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Application** > **application versions** (a version is an updated source bundle) > **environments**. Deployment IDs start at 1 and increase with each deployment and instance configuration change. Any stored version can be redeployed to a compatible environment.
- **Deployment policies**:
  | Policy | Load-balanced | Single instance | Downtime | Rollback | Code goes to |
  |---|---|---|---|---|---|
  | All at once | yes | yes | yes, brief | manual redeploy | existing instances |
  | Rolling | yes | no | no (reduced capacity) | manual redeploy | existing instances |
  | Rolling with additional batch | yes | no | no (full capacity) | manual redeploy | new + existing |
  | Immutable | yes | yes | no | terminate new instances | new instances (second ASG) |
  | Traffic splitting | yes (Application Load Balancer) | no | no | reroute traffic, terminate new instances | new instances |
  | Blue/green (separate env) | n/a | n/a | no | swap URL (CNAME) | new environment |
- Deploy time: all at once fastest; immutable, traffic splitting and blue/green slowest. Immutable, traffic splitting and managed platform updates with instance replacement lose accumulated EC2 burst balances. Blue/green requires a DNS (CNAME) change; other policies need none.
- **.ebextensions**: folder `.ebextensions` in the source bundle root; files end in `.config`; YAML (recommended) or JSON; each key at most once per file. Sections: `option_settings` (configuration options), `Resources` (extra CloudFormation resources), `packages`, `sources`, `files`, `users`, `groups`, `commands`, `container_commands`, `services`. Poorly formatted files can make a new environment launch fail. Applies to Beanstalk Standard (EC2) environments, not Beanstalk Cluster (EKS-based).
- Beanstalk Cluster rolling uses `max-surge` / `max-unavailable` instead of named policies.
- **CI/CD**: CodePipeline has an "Elastic Beanstalk" deploy action; EB CLI deploys with one command.
- Platform hooks (`.platform`), worker environments and pricing `[unverified: not in fetched pages]`. Beanstalk itself has no extra charge beyond resources `[unverified]`.

## 3. Architecture and integration patterns
- Source -> CodeBuild (zip bundle with `.ebextensions`) -> CodePipeline Beanstalk deploy action -> environment.
- Staging and production environments with CNAME swap for blue/green; keep the old environment for fast rollback.
- `.ebextensions` `Resources` section adds CloudFormation resources (for example a queue or table) to the environment; configure the load balancer type with `option_settings`.

## 4. Exam focus
**Signal keywords -> answer**
- "customize environment, packages, commands, option settings" -> `.ebextensions/*.config`
- "never run new code on existing instances, easy rollback" -> Immutable
- "canary, portion of traffic" -> Traffic splitting (ALB)
- "no reduced capacity, update in batches" -> Rolling with additional batch
- "fastest, downtime acceptable (dev)" -> All at once
- "swap URLs", "new environment" -> Blue/green with CNAME swap
- "single instance" -> only All at once or Immutable

| X vs Y | X | Y |
|---|---|---|
| Rolling vs Rolling + batch | Capacity drops by a batch | Full capacity maintained |
| Immutable vs Traffic splitting | All-or-nothing swap after health passes | Percentage of traffic with evaluation time |
| Deployment policy vs blue/green | In-environment | Separate environments + CNAME swap |
| Beanstalk vs CodeDeploy | Platform manages the environment | Deploys revisions onto compute you define |

**Traps**: `.ebextensions` must be at the bundle root and named exactly; duplicate keys drop a section; blue/green is not a selectable policy; immutable and traffic splitting cost extra capacity temporarily; Rolling policies are unavailable on single-instance environments.

## 5. Security, governance, cost, and performance
- Instance profile and service role with least privilege; keep secrets out of `.ebextensions` plaintext (use Secrets Manager/Parameter Store) `[unverified]`.
- Immutable and blue/green double capacity briefly, raising cost; all-at-once is cheapest and riskiest.
- Test new `.ebextensions` in a clean environment first to avoid unrecoverable launches.

## 6. Diagram
Source bundle becomes an application version, deployed into an environment under a chosen policy, or to a new environment and swapped for blue/green.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html (deployment policies)
- https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/ebextensions.html (configuration files)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html (Beanstalk deploy action)
