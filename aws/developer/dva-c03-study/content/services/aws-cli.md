---
id: svc-aws-cli
kind: service
domain: services
title: "AWS CLI for developers"
tasks: ["4.1", "4.2"]
skills: []
services: ["AWS CLI"]
sources:
  - https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html
  - https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-pagination.html
  - https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html
diagram:
  nodes:
    - { id: cmd, label: "aws <service> <op>", x: 0, y: 0, what: "Command with options", why: "Calls the service API", tip: "Command-line options win over everything" }
    - { id: cred, label: "Credential resolution", x: 220, y: 0, what: "Options > env vars > assume role > web identity > IAM Identity Center > credentials file > custom process > config file > container > EC2 profile", why: "Decides which identity signs the call", tip: "Wrong profile = wrong account" }
    - { id: api, label: "Service API", x: 440, y: 0, what: "Returns pages + server-side filters", why: "Pagination and --filters happen here", tip: "--no-paginate returns only the first page" }
    - { id: q, label: "--query (JMESPath)", x: 660, y: 0, what: "Client-side filtering of the response", why: "Shape the output", tip: "Runs after the full response arrives" }
  edges:
    - { from: cmd, to: cred }
    - { from: cred, to: api, label: "SigV4" }
    - { from: api, to: q }
quiz:
  - q: "A script on a laptop has AWS_ACCESS_KEY_ID set in the environment, and runs 'aws s3 ls --profile dev'. Which credentials does the CLI use?"
    type: single
    options:
      - { text: "Those from the dev profile, because command-line options override environment variables", correct: true, explain: "Precedence: command line options, then environment variables, assume role, web identity, IAM Identity Center, credentials file, custom process, config file, container, instance profile." }
      - { text: "The environment variables", correct: false, explain: "Lower precedence than --profile." }
      - { text: "The EC2 instance profile", correct: false, explain: "Lowest precedence." }
      - { text: "It errors out", correct: false, explain: "No conflict error." }
    source: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html
  - q: "'aws s3api list-objects' on a bucket of 3,500 objects times out with large pages. How can the developer still list all objects with smaller requests?"
    type: single
    options:
      - { text: "Use --page-size to request fewer items per API call", correct: true, explain: "The CLI still retrieves the full list but makes more, smaller calls, reducing timeouts." }
      - { text: "Use --max-items 100 only", correct: false, explain: "Limits output, not page size per call." }
      - { text: "Use --no-paginate", correct: false, explain: "Returns just the first page (1,000)." }
      - { text: "Use --query", correct: false, explain: "Client-side; does not reduce call size." }
    source: https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-pagination.html
  - q: "Which distinguishes --filters from --query?"
    type: single
    options:
      - { text: "--filters is applied by the service (server-side); --query is JMESPath applied by the CLI after the response", correct: true, explain: "Server-side runs first and reduces transferred data; client-side runs on the returned data." }
      - { text: "Both are client-side", correct: false, explain: "Only --query." }
      - { text: "--query is faster on huge datasets", correct: false, explain: "Server-side is usually faster." }
      - { text: "--filters is JMESPath", correct: false, explain: "No." }
    source: https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html
  - q: "Which are recommended ways to give the CLI credentials? Choose TWO."
    type: multi
    options:
      - { text: "IAM Identity Center short-term credentials (aws configure sso / aws sso login)", correct: true, explain: "Listed as recommended short-term options." }
      - { text: "Temporary credentials from an EC2 instance profile when running on EC2", correct: true, explain: "Role-based temporary credentials via metadata." }
      - { text: "Long-term IAM user access keys in the credentials file", correct: false, explain: "Documented as not recommended." }
      - { text: "Hard-coded keys in scripts", correct: false, explain: "Insecure." }
      - { text: "Root account keys", correct: false, explain: "Never." }
    source: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html
  - q: "With --output text, a --query is applied per page. What surprising effect can this have?"
    type: single
    options:
      - { text: "The first matching element of each page can appear, giving unexpected extra output", correct: true, explain: "Docs warn text output is paginated before query; use json or additional tools like head." }
      - { text: "Results are truncated to 10 items", correct: false, explain: "No." }
      - { text: "Query is ignored", correct: false, explain: "It runs." }
      - { text: "Output is encrypted", correct: false, explain: "No." }
    source: https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html
---

## 1. What it is and when to use it
The AWS CLI (v2) is a unified command-line client for AWS APIs. Developers use it for scripting, CI jobs, quick troubleshooting (describe/get/tail logs) and deploying. Profiles in `~/.aws/config` and `~/.aws/credentials` select identities.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Credential/config precedence** (highest first): command-line options (`--profile --region --output`), environment variables, assume role, assume role with web identity, IAM Identity Center, credentials file, custom process, config file, container credentials (ECS task role), EC2 instance profile.
- **Recommended auth**: console credentials login, IAM Identity Center short-term credentials; IAM user long-term keys and external-process sourcing are not recommended.
- **Pagination**: server-side `--page-size`, `--max-items`, `--starting-token` (use `NextToken`), `--no-paginate` (first page only); default fetches all pages (S3 default page size 1000). Use equal `--page-size` and `--max-items` to avoid gaps/duplicates. Client pager: `cli_pager`, `AWS_PAGER`, `--no-cli-pager`.
- **Filtering**: server-side `--filters`/`--filter-expression` (service-specific, first) then client-side `--query` (JMESPath: `Volumes[?Size > \`20\`].VolumeId`, `sort_by`, flatten `[]`, multiselect hash `{Id:VolumeId}`).
- **Output**: json, yaml, yaml-stream, text, table.
- `--dry-run` (EC2 and some services): checks permissions without performing the action; returns `DryRunOperation` if allowed, `UnauthorizedOperation` if not `[unverified: not fetched]`.
- `aws sts get-caller-identity` shows the active identity `[unverified: not fetched]`. `aws logs tail` and `aws logs start-query` support troubleshooting `[unverified: not fetched]`.
- No charge for the CLI itself; you pay for the services called.

## 3. Architecture and integration patterns
- CI/CD runners assume roles (web identity/OIDC) rather than store keys.
- `aws ssm get-parameter --with-decryption`, `aws cloudformation deploy`, `aws lambda invoke`, `aws logs start-query` in scripts.
- AWS CloudShell gives a pre-authenticated CLI in the browser.

## 4. Exam focus
**Signal keywords -> answer**
- "which credentials win" -> option > env > role > ... > instance profile
- "timeouts listing many resources" -> `--page-size`
- "limit output to N / continue later" -> `--max-items` + `--starting-token`
- "filter on server to reduce data" -> `--filters`; "reshape JSON" -> `--query`
- "avoid long-term keys" -> IAM Identity Center / roles
- "test permissions safely" -> `--dry-run`

| X vs Y | X | Y |
|---|---|---|
| --filters vs --query | Server-side, service-specific | Client-side JMESPath |
| --max-items vs --page-size | Items printed | Items per API call |
| env vars vs profile | Lower precedence | Higher when --profile used |

**Traps**: `--no-paginate` returns one page; text output + query per page; env vars override credentials-file profile defaults but not an explicit `--profile`; region must match resource.

## 5. Security, governance, cost, and performance
- Prefer short-term credentials; never commit keys; use `credential_process` carefully.
- Least-privilege roles for CI; MFA via assume-role profiles.
- Server-side filtering and pagination tune performance for big lists.

## 6. Diagram
How a CLI command resolves credentials, calls the API with pagination/server-side filters, then applies --query.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-authentication.html (credential precedence)
- https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-pagination.html (pagination)
- https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html (--filters vs --query)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html (CLI usage example)
