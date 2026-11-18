---
id: svc-aws-cloudformation
kind: service
domain: services
title: "AWS CloudFormation for developers"
tasks: ["3.1", "3.2", "3.3"]
skills: []
services: ["AWS CloudFormation"]
sources:
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cfn-whatis-concepts.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-ref.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-sub.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-importvalue.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-rollback-triggers.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-failure-options.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/troubleshooting.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-deletionpolicy.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-limits.html
diagram:
  nodes:
    - { id: tpl, label: "Template", x: 0, y: 0, what: "YAML/JSON with Parameters, Mappings, Conditions, Resources, Outputs, Transform", why: "Declarative blueprint", tip: "Only Resources is required" }
    - { id: cs, label: "Change set", x: 220, y: 0, what: "Preview of adds, modifies, removes and replacements", why: "Review before touching production", tip: "Does not guarantee the update will succeed" }
    - { id: stack, label: "Stack", x: 440, y: 0, what: "Managed unit of resources created from a template", why: "Create, update, delete as one", tip: "Stack names max 128 characters" }
    - { id: res, label: "Resources", x: 660, y: -80, what: "Actual AWS resources with logical and physical IDs", why: "What runs your app", tip: "Changing a logical ID causes replacement" }
    - { id: drift, label: "Drift detection", x: 660, y: 80, what: "Compares live resource config to the template", why: "Finds out-of-band changes", tip: "Statuses IN_SYNC, DRIFTED, NOT_CHECKED" }
    - { id: rb, label: "Rollback", x: 440, y: 140, what: "Automatic on failure or on CloudWatch alarm (rollback triggers)", why: "Return to last good state", tip: "UPDATE_ROLLBACK_FAILED needs Continue update rollback" }
  edges:
    - { from: tpl, to: cs, label: "CreateChangeSet" }
    - { from: cs, to: stack, label: "ExecuteChangeSet" }
    - { from: stack, to: res, label: "provisions" }
    - { from: res, to: drift, label: "DetectStackDrift" }
    - { from: stack, to: rb, label: "failure / alarm" }
