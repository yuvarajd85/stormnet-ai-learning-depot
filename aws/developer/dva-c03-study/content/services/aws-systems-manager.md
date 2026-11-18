---
id: svc-aws-systems-manager
kind: service
domain: services
title: "AWS Systems Manager for developers"
tasks: ["4.1", "4.2"]
skills: []
services: ["AWS Systems Manager"]
sources:
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html
  - https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html
diagram:
  nodes:
    - { id: dev, label: "Developer / CI", x: 0, y: 0, what: "Uses console, CLI or SDK", why: "Entry to SSM tools", tip: "Access via IAM, no SSH keys" }
    - { id: ps, label: "Parameter Store", x: 220, y: 0, what: "Hierarchical config and SecureString secrets", why: "Externalize config from code", tip: "Standard 4 KB / advanced 8 KB" }
    - { id: sm, label: "Session Manager", x: 220, y: 200, what: "Shell on managed nodes", why: "No inbound ports, bastion or SSH keys", tip: "Logs to S3 / CloudWatch Logs; needs SSM Agent" }
    - { id: rc, label: "Run Command", x: 440, y: 200, what: "Run documents on many nodes", why: "Remote ops at scale", tip: "Free on EC2 nodes" }
    - { id: node, label: "Managed node (EC2)", x: 660, y: 100, what: "SSM Agent + instance profile", why: "Required for SM/RC", tip: "Profile permissions are the usual failure" }
    - { id: app, label: "App / Lambda", x: 440, y: 0, what: "GetParameter at runtime", why: "Reads config", tip: "Cache values to cut calls" }
  edges:
    - { from: dev, to: ps }
    - { from: dev, to: sm }
    - { from: dev, to: rc }
    - { from: sm, to: node }
    - { from: rc, to: node }
    - { from: ps, to: app, label: "GetParameter" }
