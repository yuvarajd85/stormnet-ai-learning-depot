---
id: svc-aws-sam
kind: service
domain: services
title: "AWS SAM for developers"
tasks: ["3.1", "3.2", "3.3"]
skills: []
services: ["AWS SAM"]
sources:
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-template-anatomy.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-resources-and-properties.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-generated-resources.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-build.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-deploy.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-local-invoke.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-local-start-api.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-generate-event.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-automated-tests.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-remote-invoke.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/accelerate.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html
  - https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-property-function-deploymentpreference.html
diagram:
  nodes:
    - { id: tpl, label: "template.yaml (Transform)", x: 0, y: 0, what: "Transform: AWS::Serverless-2016-10-31 with Function, Api, HttpApi, SimpleTable, StateMachine", why: "Shorthand for serverless resources", tip: "The Transform line makes it a SAM template" }
    - { id: build, label: "sam build", x: 220, y: 0, what: "Resolves dependencies into .aws-sam/build", why: "Prepares artifacts for test and deploy", tip: "--use-container for native dependencies" }
    - { id: local, label: "sam local", x: 440, y: -100, what: "invoke, start-api, start-lambda, generate-event in Docker", why: "Test before deploy", tip: "Runs on your machine with local access" }
    - { id: deploy, label: "sam deploy", x: 440, y: 0, what: "Uploads artifacts to S3/ECR and runs a CloudFormation change set", why: "Create or update the stack", tip: "--guided first time; settings in samconfig.toml" }
    - { id: sync, label: "sam sync (Accelerate)", x: 440, y: 100, what: "Syncs code or resources to cloud quickly, --watch, --code", why: "Fast inner loop", tip: "Dev only; use sam deploy or a pipeline for production" }
    - { id: cd, label: "CodeDeploy gradual deploy", x: 660, y: 0, what: "AutoPublishAlias plus DeploymentPreference shifts alias traffic", why: "Canary, linear, all-at-once with alarms and hooks", tip: "Needs AutoPublishAlias" }
  edges:
    - { from: tpl, to: build, label: "build" }
    - { from: build, to: local, label: "test" }
    - { from: build, to: deploy, label: "deploy" }
    - { from: build, to: sync, label: "dev loop" }
    - { from: deploy, to: cd, label: "traffic shifting" }
