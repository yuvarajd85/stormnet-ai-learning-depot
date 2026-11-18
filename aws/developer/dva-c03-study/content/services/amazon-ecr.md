---
id: svc-amazon-ecr
kind: service
domain: services
title: "Amazon ECR for developers"
tasks: ["3.1", "3.2", "3.3"]
skills: []
services: ["Amazon ECR"]
sources:
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/lifecycle_policy_examples.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-basic.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-enhanced.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/registry_auth.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/repository-policies.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/service-quotas.html
  - https://docs.aws.amazon.com/lambda/latest/dg/images-create.html
diagram:
  nodes:
    - { id: dev, label: "Developer / CodeBuild", x: 0, y: 0, what: "Builds the image from a Dockerfile", why: "Source of every pushed image", tip: "Tag with commit SHA, not only latest" }
    - { id: auth, label: "get-login-password", x: 220, y: 0, what: "GetAuthorizationToken gives a registry token", why: "docker login to the private registry", tip: "Token valid 12 hours, Region-scoped" }
    - { id: repo, label: "ECR private repository", x: 440, y: 0, what: "Stores images, tags, manifests", why: "Central, IAM-controlled registry", tip: "Set tag immutability to stop overwrites" }
    - { id: scan, label: "Image scanning", x: 660, y: -100, what: "Basic (CVE) or enhanced (Amazon Inspector)", why: "Find vulnerabilities on push", tip: "Enhanced = continuous, OS plus language packages" }
    - { id: life, label: "Lifecycle policy", x: 660, y: 100, what: "Rules expire old or untagged images", why: "Control storage cost", tip: "Applies within 24 hours; preview first" }
    - { id: run, label: "Lambda / ECS / EKS", x: 880, y: 0, what: "Pull the image to run workloads", why: "Deploy containers from the registry", tip: "Lambda images max 10 GB and need a runtime interface client" }
  edges:
    - { from: dev, to: auth, label: "login" }
    - { from: auth, to: repo, label: "docker push" }
    - { from: repo, to: scan, label: "scan on push" }
    - { from: repo, to: life, label: "evaluates" }
    - { from: repo, to: run, label: "pull" }
