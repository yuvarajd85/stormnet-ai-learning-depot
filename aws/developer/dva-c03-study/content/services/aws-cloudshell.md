---
id: svc-aws-cloudshell
kind: service
domain: services
title: "AWS CloudShell for developers"
tasks: ["4.1"]
skills: []
services: ["AWS CloudShell"]
sources:
  - https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
  - https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html
diagram:
  nodes:
    - { id: user, label: "Console user", x: 0, y: 0, what: "Signed in with IAM principal", why: "CloudShell inherits console credentials", tip: "No access keys to configure" }
    - { id: cs, label: "CloudShell session", x: 220, y: 0, what: "Browser shell (Bash/PowerShell/Zsh) with CLI preinstalled", why: "Quick ops without local setup", tip: "Session ends after 20-30 min inactivity" }
    - { id: home, label: "$HOME persistent storage", x: 440, y: 0, what: "1 GB per Region, free", why: "Keep scripts between sessions", tip: "Deleted after 120 days of non-use in that Region" }
    - { id: aws, label: "AWS APIs", x: 660, y: 0, what: "CLI/SDK calls", why: "Troubleshoot, deploy", tip: "Outbound internet allowed; no inbound ports" }
  edges:
    - { from: user, to: cs }
    - { from: cs, to: home }
    - { from: cs, to: aws }
quiz:
  - q: "How much persistent storage does each CloudShell Region provide, and what happens when it is unused?"
    type: single
    options:
      - { text: "1 GB per Region, free; deleted 120 days after the last session in that Region", correct: true, explain: "Launching CloudShell again in that Region before the deadline prevents deletion." }
      - { text: "10 GB shared across Regions", correct: false, explain: "It is per Region." }
      - { text: "1 GB, never deleted", correct: false, explain: "120-day cleanup applies." }
      - { text: "512 MB billed per GB-month", correct: false, explain: "It is free." }
    source: https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
  - q: "A developer without local tooling needs to run quick aws commands using their console permissions. Best option?"
    type: single
    options:
      - { text: "AWS CloudShell", correct: true, explain: "Browser-based shell with CLI pre-installed using the signed-in credentials." }
      - { text: "Session Manager to an EC2 instance", correct: false, explain: "Requires an instance." }
      - { text: "Create IAM user keys and install the CLI", correct: false, explain: "Unnecessary long-term keys." }
      - { text: "CodeBuild", correct: false, explain: "CI service." }
    source: https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
  - q: "Which CloudShell restrictions are documented? Choose TWO."
    type: multi
    options:
      - { text: "Up to 10 concurrent shells per Region", correct: true, explain: "Default quota; increase via Service Quotas." }
      - { text: "No inbound access; outbound internet allowed", correct: true, explain: "No public IP or inbound ports." }
      - { text: "Sessions run indefinitely", correct: false, explain: "Inactive 20-30 minutes ends it; ~12 hours max." }
      - { text: "VPC environments keep persistent storage", correct: false, explain: "They do not." }
      - { text: "Unlimited monthly usage", correct: false, explain: "There is a monthly usage quota per Region." }
    source: https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
  - q: "A long-running data job must continue for hours while you close the browser. Is CloudShell suitable?"
    type: single
    options:
      - { text: "No, running processes do not count as activity and sessions end after inactivity (and about 12 hours max); use EC2/CodeBuild", correct: true, explain: "AWS recommends EC2 for tasks needing flexible timeouts." }
      - { text: "Yes, processes keep the session alive", correct: false, explain: "Processes do not count as interactions." }
      - { text: "Yes, if you pay for it", correct: false, explain: "No extra charge option." }
      - { text: "Yes, through $HOME persistence", correct: false, explain: "Storage persists, processes do not." }
    source: https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
  - q: "A developer has used CloudShell in us-east-1 and eu-west-1 but now works only in eu-west-1. What happens to the us-east-1 home directory?"
    type: single
    options:
      - { text: "It is deleted automatically 120 days after the last session there unless CloudShell is launched again in that Region", correct: true, explain: "Persistent storage is per Region with a 120-day retention after the last session." }
      - { text: "It is copied to eu-west-1", correct: false, explain: "No cross-Region sync." }
      - { text: "It is kept forever", correct: false, explain: "120-day cleanup." }
      - { text: "It is deleted after 30 minutes", correct: false, explain: "That is the idle session timeout." }
    source: https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html
---

## 1. What it is and when to use it
CloudShell is a browser-based, pre-authenticated shell with the AWS CLI and common tools. Use it for quick troubleshooting, one-off CLI commands and small scripts without installing anything locally or creating access keys.

## 2. Key concepts, limits, quotas, pricing dimensions
- Persistent storage: 1 GB per Region, free, in `$HOME`; deleted 120 days after last session in that Region; VPC environments have no persistent storage.
- Concurrent shells: 10 per Region (quota adjustable); monthly usage quota per Region; command size 65,412 characters.
- Sessions end after 20-30 minutes of inactivity (10 in GovCloud); processes do not count as activity; about 12 hours maximum.
- Up to 2 VPC environments per IAM principal; access private VPC resources.
- Network: outbound internet yes, inbound no, no public IP.
- No extra charge for the service itself `[unverified: pricing page not fetched]`.

## 3. Architecture and integration patterns
- Quick `aws ... --query` checks, `aws logs start-query`, `sam`/`cdk` small deployments (preinstalled tools list in docs `[unverified]`).
- Transfer files via upload/download or S3 for large files.
- Restrict via IAM policies (deny `cloudshell:*` for untrusted users).

## 4. Exam focus
**Signal keywords -> answer**
- "browser-based CLI, no local install, uses console credentials" -> CloudShell
- "persist scripts between sessions" -> $HOME 1 GB
- "access private VPC resources from the shell" -> CloudShell VPC environment

| X vs Y | CloudShell | Local CLI / EC2 |
|---|---|---|
| Credentials | Console session | Profiles/roles |
| Long jobs | Not suited | Suited |
| Setup | None | Install + configure |

**Traps**: data not shared across Regions; idle timeout; outbound internet can exfiltrate data (restrict users with IAM).

## 5. Security, governance, cost, and performance
- Governed by IAM permissions of the signed-in principal; actions logged in CloudTrail `[unverified]`.
- Control who can use via IAM; consider data exfiltration risk.

## 6. Diagram
Console identity -> CloudShell session with persistent $HOME -> AWS APIs.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html (quotas and restrictions)
- https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html (CLI credential concepts)
