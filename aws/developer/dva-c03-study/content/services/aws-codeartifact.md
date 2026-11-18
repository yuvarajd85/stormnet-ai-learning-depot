---
id: svc-aws-codeartifact
kind: service
domain: services
title: "AWS CodeArtifact for developers"
tasks: ["3.1", "3.3"]
skills: []
services: ["AWS CodeArtifact"]
sources:
  - https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/domains.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/repos-upstream.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/external-connection.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/tokens-authentication.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/npm-auth.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/python-configure-pip.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/package-origin-controls.html
diagram:
  nodes:
    - { id: pub, label: "Public registry", x: 0, y: 0, what: "npmjs.com, PyPI, Maven Central", why: "Source of open-source packages", tip: "Only one external connection per repository" }
    - { id: up, label: "Upstream repository", x: 220, y: 0, what: "Intermediate repo with the external connection", why: "Caches and retains packages", tip: "Up to 10 upstream repositories per repository" }
    - { id: team, label: "Team repository", x: 440, y: 0, what: "Repo your build points at; also holds private packages", why: "Single endpoint for all dependencies", tip: "All repos belong to one domain" }
    - { id: dom, label: "Domain", x: 440, y: 120, what: "Groups repositories; stores each asset once; org-wide policies", why: "Cross-account sharing and dedup", tip: "Recommend one production domain" }
    - { id: token, label: "Auth token", x: 660, y: -60, what: "From GetAuthorizationToken or aws codeartifact login", why: "Package managers authenticate with it", tip: "Default 12 h, range 15 min to 12 h" }
    - { id: build, label: "CodeBuild / developer", x: 660, y: 60, what: "npm, pip, Maven, Gradle, NuGet, twine", why: "Installs and publishes packages", tip: "Pair with package origin controls against dependency substitution" }
  edges:
    - { from: pub, to: up, label: "external connection" }
    - { from: up, to: team, label: "upstream" }
    - { from: dom, to: team, label: "contains" }
    - { from: token, to: build, label: "authenticates" }
    - { from: team, to: build, label: "install / publish" }
quiz:
  - q: "A company wants builds to use only one endpoint for both internal npm packages and open-source packages, with public packages cached so builds survive an npmjs outage. What should they configure?"
    type: single
    options:
      - { text: "A CodeArtifact repository with an upstream repository that has an external connection to npmjs", correct: true, explain: "CodeArtifact fetches and stores packages on demand from the public repository; downstream repos use a single endpoint." }
      - { text: "An S3 bucket with a bucket policy", correct: false, explain: "Not a package manager repository." }
      - { text: "ECR with pull-through cache", correct: false, explain: "That is for container images." }
      - { text: "A Lambda layer", correct: false, explain: "Layers share libraries between functions but are not a package repository." }
    source: https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html
  - q: "A build job fails with an authorization error for npm after running a long pipeline. The token was fetched with default settings in the first stage 13 hours earlier. Why?"
    type: single
    options:
      - { text: "CodeArtifact authorization tokens last 12 hours by default and must be re-fetched", correct: true, explain: "Default validity is 12 hours; configurable between 15 minutes and 12 hours." }
      - { text: "Tokens expire after 1 hour", correct: false, explain: "Default is 12 hours." }
      - { text: "Tokens never expire", correct: false, explain: "They expire." }
      - { text: "npm cannot use CodeArtifact", correct: false, explain: "npm is supported." }
    source: https://docs.aws.amazon.com/codeartifact/latest/ug/tokens-authentication.html
  - q: "An attacker publishes a public package with the same name as an internal package at a higher version number. Which CodeArtifact feature helps prevent the build from ingesting it?"
    type: single
    options:
      - { text: "Package origin controls (publish: allow, upstream: block for the internal package)", correct: true, explain: "Origin controls limit how versions can be added; when allowing both publishing and ingestion you are exposed to dependency substitution attacks." }
      - { text: "Domain encryption keys", correct: false, explain: "Encryption does not govern origin." }
      - { text: "Repository tags", correct: false, explain: "Tags are for organization." }
      - { text: "Increasing token lifetime", correct: false, explain: "Irrelevant." }
    source: https://docs.aws.amazon.com/codeartifact/latest/ug/package-origin-controls.html
  - q: "Which statements about CodeArtifact structure are correct? Choose TWO."
    type: multi
    options:
      - { text: "Every repository belongs to a single domain, and an asset is stored once per domain", correct: true, explain: "Domains manage multiple repositories and store each asset only once." }
      - { text: "A repository can have up to 10 upstream repositories but only one external connection", correct: true, explain: "Documented difference between upstream repositories and external connections." }
      - { text: "A repository supports only one package format", correct: false, explain: "Repositories are polyglot." }
      - { text: "There is a cap of 1,000 packages per repository", correct: false, explain: "Docs state no limits on number or total size of packages stored." }
      - { text: "Every repository needs its own separate domain", correct: false, explain: "A domain contains many repositories and stores assets once." }
    source: https://docs.aws.amazon.com/codeartifact/latest/ug/repos-upstream.html
  - q: "What is the simplest way for a developer's machine to configure pip with a CodeArtifact repository and a fresh token?"
    type: single
    options:
      - { text: "aws codeartifact login --tool pip with the domain and repository", correct: true, explain: "The login command fetches a token using GetAuthorizationToken and configures the package manager in one step." }
      - { text: "Copy IAM access keys into pip.conf", correct: false, explain: "CodeArtifact uses a token, not long-lived keys." }
      - { text: "Use the root user to call GetAuthorizationToken", correct: false, explain: "Root users cannot call GetAuthorizationToken." }
      - { text: "Download packages manually from PyPI", correct: false, explain: "Defeats the purpose." }
    source: https://docs.aws.amazon.com/codeartifact/latest/ug/python-configure-pip.html