quiz:
  - q: "A pipeline job fails midway through a long image push with an authorization error, although the job logged in at the start. The build ran for 13 hours due to a stuck step. What is the most likely cause?"
    type: single
    options:
      - { text: "The ECR registry authorization token expired after 12 hours", correct: true, explain: "A token from GetAuthorizationToken / aws ecr get-login-password is valid for 12 hours." }
      - { text: "ECR limits repositories to 10 GB per push", correct: false, explain: "Layers can be up to 52,000 MiB; there is no 10 GB push cap." }
      - { text: "Tag immutability blocked the push", correct: false, explain: "That would return ImageTagAlreadyExistsException, not an auth error." }
      - { text: "Enhanced scanning locks the repository", correct: false, explain: "Scanning does not lock pushes." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/registry_auth.html
  - q: "A developer wants a repository to reject pushes that reuse an existing tag, except for a moving tag named 'latest'. Which setting is correct?"
    type: single
    options:
      - { text: "Set image tag mutability to IMMUTABLE_WITH_EXCLUSION with a wildcard filter matching 'latest'", correct: true, explain: "ECR supports IMMUTABLE with exclusion filters so selected tags can still be overwritten." }
      - { text: "IMMUTABLE only", correct: false, explain: "Plain IMMUTABLE applies to all tags, including latest." }
      - { text: "MUTABLE", correct: false, explain: "Allows overwriting of every tag." }
      - { text: "A lifecycle rule on 'latest'", correct: false, explain: "Lifecycle expires images; it does not control overwrites." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html
  - q: "Rule A (priority 1) expires untagged images older than 14 days. Rule B (priority 2) keeps only the newest 50 images matching tag prefix 'dev'. Which statement about evaluation is correct?"
    type: single
    options:
      - { text: "All rules are evaluated together, then applied by priority; an image is affected by at most one rule, and a lower priority number wins", correct: true, explain: "Docs: all rules evaluated at the same time, applied by priority; an image is expired by exactly one or zero rules." }
      - { text: "Rules run sequentially and the last rule wins", correct: false, explain: "Priority decides, and lower number has higher priority." }
      - { text: "Both rules can expire the same image twice", correct: false, explain: "An image is expired or archived by exactly one or zero rules." }
      - { text: "Policies take effect instantly", correct: false, explain: "Images expire within 24 hours after meeting criteria." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
  - q: "A security team needs continuous vulnerability scanning of container images including programming-language packages, with notifications when new CVEs appear. What should they use?"
    type: single
    options:
      - { text: "ECR enhanced scanning (Amazon Inspector integration) with continuous scan filters", correct: true, explain: "Enhanced scanning covers OS and language package vulnerabilities, supports scan on push and continuous scan, and events go to EventBridge." }
      - { text: "ECR basic scanning with manual scans", correct: false, explain: "Basic scanning covers OS vulnerabilities; an image can be scanned once per 24 hours." }
      - { text: "CloudTrail data events", correct: false, explain: "CloudTrail audits API calls, it does not scan images." }
      - { text: "Replication rules", correct: false, explain: "Replication copies images across Regions/accounts." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-enhanced.html
  - q: "Which are requirements or limits for a container image used by Lambda? Choose TWO."
    type: multi
    options:
      - { text: "The image must include a runtime interface client for the language", correct: true, explain: "Docs: to make the image compatible with Lambda you must include a runtime interface client." }
      - { text: "Maximum uncompressed image size is 10 GB including all layers", correct: true, explain: "Lambda supports a maximum uncompressed image size of 10 GB." }
      - { text: "Images must be stored in Amazon S3", correct: false, explain: "Lambda container images come from ECR." }
      - { text: "Only AWS-provided base images are allowed", correct: false, explain: "Non-AWS base images work if they implement the runtime interface client." }
      - { text: "Lambda layers can be attached to container images", correct: false, explain: "Layers apply to .zip functions; container images bundle dependencies." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/images-create.html
  - q: "A company wants images pushed in us-east-1 to be available in eu-west-1 and in a second AWS account for disaster recovery without custom code. Which ECR feature fits?"
    type: single
    options:
      - { text: "Private registry replication (cross-Region and cross-account), with a registry permissions policy in the destination account", correct: true, explain: "ECR supports cross-Region and cross-account replication; cross-account requires the destination to allow it via registry permissions policy." }
      - { text: "Copy the repository with S3 CRR", correct: false, explain: "ECR repositories are not S3 buckets you control." }
      - { text: "Lifecycle policy with a destination Region", correct: false, explain: "Lifecycle rules only expire or archive." }
      - { text: "A repository policy denying pulls", correct: false, explain: "Repository policies control access, not copying." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
---

## 1. What it is and when to use it
Amazon Elastic Container Registry (ECR) is the AWS-managed, IAM-integrated registry for container images and OCI artifacts. Developers push images built from Dockerfiles, then deploy them to Lambda (container images), ECS, EKS or Fargate. Use ECR whenever the exam mentions container images, image tags, vulnerability scanning of images, or cleaning up old images.

## 2. Key concepts, limits, quotas, pricing dimensions
| Item | Value (per docs) |
|---|---|
| Registry token | 12 hours, Region-scoped (`aws ecr get-login-password`) |
| Images per repository | 100,000 (adjustable) |
| Repositories per Region | 100,000 (adjustable) |
| Tags per image | 1,000 |
| Max layer size | 52,000 MiB |
| Rules per lifecycle policy | 50; policy length 30,720 characters |
| Basic scans | 100,000 per 24 h per Region; 1 scan per image per 24 h |
| Replication | 25 rules per configuration; 25 unique destinations; 100 filters per rule |
| Pull through cache rules | 50 per registry |

- **Tagging**: mutable by default; `IMMUTABLE` blocks overwrites (`ImageTagAlreadyExistsException`); `IMMUTABLE_WITH_EXCLUSION` and `MUTABLE` with exclusion filters allow exceptions (wildcards).
- **Lifecycle policies** (JSON): rule `rulePriority`, `selection` (`tagStatus` tagged/untagged/any, `tagPrefixList` or `tagPatternList` but not both, `countType` `imageCountMoreThan`, `sinceImagePushed`, `sinceImagePulled`, `countUnit`, `countNumber`) and `action` expire (or archive). Lower priority number = higher priority. Max four `*` wildcards per pattern. Use the preview before applying. Images referenced by a manifest list are not expired until the list is.
- **Scanning**: basic (AWS native, CVEs from 50+ feeds, scan on push or manual, OS focus) vs enhanced (Amazon Inspector, OS + programming-language packages, scan on push and continuous, extra Inspector charge, EventBridge events). Configure at private registry level with filters.
- **Access**: IAM identity policies plus repository (resource) policies; cross-account pulls need both sides.
- **Pricing dimensions**: storage per GB-month and data transfer out; Inspector charges for enhanced scanning `[unverified exact rates]`.

## 3. Architecture and integration patterns
- **CI/CD**: CodeBuild logs in with `aws ecr get-login-password | docker login`, builds, tags with commit SHA, pushes; CodePipeline/CodeDeploy or ECS service updates the task definition image URI.
- **Lambda container functions**: `PackageType: Image` with the ECR image URI; Lambda must have pull permissions (ECR repository policy or IAM); images up to 10 GB; keep manifest under 25,400 bytes by minimising layers.
- **Multi-environment**: promote the same digest across dev/test/prod; use tags such as `v1.4.2`, `sha-abc123`; environments as tags or separate repositories.
- **SAM**: `sam deploy` can create a managed ECR repository for image functions; `sam build` builds images.
- **Replication / pull-through cache** for DR and public registry mirroring.

## 4. Exam focus
**Signal keywords -> answer**
- "prevent tag overwrite", "ImageTagAlreadyExistsException" -> tag immutability
- "delete old / untagged images automatically", "reduce storage cost" -> lifecycle policy (verify with preview)
- "scan on push for CVEs" -> basic scanning; "continuous, language packages, Inspector" -> enhanced scanning
- "docker login expires after 12 hours" -> GetAuthorizationToken
- "Lambda from container, 10 GB" -> ECR image + runtime interface client
- "copy images to another Region/account" -> replication

**X vs Y**
| Pair | Difference |
|---|---|
| Basic vs enhanced scanning | OS CVEs, manual or on push vs OS + language, continuous, Inspector |
| Lifecycle `imageCountMoreThan` vs `sinceImagePushed` | keep N newest vs age in days |
| Repository policy vs IAM policy | resource-based (cross-account) vs identity-based |
| ECR vs Docker Hub | private IAM-integrated vs public registry rate limits |

**Traps**
- Lifecycle policy is not immediate: up to 24 hours.
- Tag immutability is repo-wide, with only exclusion filters as exceptions.
- A rule uses tag prefix list OR pattern list, not both.
- Switching scanning type resets existing scan configuration.
- Lambda cannot pull images from other registries (ECR is required).

## 5. Security, governance, cost, and performance
- Enable scan on push, KMS encryption (set at creation, cannot change later), least-privilege repository policies.
- Use immutable tags for production repos; deploy by digest for reproducibility.
- Lifecycle policies and replication scope control storage/transfer cost.
- Keep images small (multi-stage builds, minimal bases) to speed Lambda cold start and ECS pull time.

## 6. Diagram
Push/pull flow: build, authenticate (12 h token), push to repository, scan, lifecycle cleanup, pull by Lambda/ECS/EKS.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html (ECR overview)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html (lifecycle evaluation)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/lifecycle_policy_examples.html (policy examples)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html (tag immutability)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning.html (scan types)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-basic.html (basic scanning)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-enhanced.html (enhanced scanning)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/registry_auth.html (auth token 12 h)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html (replication)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/repository-policies.html (repository policies)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/service-quotas.html (quotas)
- https://docs.aws.amazon.com/lambda/latest/dg/images-create.html (Lambda container images)
