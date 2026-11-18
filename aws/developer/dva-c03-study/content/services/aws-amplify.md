---
id: svc-aws-amplify
kind: service
domain: services
title: "AWS Amplify for developers"
tasks: ["3.2", "3.3"]
skills: []
services: ["AWS Amplify"]
sources:
  - https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/multi-environments.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/pr-previews.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/environment-variables.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/running-tests.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/redirects.html
diagram:
  nodes:
    - { id: git, label: "Git repository", x: 0, y: 0, what: "GitHub, Bitbucket, GitLab or AWS CodeCommit", why: "Source for continuous deployment", tip: "Every push to a connected branch triggers a build" }
    - { id: build, label: "Build (amplify.yml)", x: 220, y: 0, what: "preBuild, build, test phases; artifacts baseDirectory", why: "Compile and test the app", tip: "amplify.yml in repo overrides console build settings" }
    - { id: test, label: "Cypress E2E tests", x: 440, y: -100, what: "preTest, test, postTest with mochawesome report", why: "Catch regressions before release", tip: "Only Cypress is supported" }
    - { id: main, label: "main branch", x: 440, y: 0, what: "Production deployment at main.appid.amplifyapp.com", why: "Release environment", tip: "Atomic deployments avoid partial updates" }
    - { id: dev, label: "dev / feature branches", x: 440, y: 100, what: "Separate deployment per connected branch", why: "Staging and feature testing", tip: "Branch patterns can auto-connect feature branches" }
    - { id: pr, label: "PR web previews", x: 660, y: 100, what: "Unique preview URL per pull request", why: "Review before merge", tip: "Counts toward 50 branches per app" }
  edges:
    - { from: git, to: build, label: "push" }
    - { from: build, to: test, label: "test phase" }
    - { from: build, to: main, label: "deploy" }
    - { from: build, to: dev, label: "deploy" }
    - { from: git, to: pr, label: "pull request" }
quiz:
  - q: "A team wants a stable production site from the main branch and a staging site from the develop branch, each at its own URL, built automatically on push. What should they do in Amplify Hosting?"
    type: single
    options:
      - { text: "Connect both branches to the app; each gets its own deployment such as main.appid.amplifyapp.com and develop.appid.amplifyapp.com", correct: true, explain: "Amplify creates a new deployment each time you connect a branch; main typically tracks production and develop is the integration branch." }
      - { text: "Create two Amplify apps and copy code manually", correct: false, explain: "Unnecessary; branches model environments." }
      - { text: "Use CloudFront behaviors only", correct: false, explain: "That does not give branch builds." }
      - { text: "Use API Gateway stages", correct: false, explain: "Stages are for API Gateway APIs." }
    source: https://docs.aws.amazon.com/amplify/latest/userguide/multi-environments.html
  - q: "A build needs a third-party API key. Where should a Gen 2 Amplify app store it?"
    type: single
    options:
      - { text: "Amplify secret management (not plain environment variables)", correct: true, explain: "Docs warn not to use environment variables for secrets; for Gen 2 apps use the Secret management feature in the Amplify console; Gen 1 uses Parameter Store environment secrets." }
      - { text: "A plain environment variable named AWS_API_KEY", correct: false, explain: "Names with an AWS prefix are not allowed, and variables should not hold secrets." }
      - { text: "Commit it to amplify.yml", correct: false, explain: "Exposes it in source control." }
      - { text: "A public S3 bucket", correct: false, explain: "Insecure." }
    source: https://docs.aws.amazon.com/amplify/latest/userguide/environment-variables.html
  - q: "Which statements about Amplify Hosting testing and previews are correct? Choose TWO."
    type: multi
    options:
      - { text: "End-to-end tests run in the test phase of the build specification, and Cypress is the only framework supported", correct: true, explain: "The docs state you can run only Cypress during a build." }
      - { text: "Each open PR preview counts toward the 50-branches-per-app quota", correct: true, explain: "Close PRs to avoid exceeding the quota." }
      - { text: "Web previews are always allowed on public repositories for apps with backends", correct: false, explain: "Public repos can only enable previews for apps that do not require an IAM service role." }
      - { text: "Build timeout can be set to 240 minutes via _BUILD_TIMEOUT", correct: false, explain: "_BUILD_TIMEOUT range is 5 to 120 minutes." }
      - { text: "USER_DISABLE_TESTS=true runs tests twice", correct: false, explain: "It skips the test step." }
    source: https://docs.aws.amazon.com/amplify/latest/userguide/running-tests.html
  - q: "Where can build settings for an Amplify app be stored, and which wins?"
    type: single
    options:
      - { text: "In the Amplify console or in amplify.yml in the repository; the repository file is used if present", correct: true, explain: "Console settings apply to all branches unless an amplify.yml file is stored in your repository." }
      - { text: "Only in the console", correct: false, explain: "amplify.yml is supported." }
      - { text: "Only in CloudFormation", correct: false, explain: "Not required." }
      - { text: "In Lambda environment variables", correct: false, explain: "Unrelated." }
    source: https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html
  - q: "A pull request from a fork should be reviewable by QA at a unique URL before merging into develop. Which Amplify feature provides this?"
    type: single
    options:
      - { text: "Web previews for pull requests", correct: true, explain: "Each PR deploys to a unique preview URL separate from the main site." }
      - { text: "Password-protected branches only", correct: false, explain: "Restricts access, does not create per-PR deployments." }
      - { text: "Redirects and rewrites", correct: false, explain: "Routing rules." }
      - { text: "Custom domains", correct: false, explain: "DNS mapping." }
    source: https://docs.aws.amazon.com/amplify/latest/userguide/pr-previews.html