quiz:
  - q: "An engineer needs shell access to private EC2 instances with no open inbound ports, no bastion host and no SSH keys, and with session logs. Which service?"
    type: single
    options:
      - { text: "Systems Manager Session Manager", correct: true, explain: "Provides IAM-controlled access without inbound ports, bastions or SSH keys, with logging to S3 and CloudWatch Logs." }
      - { text: "EC2 Instance Connect over port 22 only", correct: false, explain: "Requires inbound SSH." }
      - { text: "Run Command", correct: false, explain: "Runs documents but is not an interactive shell." }
      - { text: "CloudShell", correct: false, explain: "A browser shell for the CLI, not a node login." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html
  - q: "A configuration value is 6 KB and must be stored in Parameter Store with a policy to expire it. Which tier?"
    type: single
    options:
      - { text: "Advanced", correct: true, explain: "Advanced allows 8 KB values and parameter policies; standard is 4 KB and has no policies." }
      - { text: "Standard", correct: false, explain: "4 KB max, no policies." }
      - { text: "Standard with compression", correct: false, explain: "Not a feature." }
      - { text: "Either", correct: false, explain: "Tiers differ." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
  - q: "Which statements about Parameter Store tiers are true? Choose TWO."
    type: multi
    options:
      - { text: "A standard parameter can be upgraded to advanced", correct: true, explain: "Allowed at any time." }
      - { text: "An advanced parameter cannot be downgraded to standard", correct: true, explain: "Downgrade would truncate data and drop policies; delete and recreate instead." }
      - { text: "Standard allows 100,000 parameters per Region", correct: false, explain: "10,000 standard; 100,000 advanced." }
      - { text: "Advanced parameters are free", correct: false, explain: "Charges apply." }
      - { text: "Standard supports cross-account sharing", correct: false, explain: "Only advanced." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
  - q: "Run Command on a new EC2 instance never starts. Which is the most likely prerequisite missing?"
    type: single
    options:
      - { text: "The instance is not a configured managed node (SSM Agent and an instance profile with SSM permissions)", correct: true, explain: "A managed node must be configured for Systems Manager." }
      - { text: "CloudTrail is disabled", correct: false, explain: "Not required." }
      - { text: "A NAT-less VPC only", correct: false, explain: "Endpoints can be used; not the main cause." }
      - { text: "Parameter Store advanced tier", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html
  - q: "Session Manager used with port forwarding or SSH: can session content be logged?"
    type: single
    options:
      - { text: "No, logging is not available for port-forwarding or SSH sessions", correct: true, explain: "SSH encrypts data inside the TLS tunnel; Session Manager just tunnels it." }
      - { text: "Yes to S3 only", correct: false, explain: "Not available." }
      - { text: "Yes to CloudWatch Logs only", correct: false, explain: "Not available." }
      - { text: "Yes, with KMS", correct: false, explain: "Still unavailable." }
    source: https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html
---

## 1. What it is and when to use it
Systems Manager is an operations hub. At developer level you use **Parameter Store** (config/secrets), **Session Manager** (shell without SSH) and **Run Command** (remote commands), plus Automation runbooks (also suggested by CloudWatch investigations and used as alarm actions via OpsItems).

## 2. Key concepts, limits, quotas, pricing dimensions
| Item | Standard | Advanced |
|---|---|---|
| Parameters per account/Region | 10,000 | 100,000 |
| Max value | 4 KB | 8 KB |
| Parameter policies (expiration etc.) | No | Yes |
| Cross-account sharing | No | Yes |
| Cost | none | charged |
- Default tier setting (Standard / Advanced / Intelligent-Tiering) applies to new parameters; upgrade standard -> advanced allowed, never back. Data types `url`, `json`, `jsonc` need advanced. Throughput (request rate) is separate from tier.
- Types: String, StringList, SecureString (KMS) `[unverified: types list not fetched]`. Hierarchy like `/myapp/prod/db/url`.
- **Session Manager**: IAM access, TLS 1.2, SigV4, port forwarding, supports EC2 and hybrid nodes, logs to CloudTrail/S3/CloudWatch Logs, EventBridge/SNS for start/stop; AWS CLI needs Session Manager plugin.
- **Run Command**: managed nodes only; free on EC2; eventual consistency API; EventBridge supported as event and target.

## 3. Architecture and integration patterns
- App reads `/app/env/*` via `GetParameter(s)ByPath` (cache; use `--with-decryption` for SecureString); CloudFormation can reference SSM parameters; Lambda extensions can cache.
- CI/CD: CodeBuild/CodeDeploy read parameters; Run Command used to bootstrap or collect logs.
- Operations: alarm -> OpsItem or Automation runbook.

## 4. Exam focus
**Signal keywords -> answer**
- "no SSH keys / no bastion / no inbound ports" -> Session Manager
- "run a script on fleet of instances" -> Run Command
- "externalize configuration, free" -> Parameter Store standard
- "secret rotation" -> Secrets Manager (not Parameter Store)
- ">4 KB value or policies/expiration" -> advanced parameter

| X vs Y | Parameter Store | Secrets Manager |
|---|---|---|
| Rotation | no built-in | built-in |
| Cost | standard free | per secret |
| Use | config + simple secrets | credentials needing rotation |

**Traps**: managed node needs instance profile and agent; advanced cannot be downgraded; Session Manager SSH/port-forward sessions are not logged; Systems Manager is not for application tracing.

## 5. Security, governance, cost, and performance
- IAM controls who can start sessions or send commands; restrict by tags.
- SecureString with KMS key policy; least-privilege `ssm:GetParameter` on path.
- VPC endpoints (PrivateLink) for nodes without internet.
- Cost: advanced parameters and high throughput incur charges.

## 6. Diagram
Developer tools (Parameter Store, Session Manager, Run Command) and how they reach apps and managed nodes.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html (tiers)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html (Session Manager)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html (Run Command)
- https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html (OpsItem/incident alarm actions)