---

## 1. What it is and when to use it
AWS CodeArtifact is a managed artifact repository for software packages (npm/yarn, pip/twine, Maven/Gradle, NuGet and others). It stores private packages, proxies and caches public registries (npmjs.com, Maven Central, PyPI), and integrates with IAM. Use it when a build must get dependencies from a controlled, always-available source or when teams share proprietary libraries.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Domain**: groups repositories across accounts, applies org-wide policies, stores each asset once. Recommended: one production domain, optionally a preproduction domain.
- **Repository**: polyglot (any package format); belongs to one domain; no limits on number or total size of packages stored.
- **Upstream repositories**: up to 10 per repository; downstream repos get packages from upstream through a single endpoint; requires `AssociateWithDownstreamRepository` permission on the upstream. Upstream priority order controls lookup.
- **External connection**: one per repository, to a public repository (npmjs, Maven Central, PyPI...); packages are fetched on demand and retained.
- **Authorization token**: `GetAuthorizationToken` (`aws codeartifact get-authorization-token`) or `aws codeartifact login --tool npm|pip|...`; default 12 hours, configurable 15 minutes to 12 hours; root users cannot call it.
- **Package origin controls**: per package `publish` and `upstream` allow/block; first publish of an internal package sets Publish: Allow and Upstream: Block (blocks external versions with same name).
- **Pricing dimensions**: storage per GB-month, requests, data transfer out `[unverified exact rates]`.

## 3. Architecture and integration patterns
- **Build pipeline**: CodeBuild assumes a role with `codeartifact:GetAuthorizationToken`, `codeartifact:GetRepositoryEndpoint`, `codeartifact:ReadFromRepository` and `sts:GetServiceBearerToken`, runs `aws codeartifact login`, then `npm install` / `pip install`.
- **Publish internal libraries** from CI with `npm publish`, `twine upload`, `mvn deploy`; consumers pull via the same endpoint.
- **Layer vs CodeArtifact**: Lambda layers share packaged libraries at runtime; CodeArtifact supplies packages at build time (3.1.1 dependency management).
- **Multi-account**: domain policy and repository policies allow cross-account reads; use `--domain-owner`.

## 4. Exam focus
**Signal keywords -> answer**
- "private npm/pip/Maven repository", "share internal libraries" -> CodeArtifact
- "proxy/cache public packages", "survive public registry outage" -> upstream + external connection
- "dependency confusion / substitution attack" -> package origin controls
- "token expires after 12 hours" -> authorization token default lifetime
- "container images" -> ECR, not CodeArtifact

**X vs Y**
| Pair | Difference |
|---|---|
| CodeArtifact vs ECR | software packages vs container images |
| CodeArtifact vs S3 | package-manager protocols, versions, upstreams vs raw objects |
| Upstream vs external connection | other CodeArtifact repo (up to 10) vs public registry (1) |
| CodeArtifact vs Lambda layer | build-time dependency source vs runtime library bundle |

**Traps**
- Tokens expire; long jobs must re-login.
- Allowing both publish and public ingestion for the same package enables substitution attacks.
- Repositories are not limited by size or count of packages.
- Root user cannot get a token.

## 5. Security, governance, cost, and performance
- IAM and resource policies on domains and repositories; encryption with KMS (AWS managed or customer managed key) `[unverified in fetched page]`.
- Use origin controls and package groups; audit via CloudTrail.
- Caching in upstream repos cuts external egress and speeds builds.
- Prefer single production domain to avoid duplicate storage.

## 6. Diagram
Public registry -> upstream with external connection -> team repository inside a domain -> build tools authenticated by a short-lived token.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html (overview)
- https://docs.aws.amazon.com/codeartifact/latest/ug/domains.html (domains)
- https://docs.aws.amazon.com/codeartifact/latest/ug/repos-upstream.html (upstream limits)
- https://docs.aws.amazon.com/codeartifact/latest/ug/external-connection.html (external connection)
- https://docs.aws.amazon.com/codeartifact/latest/ug/tokens-authentication.html (token lifetime)
- https://docs.aws.amazon.com/codeartifact/latest/ug/npm-auth.html (npm login)
- https://docs.aws.amazon.com/codeartifact/latest/ug/python-configure-pip.html (pip)
- https://docs.aws.amazon.com/codeartifact/latest/ug/package-origin-controls.html (origin controls)
