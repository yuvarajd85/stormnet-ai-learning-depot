---
id: svc-sagemaker-model-registry
kind: service
domain: services
title: "Amazon SageMaker Model Registry"
tasks: ["1.2.4"]
skills: []
services: ["Amazon SageMaker Model Registry"]
sources:
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-version.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-approve.html
  - https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html
diagram:
  nodes:
    - { id: train, label: "Training / fine-tune", x: 0, y: 0, what: "Produces a model artifact (e.g. a fine-tuned or adapter model).", why: "Source of new versions.", tip: "Training is out of exam scope; registration is in scope." }
    - { id: pipe, label: "SageMaker Pipelines", x: 220, y: 0, what: "Evaluates and registers via RegisterModel step; condition step can set approval.", why: "Automates promotion gate.", tip: "Condition step = automated quality gate." }
    - { id: reg, label: "Model Registry", x: 440, y: 0, what: "Model Group holds numbered model versions with approval status and metadata.", why: "Single catalog, lineage, governance.", tip: "PendingManualApproval is the initial status in docs examples." }
    - { id: cicd, label: "CI/CD deploy", x: 660, y: 0, what: "Approved status triggers deployment (with SageMaker project templates).", why: "Repeatable rollout.", tip: "Approved to Rejected redeploys latest Approved version." }
    - { id: ep, label: "Endpoint", x: 880, y: 0, what: "Hosts the approved version.", why: "Serving.", tip: "Serverless endpoints can host registry models." }
  edges:
    - { from: train, to: pipe, label: "artifact" }
    - { from: pipe, to: reg, label: "create_model_package" }
    - { from: reg, to: cicd, label: "Approved" }
    - { from: cicd, to: ep, label: "deploy" }
