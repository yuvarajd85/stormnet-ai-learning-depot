---
id: svc-aws-cdk
kind: service
domain: services
title: "AWS CDK for developers"
tasks: ["3.2", "3.3"]
skills: []
services: ["AWS CDK"]
sources:
  - https://docs.aws.amazon.com/cdk/v2/guide/home.html
  - https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
  - https://docs.aws.amazon.com/cdk/v2/guide/apps.html
  - https://docs.aws.amazon.com/cdk/v2/guide/stacks.html
  - https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping.html
  - https://docs.aws.amazon.com/cdk/v2/guide/cli.html
  - https://docs.aws.amazon.com/cdk/v2/guide/testing.html
  - https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html
diagram:
  nodes:
    - { id: code, label: "CDK app (TypeScript, Python...)", x: 0, y: 0, what: "Constructs composed into stacks and an app", why: "Infrastructure as real code", tip: "Languages: TypeScript, JavaScript, Python, Java, C#, Go" }
    - { id: synth, label: "cdk synth", x: 220, y: 0, what: "Produces CloudFormation templates and assets in cdk.out", why: "Output you can test and review", tip: "Unit tests run on the synthesized template" }
    - { id: diff, label: "cdk diff", x: 440, y: -80, what: "Compares app with deployed stack", why: "Preview changes", tip: "Security-related changes require approval by default" }
    - { id: boot, label: "cdk bootstrap", x: 440, y: 80, what: "Deploys the CDKToolkit stack: S3 bucket, ECR repo, IAM roles", why: "Staging area for assets", tip: "Required once per account and Region" }
    - { id: deploy, label: "cdk deploy", x: 660, y: 0, what: "Uploads assets and deploys through CloudFormation", why: "Provision resources", tip: "Result is a CloudFormation stack" }
  edges:
    - { from: code, to: synth, label: "synthesize" }
    - { from: synth, to: diff, label: "compare" }
    - { from: boot, to: deploy, label: "assets" }
    - { from: diff, to: deploy, label: "approve" }