quiz:
  - q: "What makes a CloudFormation template a SAM template, and what happens at deployment?"
    type: single
    options:
      - { text: "The line Transform: AWS::Serverless-2016-10-31; CloudFormation expands SAM resources into standard CloudFormation resources", correct: true, explain: "The Transform declaration is required in SAM templates; SAM resources are transformed into CloudFormation resources during deployment." }
      - { text: "A samconfig.toml file; deployment bypasses CloudFormation", correct: false, explain: "samconfig.toml stores CLI settings; SAM deploys via CloudFormation." }
      - { text: "The .aws-sam folder; resources are created by the SAM service", correct: false, explain: ".aws-sam holds build artifacts; no separate SAM service provisions resources." }
      - { text: "Using AWS::Lambda::Function resources only", correct: false, explain: "Plain CloudFormation resources work with or without SAM." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-template-anatomy.html
  - q: "A developer wants each save of a Lambda handler to appear in the cloud within seconds during development. Which command is intended for this?"
    type: single
    options:
      - { text: "sam sync --code --watch", correct: true, explain: "SAM Accelerate sam sync syncs local changes quickly; --code syncs code only, --watch keeps watching." }
      - { text: "sam deploy --guided", correct: false, explain: "Runs a full CloudFormation deployment with prompts." }
      - { text: "sam local start-api", correct: false, explain: "Serves locally, does not update the cloud." }
      - { text: "sam build --use-container", correct: false, explain: "Builds but does not deploy." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/accelerate.html
  - q: "A SAM function uses AutoPublishAlias: live and DeploymentPreference Type: Canary10Percent10Minutes with a CloudWatch alarm. A bug raises errors after 3 minutes. What happens?"
    type: single
    options:
      - { text: "CodeDeploy rolls back, shifting the alias back to the previous version", correct: true, explain: "SAM creates a CodeDeploy application; if pre/post-traffic hooks fail or an alarm triggers, the deployment rolls back." }
      - { text: "All traffic moves to the new version at 10 minutes regardless", correct: false, explain: "Alarm triggers rollback." }
      - { text: "Nothing, because canary needs manual approval", correct: false, explain: "Approval is not part of this configuration." }
      - { text: "The function is deleted", correct: false, explain: "Rollback re-points the alias." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html
  - q: "Which statements about running SAM locally are correct? Choose TWO."
    type: multi
    options:
      - { text: "sam local start-lambda starts a local endpoint at 127.0.0.1:3001 that emulates Lambda Invoke so the same SDK tests can target local or deployed functions", correct: true, explain: "The automated testing docs describe this pattern." }
      - { text: "sam local generate-event s3 put creates a sample S3 event payload", correct: true, explain: "generate-event produces sample payloads for many services." }
      - { text: "sam local invoke runs the function in an isolated Lambda sandbox in AWS", correct: false, explain: "It runs in a local Docker container on your machine with access to the local environment." }
      - { text: "sam local start-api needs the stack to be deployed first", correct: false, explain: "It builds and runs functions locally in Docker." }
      - { text: "sam remote invoke calls local Docker containers", correct: false, explain: "It invokes resources already deployed in the cloud." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-automated-tests.html
  - q: "A SAM project is deployed for the first time. Which command collects stack name, Region and capabilities interactively and stores answers for later?"
    type: single
    options:
      - { text: "sam deploy --guided, which writes answers to samconfig.toml", correct: true, explain: "The AWS SAM CLI writes responses to samconfig.toml, used by later sam deploy runs." }
      - { text: "sam init", correct: false, explain: "Creates a new project from a template." }
      - { text: "sam build", correct: false, explain: "Only builds." }
      - { text: "sam validate", correct: false, explain: "Validates the template." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-deploy.html
  - q: "Adding AutoPublishAlias to an AWS::Serverless::Function additionally generates which CloudFormation resources?"
    type: single
    options:
      - { text: "AWS::Lambda::Version and AWS::Lambda::Alias (besides AWS::Lambda::Function)", correct: true, explain: "The generated resources doc states AutoPublishAlias adds Lambda Alias and Version resources." }
      - { text: "AWS::CodePipeline::Pipeline", correct: false, explain: "Not generated." }
      - { text: "AWS::ECR::Repository", correct: false, explain: "Only for image functions deployed by the CLI." }
      - { text: "AWS::AppConfig::Application", correct: false, explain: "Not generated." }
    source: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-generated-resources.html
---

## 1. What it is and when to use it
The AWS Serverless Application Model is an open-source IaC framework for serverless applications. It has two parts: the **SAM template** (an extension of CloudFormation with shorthand resource types) and the **SAM CLI** (init, build, local test, deploy, sync, logs, pipeline). Use it to define Lambda, API Gateway, DynamoDB and Step Functions with minimal YAML and to test and deploy them from the terminal.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Transform**: `Transform: AWS::Serverless-2016-10-31` is required. SAM-only section: `Globals`. SAM expands to CloudFormation at deploy.
- **Resource types**: `AWS::Serverless::Function`, `Api` (REST), `HttpApi`, `SimpleTable`, `StateMachine`, `LayerVersion`, `Application`, `Connector`, `WebSocketApi`, `GraphQLApi`, `WebFunction` and others. A Function creates a Lambda function, an execution role and event source mappings.
- **AutoPublishAlias**: publishes a version on code change and creates/updates the alias; required for `DeploymentPreference`.
- **DeploymentPreference** types: `Canary10Percent5Minutes`, `Canary10Percent10Minutes`, `Canary10Percent15Minutes`, `Canary10Percent30Minutes`, `Linear10PercentEvery1Minute`, `Linear10PercentEvery2Minutes`, `Linear10PercentEvery3Minutes`, `Linear10PercentEvery10Minutes`, `AllAtOnce`; `Alarms`, `Hooks` (`PreTraffic`, `PostTraffic`), `Role`, `Enabled`. SAM creates the CodeDeploy application and deployment group.
- **CLI**
| Command | Purpose |
|---|---|
| `sam init` | scaffold project |
| `sam build` | build to `.aws-sam/build`; `--use-container` for native deps; supports Zip and Image package types; default x86_64 |
| `sam validate` | lint template |
| `sam local invoke` / `start-api` / `start-lambda` / `generate-event` | local Docker testing |
| `sam deploy` (`--guided`) | upload to S3 (managed bucket) or ECR, create change set, deploy stack; settings in `samconfig.toml` |
| `sam sync` | SAM Accelerate: `--watch`, `--code`, `--resource-id`, `--skip-deploy-sync`; uses service APIs when possible; may fall back to CloudFormation (e.g. after 7 days since last CloudFormation deployment) |
| `sam remote invoke` | invoke deployed Lambda, SQS, Kinesis, Step Functions |
| `sam logs`, `sam traces`, `sam pipeline` | observe and generate CI/CD starter pipeline |
- **Pricing**: SAM free; pay for resources.

## 3. Architecture and integration patterns
- **Inner loop**: `sam build` -> `sam local invoke -e event.json` (or `start-api`) -> `sam sync --watch` against a dev stack.
- **Release**: CI (CodeBuild/CodePipeline) runs `sam build` + `sam deploy` using saved samconfig.toml values; gradual deployment with alarms and pre/post-traffic test functions.
- **Env vars locally**: `--env-vars` JSON file overrides template values; `Parameters` for global, or per-function.
- **With CDK**: SAM CLI local testing can be used with CDK apps (docs mention it).
- **Container functions**: `PackageType: Image` and `Metadata` Dockerfile; image pushed to ECR on deploy.

## 4. Exam focus
**Signal keywords -> answer**
- "shorthand serverless IaC", "Transform: AWS::Serverless" -> SAM
- "test Lambda locally with sample S3/SQS event" -> `sam local generate-event` + `sam local invoke`
- "local API Gateway endpoint" -> `sam local start-api`
- "fast cloud sync during development" -> `sam sync` (Accelerate)
- "canary/linear Lambda deployment with rollback" -> `AutoPublishAlias` + `DeploymentPreference` (CodeDeploy)
- "pre-traffic/post-traffic validation" -> `Hooks`
- "compile native dependencies for Lambda" -> `sam build --use-container`
- "SAM vs CloudFormation" -> SAM is a CloudFormation extension, deployable with CloudFormation commands (`aws cloudformation package/deploy`)

**X vs Y**
| Pair | Difference |
|---|---|
| `sam deploy` vs `sam sync` | full change-set deploy (prod) vs fast dev sync |
| `sam local invoke` vs `sam remote invoke` | Docker locally vs deployed cloud function |
| SAM vs CDK | declarative YAML vs code |
| SAM canary vs API Gateway canary | Lambda alias traffic via CodeDeploy vs stage-level canary on API |

**Traps**
- DeploymentPreference fails without AutoPublishAlias.
- `sam sync` is not recommended for production.
- Local invocations run untrusted code with your local access.
- `sam build` must run before `sam deploy` so artifacts reflect code.

## 5. Security, governance, cost, and performance
- Review templates before deploy (they create IAM roles); use connectors/policy templates for least privilege.
- Gradual deployment limits blast radius; alarms drive automatic rollback.
- `sam local` is free; avoid secrets in event files.
- `sam sync --code` is fastest for code-only changes.

## 6. Diagram
Template -> build -> local tests / deploy / sync -> CodeDeploy traffic shifting.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html (overview)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-template-anatomy.html (Transform, Globals)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-resources-and-properties.html (resource types)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification-generated-resources.html (generated resources)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-build.html (sam build)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-deploy.html (sam deploy)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-local-invoke.html (local invoke)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-local-start-api.html (start-api)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-generate-event.html (generate-event)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-automated-tests.html (start-lambda)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/using-sam-cli-remote-invoke.html (remote invoke)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/accelerate.html (sam sync)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html (gradual deployments)
- https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-property-function-deploymentpreference.html (DeploymentPreference)
