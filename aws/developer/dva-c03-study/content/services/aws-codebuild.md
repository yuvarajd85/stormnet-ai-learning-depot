---
id: svc-aws-codebuild
kind: service
domain: services
title: "AWS CodeBuild for developers"
tasks: ["3.3"]
skills: []
services: ["AWS CodeBuild"]
sources:
  - https://docs.aws.amazon.com/codebuild/latest/userguide/concepts.html
  - https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - https://docs.aws.amazon.com/codebuild/latest/userguide/build-caching.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
diagram:
  nodes:
    - { id: src, label: "Source", x: 0, y: 0, what: "Code from CodePipeline, Git provider or S3", why: "Downloaded into the build environment", tip: "buildspec.yml lives in the source root by default" }
    - { id: proj, label: "Build project", x: 220, y: 0, what: "Environment image, compute, service role, buildspec, artifacts, cache", why: "Defines how a build runs", tip: "Only one buildspec per project; override with buildspecOverride" }
    - { id: env, label: "Build environment", x: 440, y: 0, what: "Container that runs install, pre_build, build, post_build", why: "Compiles, tests, builds images", tip: "Phase names are fixed; version 0.2 shares one shell" }
    - { id: art, label: "S3 artifacts / ECR image", x: 660, y: 0, what: "Output from artifacts section or docker push", why: "Input for CodeDeploy or other stages", tip: "artifacts section is optional if you only push an image" }
    - { id: logs, label: "CloudWatch Logs + reports", x: 440, y: 160, what: "Build logs and test/coverage report groups", why: "Debug and track quality", tip: "Max 5 report groups per project" }
  edges:
    - { from: src, to: proj, label: "input" }
    - { from: proj, to: env, label: "start build" }
    - { from: env, to: art, label: "upload" }
    - { from: env, to: logs, label: "stream" }