---

## 1. What it is and when to use it
AWS Amplify Hosting provides a Git-based workflow for hosting full-stack web apps with continuous deployment to the AWS CDN. Amplify also offers Gen 2, a TypeScript code-first way to define backends (data, auth, functions, storage). For the exam, think "front-end/web app CI/CD with branch-per-environment, PR previews and built-in tests".

## 2. Key concepts, limits, quotas, pricing dimensions
- **Supported**: SSR frameworks (Next.js, Nuxt, Astro and SvelteKit with adapters), SPAs (React, Angular, Vue, Ionic, Ember) and static generators (Eleventy, Gatsby, Hugo, Jekyll, VuePress).
- **Git providers**: GitHub, Bitbucket, GitLab, AWS CodeCommit.
- **Features**: feature branches, custom domains, PR previews, end-to-end tests, password-protected branches, redirects/rewrites, atomic deployments (no partial updates).
- **Build settings**: auto-detected from package.json; stored in console or `amplify.yml` in repo (repo wins). Test phase: `preTest`, `test`, `postTest`; artifacts `baseDirectory`, `configFilePath`, `files`; Cypress only (mochawesome report).
- **Environment variables**: encrypted; no `AWS` prefix names; value max 5,500 characters; not for secrets. System variables: `AWS_BRANCH`, `AWS_APP_ID`, `AWS_COMMIT_ID`, `AWS_CLONE_URL`; `_BUILD_TIMEOUT` min 5 / max 120 minutes; `USER_DISABLE_TESTS` skips tests; `AWS_PULL_REQUEST_ID` not available with CodeCommit.
- **Quotas**: 50 branches per app (PR previews count).
- **Pricing dimensions**: build minutes, hosting storage, data served, SSR requests `[unverified exact rates]`.

## 3. Architecture and integration patterns
- **Environment per branch**: `main` = prod, `develop` = integration, feature branches via pattern-based deployments (auto-connect on branch name patterns).
- **Gen 2 team workflow**: each branch (sandbox per developer, branch deployments) has its own backend; Gen 1 uses `amplify env` per branch with backend sharing `[unverified detail]`.
- **PR previews**: unique URL; temporary backend for apps with Amplify CLI/Studio backends on private repos, deleted when PR closes.
- **Compute role**: SSR apps need an IAM compute role (branch-level role recommended for public repos).
- **CI integration**: Amplify builds replace CodePipeline for front ends; or webhooks trigger builds from other CI.

## 4. Exam focus
**Signal keywords -> answer**
- "host a React/Next.js app with CI/CD from Git" -> Amplify Hosting
- "each branch its own environment/URL" -> Amplify branch deployments
- "preview pull request before merging" -> PR web previews
- "run Cypress tests at build" -> amplify.yml test phase
- "protect staging site with a password" -> password-protected branches
- "SPA rewrite rule" -> redirects and rewrites

**X vs Y**
| Pair | Difference |
|---|---|
| Amplify vs S3+CloudFront | managed CI/CD and previews vs manual static hosting |
| Amplify vs Elastic Beanstalk | web front end + serverless backends vs server app platform |
| Console build settings vs amplify.yml | applies to all branches vs per-repo file (wins) |
| Gen 1 vs Gen 2 | CLI/Studio backend vs TypeScript code-first backend |

**Traps**
- Secrets do not belong in environment variables.
- Only Cypress works for the Amplify test phase.
- Public-repo previews are restricted for apps needing an IAM service role.
- Closing PRs matters for the 50-branch quota.

## 5. Security, governance, cost, and performance
- IAM service/compute roles with least privilege; branch-level roles for public repos.
- Password-protect non-production branches; encrypted env variables; Gen 2 secrets.
- Disable tests or builds on branches to save build minutes (`USER_DISABLE_TESTS`).
- CDN delivery and atomic deployments improve availability.

## 6. Diagram
Git push triggers build and tests, deploys per branch (main/dev), with PR previews.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html (features, providers)
- https://docs.aws.amazon.com/amplify/latest/userguide/multi-environments.html (branches)
- https://docs.aws.amazon.com/amplify/latest/userguide/pr-previews.html (PR previews)
- https://docs.aws.amazon.com/amplify/latest/userguide/environment-variables.html (env vars)
- https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html (amplify.yml)
- https://docs.aws.amazon.com/amplify/latest/userguide/running-tests.html (Cypress)
- https://docs.aws.amazon.com/amplify/latest/userguide/redirects.html (redirects)