quiz:
  - q: "A developer wants to define a Lambda function, an API and a table in Python and deploy them as CloudFormation stacks. Which tool is intended for this?"
    type: single
    options:
      - { text: "AWS CDK", correct: true, explain: "The CDK defines infrastructure in a supported programming language and provisions it through CloudFormation." }
      - { text: "AWS SAM only, because Python is not supported by CDK", correct: false, explain: "CDK supports Python, TypeScript, JavaScript, Java, C# and Go." }
      - { text: "AWS CLI scripts", correct: false, explain: "Imperative and not a framework." }
      - { text: "AWS Amplify Hosting", correct: false, explain: "Hosting for web apps." }
    source: https://docs.aws.amazon.com/cdk/v2/guide/home.html
  - q: "A first-time CDK deployment to a new account/Region fails because the deployment cannot upload Lambda assets. What is required?"
    type: single
    options:
      - { text: "Run cdk bootstrap for that account and Region", correct: true, explain: "Bootstrapping deploys the CDKToolkit stack with an S3 bucket for assets, an ECR repository for images and IAM roles for deployments." }
      - { text: "Run cdk destroy", correct: false, explain: "Removes stacks." }
      - { text: "Enable CloudTrail", correct: false, explain: "Audit logging does not provide asset storage." }
      - { text: "Create a Lambda layer", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping.html
  - q: "Which CDK construct level maps one-to-one to a CloudFormation resource with no abstraction?"
    type: single
    options:
      - { text: "L1 (CFN resources, names start with Cfn)", correct: true, explain: "L1 constructs map directly to single CloudFormation resources and offer no abstraction." }
      - { text: "L2 (curated)", correct: false, explain: "L2 adds sensible defaults and helper methods, though also one resource." }
      - { text: "L3 (patterns)", correct: false, explain: "L3 patterns combine multiple resources for a use case." }
      - { text: "Stack", correct: false, explain: "A stack is a deployment unit, not a construct level." }
    source: https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
  - q: "A team wants automated tests that fail the build if a stack stops creating an encrypted S3 bucket. What approach does CDK recommend?"
    type: single
    options:
      - { text: "Fine-grained assertions on the synthesized template with Template.fromStack and hasResourceProperties", correct: true, explain: "The assertions module checks properties in the synthesized template; snapshots alone are not enough because CDK upgrades can change templates." }
      - { text: "Run cdk bootstrap in CI", correct: false, explain: "Bootstrapping does not test." }
      - { text: "Manually inspect cdk.out", correct: false, explain: "Not automated." }
      - { text: "Use sam local invoke", correct: false, explain: "That tests Lambda code, not stack structure." }
    source: https://docs.aws.amazon.com/cdk/v2/guide/testing.html
  - q: "Which CDK best practices apply? Choose TWO."
    type: multi
    options:
      - { text: "Prefer generated resource names over hard-coded physical names so the stack can deploy more than once", correct: true, explain: "Hard-coded names such as a bucket name prevent deploying the same infrastructure twice in an account." }
      - { text: "Do not change the logical ID of stateful resources (databases, buckets) when refactoring", correct: true, explain: "A changed logical ID makes CloudFormation replace the resource at next deploy." }
      - { text: "Always hard-code account IDs in constructs", correct: false, explain: "Use environments and context instead." }
      - { text: "Edit the generated templates in cdk.out by hand", correct: false, explain: "They are regenerated on every synth." }
      - { text: "Skip cdk diff in production", correct: false, explain: "cdk diff is how you preview changes." }
    source: https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html
---

## 1. What it is and when to use it
The AWS Cloud Development Kit is an open-source framework for defining cloud infrastructure in TypeScript, JavaScript, Python, Java, C#/.NET or Go and provisioning it through CloudFormation. It has two parts: the **Construct Library** (reusable constructs) and the **CDK Toolkit** (CLI plus library). Pick CDK over SAM when you want imperative, programmatic infrastructure (loops, conditions, reusable classes); pick SAM for declarative serverless shorthand.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Construct levels**: L1 (`Cfn*`, 1:1 CloudFormation), L2 (curated, defaults, helper methods such as `grantRead`), L3 (patterns combining resources).
- **App > Stack > Construct** tree; an *environment* is account + Region; cross-stack references are resolved automatically.
- **Commands**: `cdk init`, `cdk synth` (emit templates to `cdk.out`), `cdk diff`, `cdk deploy`, `cdk destroy`, `cdk bootstrap`, `cdk ls`, `cdk watch` and `cdk deploy --hotswap` (direct resource updates for development, not for production, and it implies --no-rollback). Stack selectors support wildcards (`*`, `**`).
- **Bootstrapping**: stack `CDKToolkit` with an S3 bucket (assets), ECR repository (Docker image assets) and IAM roles; needed per account/Region.
- **Assets**: local files/Docker images are uploaded to the bootstrap bucket/repo during deploy.
- **Testing**: `aws-cdk-lib/assertions`: `Template.fromStack`, `hasResourceProperties`, `resourceCountIs`, `Match`, `Capture`; snapshot tests plus fine-grained assertions.
- **Limits** inherit CloudFormation (500 resources per stack, 200 parameters).
- **Pricing**: no charge for CDK; pay for resources.

## 3. Architecture and integration patterns
- CDK -> synth -> CloudFormation -> resources; same drift/rollback behaviour as CloudFormation.
- **Pipelines**: CDK Pipelines (CodePipeline) self-mutating pipelines `[unverified in fetched pages]`; or `cdk deploy` in CodeBuild.
- **With SAM**: use `sam local invoke`/`start-api` against `cdk synth` output to test locally (SAM docs recommend combining SAM CLI local testing with CDK).
- **Lambda assets**: `lambda.Code.fromAsset`, `DockerImageFunction` push images to the bootstrap ECR repo.
- **Environment promotion**: instantiate the same stack per stage with different props/env.

## 4. Exam focus
**Signal keywords -> answer**
- "define infrastructure using TypeScript/Python" -> CDK
- "synthesize template", "cdk.out" -> `cdk synth`
- "first deploy in new Region fails, asset bucket missing" -> `cdk bootstrap`
- "preview infra changes" -> `cdk diff`
- "unit test infrastructure" -> assertions on synthesized template
- "high-level pattern with many resources" -> L3 construct

**X vs Y**
| Pair | Difference |
|---|---|
| CDK vs SAM | programmatic, multi-language, any AWS service vs declarative YAML with serverless shorthand |
| CDK vs CloudFormation | generates CloudFormation; CDK adds abstractions and loops |
| L1 vs L2 | raw resource vs curated defaults |
| synth vs deploy | emit template vs create/update stack |

**Traps**
- Hard-coded physical names block redeploying copies of a stack.
- Refactoring that changes logical IDs causes replacement of stateful resources.
- CDK upgrades can alter synthesized templates (snapshot tests may fail).
- CDK still deploys via CloudFormation: failures show as stack events and rollbacks.

## 5. Security, governance, cost, and performance
- Bootstrap roles follow least privilege; use `cdk diff` approvals for IAM/security-group changes (approval default for security-related changes).
- Use L2 `grant*` methods for least-privilege IAM wiring.
- Tag stacks; keep stateful and stateless resources in separate stacks.
- Cost: only resources; remove unused stacks with `cdk destroy`.

## 6. Diagram
CDK code synthesizes to templates, `cdk diff` previews, `cdk bootstrap` provides asset staging, `cdk deploy` runs the CloudFormation deployment.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/cdk/v2/guide/home.html (what is CDK)
- https://docs.aws.amazon.com/cdk/v2/guide/constructs.html (L1, L2, L3)
- https://docs.aws.amazon.com/cdk/v2/guide/apps.html (apps)
- https://docs.aws.amazon.com/cdk/v2/guide/stacks.html (stacks)
- https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping.html (CDKToolkit)
- https://docs.aws.amazon.com/cdk/v2/guide/cli.html (CLI commands)
- https://docs.aws.amazon.com/cdk/v2/guide/testing.html (assertions, snapshots)
- https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html (naming, logical IDs)