quiz:
  - q: "A template needs the ARN of a Lambda function created in the same template to be placed in an IAM policy, and a bucket name built as 'orders-<account>-<region>'. Which functions are appropriate?"
    type: single
    options:
      - { text: "!GetAtt MyFunction.Arn for the ARN and !Sub 'orders-${AWS::AccountId}-${AWS::Region}' for the name", correct: true, explain: "Fn::GetAtt returns a resource attribute such as Arn; Fn::Sub substitutes variables, including pseudo parameters, into a string." }
      - { text: "!Ref MyFunction for the ARN", correct: false, explain: "Ref on a Lambda function returns the function name, not the ARN." }
      - { text: "!ImportValue for both", correct: false, explain: "ImportValue reads exports from other stacks only." }
      - { text: "!Select with a hard-coded account ID", correct: false, explain: "Hard-coding defeats portability; use pseudo parameters." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-sub.html
  - q: "Before updating a production stack, a developer wants to see which resources will be modified or replaced, then apply the update only if acceptable. What should they do?"
    type: single
    options:
      - { text: "Create a change set, review it, then execute the change set", correct: true, explain: "Change sets preview how changes affect running resources before you implement them; execute applies them." }
      - { text: "Run UpdateStack and watch events", correct: false, explain: "That applies changes immediately." }
      - { text: "Run drift detection", correct: false, explain: "Drift detection compares live resources to the template; it does not preview template updates." }
      - { text: "Delete and recreate the stack", correct: false, explain: "Destructive and unnecessary." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html
  - q: "An engineer manually changed a security group rule outside CloudFormation. How can the team find this?"
    type: single
    options:
      - { text: "Run stack drift detection and view resource drift details (status DRIFTED)", correct: true, explain: "Drift detection finds resources whose configuration differs from the template; resources without support show NOT_CHECKED." }
      - { text: "Create a change set with no changes", correct: false, explain: "Change sets compare templates, not live out-of-band changes (unless drift-aware change sets are used)." }
      - { text: "Check CloudTrail only", correct: false, explain: "Shows API calls but not template comparison." }
      - { text: "Enable rollback triggers", correct: false, explain: "Triggers monitor alarms during stack operations." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html
  - q: "A stack update failed and the rollback also failed; the stack is in UPDATE_ROLLBACK_FAILED. A database it tried to roll back to was deleted manually. What is the correct way to recover?"
    type: single
    options:
      - { text: "Fix the cause if possible, then use Continue update rollback (optionally skipping the failing resources)", correct: true, explain: "A stack in UPDATE_ROLLBACK_FAILED can be rolled back to UPDATE_ROLLBACK_COMPLETE; skipped resources become inconsistent with the template and must be reconciled." }
      - { text: "Run UpdateStack with the same template", correct: false, explain: "A stack in UPDATE_ROLLBACK_FAILED cannot be updated." }
      - { text: "Delete the stack with RetainResources immediately", correct: false, explain: "Possible as a last resort but not the documented recovery path." }
      - { text: "Wait; CloudFormation will retry automatically forever", correct: false, explain: "It stays failed until you act." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html
  - q: "Stack A must expose a VPC subnet ID to Stack B in the same account and Region. Which statements are true? Choose TWO."
    type: multi
    options:
      - { text: "Stack A declares an Export in Outputs; Stack B uses Fn::ImportValue with the export name", correct: true, explain: "ImportValue returns an output exported by another stack." }
      - { text: "Export names must be unique within a Region per account", correct: true, explain: "Docs: for each account, export names must be unique within a Region; cross-stack references are limited to same account and Region." }
      - { text: "ImportValue works across accounts and Regions", correct: false, explain: "Not with Export/ImportValue; Fn::GetStackOutput supports cross-account or cross-Region without exports." }
      - { text: "Stack A can be deleted while Stack B still imports its export", correct: false, explain: "After another stack imports an output you cannot delete the exporting stack or modify the exported value until imports are removed." }
      - { text: "Ref is used to import values", correct: false, explain: "Ref references parameters or resources in the same template." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-importvalue.html
  - q: "A stack deployment should roll back automatically if a CloudWatch alarm for 5XX errors fires within 30 minutes after resources are deployed. What configures this?"
    type: single
    options:
      - { text: "Rollback triggers with the alarm ARN and a monitoring time (default 0, up to 180 minutes)", correct: true, explain: "If any alarm enters ALARM state during the operation or monitoring period, CloudFormation rolls back the whole stack operation." }
      - { text: "DeletionPolicy: Retain", correct: false, explain: "Controls what happens to a resource on deletion." }
      - { text: "UpdateReplacePolicy", correct: false, explain: "Controls replaced resources." }
      - { text: "Stack policy", correct: false, explain: "Prevents updates to specific resources, not alarm-based rollback." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-rollback-triggers.html
  - q: "A stack that includes an Amazon S3 bucket containing objects fails to delete (DELETE_FAILED). What is the documented way to finish deleting the stack?"
    type: single
    options:
      - { text: "Retry the delete with RetainResources naming the bucket, so the stack is deleted and the bucket is kept", correct: true, explain: "For DELETE_FAILED, rerun deletion with RetainResources for the resource CloudFormation can't delete." }
      - { text: "Change the stack name", correct: false, explain: "Does not affect deletion." }
      - { text: "Use a change set", correct: false, explain: "Change sets are for updates." }
      - { text: "Enable termination protection", correct: false, explain: "That blocks deletion." }
    source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/troubleshooting.html
---

## 1. What it is and when to use it
CloudFormation provisions AWS resources from declarative YAML/JSON templates. A running instance of a template is a **stack**; updates are previewed with **change sets**; out-of-band modifications are found with **drift detection**; failures are handled by **rollback** (automatic, alarm-based or manual recovery). It is also the engine under SAM (transform) and CDK (synthesis). Use it for repeatable environments, and CI/CD of infrastructure.

## 2. Key concepts, limits, quotas, pricing dimensions
**Template sections**: `AWSTemplateFormatVersion`, `Description`, `Metadata`, `Parameters`, `Rules`, `Mappings`, `Conditions`, `Transform`, `Resources` (only required one), `Outputs`.

**Intrinsic functions (exam staples)**
| Function | Purpose |
|---|---|
| `Ref` | parameter value, or resource's default ID (e.g. function name, bucket name) |
| `Fn::GetAtt` | resource attribute (e.g. `Arn`, `DomainName`) |
| `Fn::Sub` | string substitution with `${Var}`, resource IDs, pseudo parameters (`AWS::Region`, `AWS::AccountId`, `AWS::StackName`) |
| `Fn::Join` / `Fn::Split` / `Fn::Select` | build/split/pick strings and lists |
| `Fn::FindInMap` | lookup in Mappings (e.g. region -> AMI) |
| `Fn::ImportValue` | read a value exported by another stack (same account and Region; export names unique per Region) |
| `Fn::GetStackOutput` | cross-account/cross-Region weak reference without Export |
| `Fn::If`, `Fn::Equals`, `Fn::And/Or/Not` | conditions |
| `Fn::Base64` | encode UserData; `Fn::Cidr`, `Fn::GetAZs`, `Fn::Length`, `Fn::ToJsonString`, `Fn::ForEach`, `Fn::Transform` also exist |

**Limits (docs)**: stacks per account 2,000 (increasable); resources per template 500; parameters 200; outputs 200; stack name 128 chars; template body in request 51,200 bytes (use S3 URL up to 1 MB); max 2,500 resources changed per deployment across nested stacks.

**Change sets**: create -> review -> execute (or delete). Drift-aware change sets exist. They do not guarantee the update succeeds (runtime failures).

**Drift**: resource statuses `IN_SYNC`, `MODIFIED`, `DELETED`, `NOT_CHECKED`; stack statuses `IN_SYNC`, `DRIFTED`, `NOT_CHECKED`. Does not recurse into nested stacks; run on nested stack directly. Only explicitly set property values are checked.

**Rollback**: on create failure the stack rolls back (`ROLLBACK_COMPLETE`, which must be deleted before retry) `[unverified in fetched page]`; on update failure `UPDATE_ROLLBACK_COMPLETE`. `UPDATE_ROLLBACK_FAILED` -> *Continue update rollback* (can skip resources with `ResourcesToSkip`). Rollback triggers: CloudWatch alarms, monitoring time 0 to 180 minutes. "Preserve successfully provisioned resources" option pauses rollback so you can Retry, Update or Roll back.

**Resource attributes**: `DeletionPolicy` (`Delete` default, `Retain`, `Snapshot`; RDS DBCluster / standalone DBInstance default to Snapshot), `UpdateReplacePolicy`, `DependsOn`, `CreationPolicy`/`UpdatePolicy`, `Metadata`.

**Pricing**: core stack operations on AWS resource types are free; you pay for resources (third-party/extension handlers have charges) `[unverified]`.

## 3. Architecture and integration patterns
- **SAM** = CloudFormation + `Transform: AWS::Serverless-2016-10-31`; `sam deploy` creates a change set and executes it.
- **CDK** synthesizes to CloudFormation templates and deploys them as stacks (CDKToolkit bootstrap stack).
- **Nested stacks** (`AWS::CloudFormation::Stack`) to reuse templates and stay under limits; **cross-stack references** with Export/ImportValue.
- **CI/CD**: CodePipeline CloudFormation action deploys stacks or change sets with manual approval between create and execute.
- **Custom resources**: Lambda-backed resources for logic CloudFormation lacks.
- **Parameters from SSM**: `AWS::SSM::Parameter::Value<String>` types resolve at deploy time `[unverified in fetched page]`.

## 4. Exam focus
**Signal keywords -> answer**
- "preview changes before applying" -> change set
- "detect manual changes" -> drift detection
- "roll back on alarm" -> rollback triggers (monitoring time)
- "stack stuck UPDATE_ROLLBACK_FAILED" -> Continue update rollback (skip resources)
- "keep bucket when stack deleted" -> `DeletionPolicy: Retain`
- "value from another stack" -> Export + `Fn::ImportValue`
- "get ARN of resource" -> `Fn::GetAtt`; "get ID/name" -> `Ref`
- "use the same template for dev and prod" -> Parameters, Mappings, Conditions
- "template too large / reuse" -> nested stacks or S3 template URL

**X vs Y**
| Pair | Difference |
|---|---|
| Ref vs GetAtt | default identifier vs specific attribute |
| ImportValue vs GetStackOutput | exports in same account+Region vs cross-account/Region weak reference |
| Change set vs drift | template-to-stack preview vs live-vs-template compare |
| Rollback trigger vs bake alarms in CodeDeploy | stack operation alarms vs deployment group alarms |
| DeletionPolicy vs UpdateReplacePolicy | stack deletion vs resource replacement during update |

**Traps**
- Ref on `AWS::Lambda::Function` returns name, not ARN.
- Changing a resource's logical ID replaces it (data loss for stateful resources).
- Drift detection does not cover nested stacks automatically and some resources are NOT_CHECKED.
- Change sets cannot predict runtime failures (custom resources, quotas not checked up front).
- You cannot update a stack in UPDATE_ROLLBACK_FAILED.

## 5. Security, governance, cost, and performance
- Use a **service role** for least-privilege stack operations; **stack policies** protect critical resources from updates; **termination protection** against deletion.
- Do not hardcode secrets: use dynamic references to Secrets Manager/SSM `[unverified in fetched page]`; `NoEcho` hides parameter values in console.
- Drift detection and change-set review are governance controls; CloudTrail logs API calls.
- Split big stacks (500-resource limit; faster updates); avoid hard-coded physical names so a template can deploy twice.

## 6. Diagram
Template -> change set review -> stack execution -> resources, with drift detection and rollback paths.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cfn-whatis-concepts.html (templates, stacks, change sets)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference.html (function list)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-ref.html (Ref)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-sub.html (Sub)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference-importvalue.html (ImportValue rules)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html (change sets)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html (drift)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-rollback-triggers.html (rollback triggers)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html (continue rollback)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-failure-options.html (preserve provisioned resources)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/troubleshooting.html (DELETE_FAILED, RetainResources)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-deletionpolicy.html (DeletionPolicy)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-limits.html (limits)