quiz:
  - q: "After a fine-tuned LLM version is registered in SageMaker Model Registry with status PendingManualApproval, a reviewer sets it to Approved. Using SageMaker-provided project templates, what happens?"
    type: single
    options:
      - { text: "CI/CD deployment of that model version is initiated", correct: true, explain: "PendingManualApproval to Approved initiates CI/CD deployment per the approval doc." }
      - { text: "Nothing; deployment always requires a manual console action", correct: false, explain: "The doc states Approved can initiate CI/CD." }
      - { text: "The version is deleted from the group", correct: false, explain: "Status changes do not delete versions." }
      - { text: "A new model card is auto-created and the endpoint is deleted", correct: false, explain: "Not a documented behavior." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-approve.html
  - q: "A production model version 7 (Approved) turned out to regress quality, and version 6 was previously Approved. Per the documented transitions, what is a rollback approach using the registry?"
    type: single
    options:
      - { text: "Set version 7 to Rejected; CI/CD deploys the latest remaining Approved version", correct: true, explain: "Approved to Rejected initiates CI/CD to deploy the latest model version with an Approved status." }
      - { text: "Delete the model group", correct: false, explain: "Destroys governance history and is unnecessary." }
      - { text: "Re-register version 7 as version 8", correct: false, explain: "Creates a new version rather than rolling back." }
      - { text: "Set version 6 to PendingManualApproval", correct: false, explain: "That does not trigger a rollback." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-approve.html
  - q: "A central ML platform account owns the Model Group while a separate training account produces the fine-tuned model. Which are required to register a version cross-account? Choose TWO."
    type: multi
    options:
      - { text: "A resource policy on the Model Group allowing the training account to call CreateModelPackage", correct: true, explain: "put_model_package_group_policy in the registry account grants sagemaker:CreateModelPackage." }
      - { text: "Access to the ECR image, S3 artifacts and a KMS key for the training output, granted to the registry account", correct: true, explain: "The docs show ECR, S3 and KMS policies/grants, and KMS encryption of training output for cross-account deployment." }
      - { text: "Copy the model artifact into the registry account manually before registering", correct: false, explain: "Not required; resource policies grant access." }
      - { text: "Enable Model Monitor on both accounts", correct: false, explain: "Unrelated to registration." }
      - { text: "Use SageMaker Neo to recompile for the other account", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-version.html
  - q: "A governance lead wants versioned catalog entries for each customized model, grouped by use case, with metrics attached and model-card information visible. Which construct organizes versions of one model family?"
    type: single
    options:
      - { text: "Model Group (model package group) containing model versions", correct: true, explain: "Groups track all models trained for a problem; each registration adds a new version." }
      - { text: "S3 prefix with timestamps", correct: false, explain: "Lacks approval status and lineage features." }
      - { text: "Inference component", correct: false, explain: "A hosting object, not a catalog." }
      - { text: "Collection of endpoints", correct: false, explain: "Collections group Model Groups, not endpoints." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html
  - q: "Which statements about registering a model version are correct? Choose TWO."
    type: multi
    options:
      - { text: "A pipeline can register models using a RegisterModel step", correct: true, explain: "Documented registration path in SageMaker Pipelines." }
      - { text: "The create_model_package API takes ModelPackageGroupName and ModelApprovalStatus", correct: true, explain: "Shown in the Boto3 registration example." }
      - { text: "Versions can only be created in the console", correct: false, explain: "SDK, Pipelines and Studio are all supported." }
      - { text: "Model Registry cannot be shared with other users", correct: false, explain: "Sharing is a listed capability." }
      - { text: "Approval status values are limited to Approved only", correct: false, explain: "PendingManualApproval and Rejected also exist." }
    source: https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-version.html
---

## 1. What it is and when to use it
Model Registry is the SageMaker catalog for **versioned, governed model packages**. For GenAI it is the control point for customized/fine-tuned FMs and adapters (task 1.2.4): version, approve, deploy, roll back, retire.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Model Group** (model package group): all versions for one problem. **Model version**: one registration with artifacts, optional inference code, metrics, metadata.
- **Collections** group Model Groups further.
- **Approval status** (from docs): `PendingManualApproval`, `Approved`, `Rejected`.

| Transition (SageMaker project templates) | Effect |
|---|---|
| PendingManualApproval -> Approved | Starts CI/CD deployment |
| PendingManualApproval -> Rejected | No action |
| Rejected -> Approved | Starts CI/CD deployment |
| Approved -> Rejected | CI/CD deploys latest remaining Approved version |

- Registration: Pipelines `RegisterModel` step, Boto3 `create_model_package`, or Studio. Update via `update_model_package`.
- Inference pipelines (2 to 15 containers) can be registered as a version.
- Capabilities listed: catalog, versioning, metadata/metrics, model-card info, lineage, staging constructs, approval, CI/CD, sharing.
- Pricing: no separate Registry charge stated in the pages fetched `[unverified]`.

## 3. Architecture and integration patterns
- Pipeline: train/fine-tune -> evaluate -> condition step -> register as PendingManualApproval -> human or automated approval -> deploy to endpoint (IC-based for adapters).
- **Cross-account**: training account registers into a central registry account. Needs resource policy on the Model Group (`sagemaker:CreateModelPackage`), ECR/S3 policies, and a KMS key whose grant lets the registry account decrypt; cross-account discoverability is a separate feature (RAM).
- Model Cards link to registered versions for audit data.
- Serverless endpoints can host a registry model.

## 4. Exam focus
**Signal keywords**: "version", "approval gate", "promote", "rollback failed deployment", "retire and replace", "central model catalog across accounts".

| Need | Choose |
|---|---|
| Versions + approval + deploy trigger | Model Registry |
| Document intended use/risk | Model Cards (integrated) |
| Prompt template versioning | Bedrock Prompt Management (not Registry) |
| Artifact storage only | S3 (no governance) |

**Traps**
- Registry is for model packages, not prompts or datasets.
- Rollback is expressed through approval status transitions, not deleting groups.
- Cross-account registration needs KMS and S3/ECR access, not just the group policy.

## 5. Security, governance, cost, and performance
- Least-privilege IAM on `CreateModelPackage` / `UpdateModelPackage`; separate duties between trainer and approver.
- KMS-encrypted training output is required for cross-account deployment.
- CloudTrail records status changes for audit `[general AWS behavior; not fetched here]`.
- Automating approval via a Pipelines condition step gives a quality gate; keep a manual approval for regulated use.

## 6. Diagram
Registration-to-deployment flow: pipeline registers a version, approval status triggers CI/CD, endpoint serves the approved version.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html (capabilities, groups, collections)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-version.html (registration, cross-account)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry-approve.html (approval transitions)
- https://docs.aws.amazon.com/sagemaker/latest/dg/model-cards.html (Model Card integration)