quiz:
  - q: "A build must run unit tests, then compile and package a JAR, and always print a cleanup message even if compilation fails. Where do these commands belong in buildspec.yml?"
    type: single
    options:
      - { text: "Tests in pre_build or build commands, packaging in build, and the cleanup message in a finally block of that phase", correct: true, explain: "Commands in a phase's finally block run even if a command in commands fails." }
      - { text: "Everything in install, because install always runs", correct: false, explain: "install is intended for installing packages in the environment." }
      - { text: "In a cleanup phase after post_build", correct: false, explain: "Phase names are fixed to install, pre_build, build and post_build." }
      - { text: "In the artifacts section using on-failure", correct: false, explain: "on-failure is a phase attribute and artifacts only lists output files." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - q: "A CodeBuild project needs a database password at build time. The password must not appear in plaintext in the project or buildspec. Which buildspec approach is recommended?"
    type: single
    options:
      - { text: "Use env/secrets-manager or env/parameter-store and grant the service role access (for example ssm:GetParameters)", correct: true, explain: "Docs discourage secrets in plaintext variables; parameter-store and secrets-manager values are masked in logs." }
      - { text: "Put it in env/variables", correct: false, explain: "Plaintext variables are visible in the console and CLI." }
      - { text: "Hard-code it in the build commands", correct: false, explain: "This leaks to source control and logs." }
      - { text: "Name the variable CODEBUILD_DB_PASSWORD", correct: false, explain: "The CODEBUILD_ prefix is reserved for internal use." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - q: "A repository holds two buildspec files, buildspec_debug.yml and buildspec_release.yml. How can a project use the release one?"
    type: single
    options:
      - { text: "Set the project's buildspec value (or buildspecOverride on start-build) to the alternate file path", correct: true, explain: "The default name is buildspec.yml in the root; you can override file name and location, and can even reference a file in S3 by ARN." }
      - { text: "Rename it to buildspec.yml inside the CodeBuild console", correct: false, explain: "No renaming is needed; use the override setting." }
      - { text: "CodeBuild merges all buildspec files in the repository", correct: false, explain: "Only one buildspec is used per project." }
      - { text: "Put both in artifacts", correct: false, explain: "artifacts lists build output, not build specifications." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - q: "Builds repeatedly download the same npm packages, slowing pipelines. Which TWO options reduce this? Choose TWO."
    type: multi
    options:
      - { text: "Configure an Amazon S3 cache and list cache paths in the buildspec", correct: true, explain: "CodeBuild supports S3 caching for reusable build files." }
      - { text: "Configure a local cache (source, Docker layer, or custom mode)", correct: true, explain: "Local caching has three modes; Docker layer cache requires privileged mode on Linux." }
      - { text: "Put node_modules in the artifacts section", correct: false, explain: "Artifacts are build outputs, not a build cache." }
      - { text: "Increase the number of report groups", correct: false, explain: "Report groups hold test results." }
      - { text: "Set buildspec version to 0.1", correct: false, explain: "0.1 runs each command in a separate shell and is not a caching feature." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-caching.html
  - q: "A buildspec version 0.1 file has 'cd app' on one line and 'npm test' on the next, but tests run in the wrong directory. What is the cause and fix?"
    type: single
    options:
      - { text: "In 0.1 each command runs in a separate shell instance; switch to version 0.2", correct: true, explain: "Version 0.2 runs all commands in the same shell instance, so cd and exported variables persist." }
      - { text: "CodeBuild ignores cd", correct: false, explain: "cd works but its effect is lost between isolated 0.1 shells." }
      - { text: "Add a pre_build phase", correct: false, explain: "Phase placement does not change shell isolation in 0.1." }
      - { text: "Use run-as root", correct: false, explain: "run-as sets the Linux user only." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
  - q: "A later CodePipeline stage needs a git commit hash computed during the build. Which buildspec feature passes it along?"
    type: single
    options:
      - { text: "env/exported-variables listing the variable name", correct: true, explain: "Exported variables work with CodePipeline to make values available to subsequent stages." }
      - { text: "artifacts/secondary-artifacts", correct: false, explain: "Secondary artifacts output files, not pipeline variables." }
      - { text: "proxy/logs", correct: false, explain: "That configures logging for explicit proxy builds." }
      - { text: "cache/key", correct: false, explain: "Cache keys identify cached files." }
    source: https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html
---

## 1. What it is and when to use it
CodeBuild is a fully managed build service: it provisions a container build environment, downloads your source, runs the commands in a buildspec, and uploads artifacts and reports. Use it for compile, unit test, lint, scan, `docker build`/push to ECR and `sam build` steps, usually as a build or test action inside CodePipeline. It is the "build" half of CI/CD; it does not deploy.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Build project**: where source is, which environment (OS, runtime, tools), build commands, and where output goes.
- **buildspec**: YAML, default name `buildspec.yml` in the source root; override name/location via project `buildspec`, `buildspecOverride` on start-build, or CloudFormation `BuildSpec`; can be an S3 object (same Region) by ARN; only one buildspec per project. Can also be defined inline in the project.
- **Versions**: use `0.2`. In 0.1 every command runs in a separate shell instance; 0.2 uses one shell.
- **Structure**: `version`, `run-as`, `env` (`variables`, `parameter-store`, `secrets-manager`, `exported-variables`, `git-credential-helper`, `shell`), `proxy`, `batch`, `phases`, `reports`, `artifacts`, `cache`.
- **Phases** (names fixed, order): `install` (packages, `runtime-versions`), `pre_build` (ECR login, dependencies), `build`, `post_build` (package, push image, notify). Each phase supports `commands`, `finally`, `on-failure` (ABORT, CONTINUE, RETRY, RETRY-count, RETRY-regex; not for Lambda compute or reserved capacity).
- **Env precedence** (highest first): start-build call, project definition, buildspec. Do not use names starting `CODEBUILD_`. Secrets from Parameter Store/Secrets Manager are masked in logs (exact value match only).
- **Exported variables** flow to later CodePipeline stages; cannot export secrets or `AWS_`-prefixed variables.
- **Artifacts**: `files` (required if section present), `base-directory`, `discard-paths`, `name`, `exclude-paths`, `secondary-artifacts`, `s3-prefix`. Optional when you only push an image or run tests. Console/CodePipeline single-line mode lets you list only build-phase commands separated by `&&`.
- **Reports**: test (JUnit XML, Cucumber JSON, NUnit, TestNG, Visual Studio TRX) and code coverage (Clover, Cobertura, JaCoCo, SimpleCov); up to **5 report groups** per project; default format JUNITXML.
- **Cache**: Amazon S3 or local (modes: source, Docker layer, custom). Docker layer cache is Linux only and needs privileged mode. buildspec `cache` supports `key`, up to 5 `fallback-keys`, `action` (restore/save), `paths`.
- **Runtime versions**: supported with Ubuntu standard image 5.0+ or Amazon Linux 2 standard image 4.0+; pin versions to avoid surprises when defaults reach end of life.
- Pricing dimensions: build duration by compute type `[unverified: not fetched]`.

## 3. Architecture and integration patterns
- CodePipeline build/test action (provider CodeBuild) -> artifacts in S3 -> CodeDeploy/CloudFormation.
- Container pipeline: `pre_build` logs in to ECR, `build` runs `docker build`, `post_build` pushes image and writes the deployment descriptor file for ECS.
- Serverless: `sam build` and `sam package` in `build`; templates output as artifact for a CloudFormation deploy action.
- Notifications: post_build can publish to SNS; build events can go to EventBridge `[unverified]`.

## 4. Exam focus
**Signal keywords -> answer**
- "buildspec.yml", "install/pre_build/build/post_build" -> CodeBuild
- "run even if commands fail" -> `finally`
- "do not store password in plaintext" -> `parameter-store` / `secrets-manager`
- "speed up repeated dependency downloads" -> S3 or local cache
- "pass value to next pipeline stage" -> `exported-variables`
- "test results in console" -> `reports` section with report group
- "different buildspec filename" -> `buildspec` / `buildspecOverride`

| X vs Y | X | Y |
|---|---|---|
| CodeBuild vs CodeDeploy | Builds/tests | Deploys revisions |
| env variables vs parameter-store | Plain text, visible | Secure, masked |
| Local cache vs S3 cache | Fast, per build host, three modes | Shared across builds |
| buildspec 0.1 vs 0.2 | Separate shell per command | Shared shell, current |

**Traps**: phase names cannot be changed; `artifacts/files` is required inside an artifacts block; plaintext env vars are visible in console; `CODEBUILD_` is reserved; YAML indentation errors fail builds immediately; Docker layer cache needs privileged mode; `on-failure` not supported with Lambda compute.

## 5. Security, governance, cost, and performance
- Service role with least privilege (ECR push, S3, `ssm:GetParameters`, Secrets Manager read).
- Privileged mode grants device access; enable only for Docker builds.
- Cost and speed: caching, right-sized compute, smaller images, and fail-fast `on-failure: ABORT`.
- Logs go to CloudWatch Logs; limited build info visible in CodePipeline.

## 6. Diagram
Source -> build project -> build environment (phases) -> S3/ECR artifacts, with logs and reports on the side.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/codebuild/latest/userguide/concepts.html (how CodeBuild works)
- https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html (buildspec reference)
- https://docs.aws.amazon.com/codebuild/latest/userguide/build-caching.html (cache types)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html (CodeBuild as build/test action)
