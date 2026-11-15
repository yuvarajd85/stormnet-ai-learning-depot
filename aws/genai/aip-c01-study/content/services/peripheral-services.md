---
id: svc-peripheral-services
kind: service
domain: services
title: "Peripheral in-scope services: edge, network, storage, ops, cost, dev tools"
tasks: ["1.1", "1.2", "2.2", "2.3", "2.4", "2.5", "3.2", "4.1", "4.2", "4.3"]
skills: []
services: ["Amazon AppFlow", "AWS App Runner", "Amazon EC2", "AWS Lambda@Edge", "AWS Outposts", "AWS Wavelength", "Amazon Connect", "AWS AppSync", "Amazon CloudFront", "Elastic Load Balancing (ELB)", "AWS Global Accelerator", "Amazon Route 53", "Amazon EBS", "Amazon EFS", "AWS DataSync", "AWS Transfer Family", "Amazon Managed Grafana", "AWS Chatbot", "AWS Systems Manager", "AWS Service Catalog", "AWS Well-Architected Tool", "AWS Auto Scaling", "AWS Cost Anomaly Detection", "AWS Cost Explorer", "AWS CodeArtifact", "AWS CodeDeploy", "AWS CloudFormation", "AWS CDK", "AWS CLI", "AWS Tools and SDKs", "AWS Amplify"]
sources:
  - https://docs.aws.amazon.com/appflow/latest/userguide/what-is-appflow.html
  - https://docs.aws.amazon.com/apprunner/latest/dg/what-is-apprunner.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-at-the-edge.html
  - https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html
  - https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html
  - https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html
  - https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html
  - https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html
  - https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html
  - https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html
  - https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html
  - https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
  - https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html
  - https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html
  - https://docs.aws.amazon.com/grafana/latest/userguide/what-is-Amazon-Managed-Service-Grafana.html
  - https://docs.aws.amazon.com/chatbot/latest/adminguide/what-is.html
  - https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html
  - https://docs.aws.amazon.com/servicecatalog/latest/adminguide/introduction.html
  - https://docs.aws.amazon.com/wellarchitected/latest/userguide/intro.html
  - https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html
  - https://docs.aws.amazon.com/autoscaling/application/userguide/what-is-application-auto-scaling.html
  - https://docs.aws.amazon.com/autoscaling/plans/userguide/what-is-aws-auto-scaling.html
  - https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html
  - https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html
  - https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html
  - https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html
  - https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html
  - https://docs.aws.amazon.com/cdk/v2/guide/home.html
  - https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html
  - https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html
quiz:
  - q: "A bank must run GenAI preprocessing next to on-premises core systems because data cannot leave the building, yet it wants the same AWS APIs, and the workload must still reach Bedrock in the parent Region. Which service fits best?"
    type: single
    options:
      - { text: "AWS Outposts", correct: true, explain: "Outposts extends AWS infrastructure, APIs and tools to customer premises; Outpost subnets communicate with the Region over the service link within the same VPC." }
      - { text: "AWS Wavelength", correct: false, explain: "Wavelength places compute at communications service providers' 5G networks for low latency to mobile devices, not in the customer's building." }
      - { text: "Amazon CloudFront", correct: false, explain: "CloudFront is a CDN for content delivery, not a place to run local compute." }
      - { text: "AWS Global Accelerator", correct: false, explain: "It routes internet traffic over the AWS network to Regional endpoints; it does not host on-premises compute." }
    source: https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html
  - q: "A mobile AR app sends camera frames to a model and needs the lowest possible latency over a carrier 5G network. Which service places AWS compute inside the carrier network?"
    type: single
    options:
      - { text: "AWS Wavelength Zones", correct: true, explain: "Wavelength deploys AWS compute and storage at communications service providers' network edge; you extend a VPC to Wavelength Zones with a carrier gateway." }
      - { text: "AWS Outposts racks", correct: false, explain: "Outposts is installed at a customer site, not in a carrier network." }
      - { text: "Lambda@Edge", correct: false, explain: "Lambda@Edge runs CloudFront-triggered functions at AWS edge locations, not inside a 5G carrier network." }
      - { text: "Amazon Route 53", correct: false, explain: "DNS routing does not provide compute near the device." }
    source: https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html
  - q: "A company serving an LLM-backed API to a global audience needs two static anycast IP addresses to give to enterprise customers for allow-listing, with health-based failover across Regions. Which service?"
    type: single
    options:
      - { text: "AWS Global Accelerator", correct: true, explain: "A standard accelerator provides two static anycast IPv4 addresses and routes over the AWS global network to the nearest healthy Regional endpoint (ALB, NLB, EC2, Elastic IP)." }
      - { text: "Amazon CloudFront", correct: false, explain: "CloudFront caches and delivers content through edge locations and gives you a domain name, not static anycast IPs for arbitrary TCP/UDP endpoints." }
      - { text: "Route 53 latency routing", correct: false, explain: "DNS answers can change; it does not provide static anycast IP addresses." }
      - { text: "Application Load Balancer", correct: false, explain: "ALB is Regional and does not provide static anycast IPs across Regions." }
    source: https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html
  - q: "A scheduled evaluation job needs to track whether Bedrock spend from a new feature is abnormal compared with its usual pattern and alert the team in Slack with the likely root cause. Which TWO services combine to do this? Choose TWO."
    type: multi
    options:
      - { text: "AWS Cost Anomaly Detection with an SNS alert subscription", correct: true, explain: "It uses ML to detect anomalous spend, ranks root causes by dollar impact across service, account, Region and usage type, and can alert through email or SNS." }
      - { text: "Amazon Q Developer in chat applications (formerly AWS Chatbot)", correct: true, explain: "It maps an SNS topic to a Slack channel or Chime room, which is the documented way to receive anomaly alerts in chat." }
      - { text: "AWS Well-Architected Tool", correct: false, explain: "It reviews workloads against best practices; it does not detect spend anomalies." }
      - { text: "AWS Service Catalog", correct: false, explain: "It governs provisioning of approved products, not billing alerts." }
      - { text: "Amazon Managed Grafana", correct: false, explain: "It visualizes operational data; it is not the anomaly detector for billing." }
    source: https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html
  - q: "A SageMaker real-time endpoint hosting a fine-tuned model sees diurnal traffic. The team wants capacity to follow a target CloudWatch metric without managing instances manually. Which mechanism applies?"
    type: single
    options:
      - { text: "Application Auto Scaling target tracking on the SageMaker endpoint variant", correct: true, explain: "Application Auto Scaling supports SageMaker AI endpoint variants and inference components, with target tracking, step, scheduled and predictive scaling." }
      - { text: "Amazon EC2 Auto Scaling groups", correct: false, explain: "EC2 Auto Scaling scales groups of EC2 instances; SageMaker endpoint variants are scaled through Application Auto Scaling." }
      - { text: "AWS Systems Manager Run Command", correct: false, explain: "It runs commands on managed nodes; it is not a capacity scaler." }
      - { text: "AWS Service Catalog constraints", correct: false, explain: "Constraints govern what users may provision, not runtime scaling." }
    source: https://docs.aws.amazon.com/autoscaling/application/userguide/what-is-application-auto-scaling.html
  - q: "An architecture review board wants a repeatable, milestone-tracked review of a Bedrock-based application, with questions covering model selection, prompt management, guardrails and responsible AI. Which is the right instrument?"
    type: single
    options:
      - { text: "AWS Well-Architected Tool with the Generative AI Lens imported as a custom lens", correct: true, explain: "The Generative AI Lens is a custom lens (downloadable JSON) imported into the Well-Architected Tool; the tool tracks workloads, milestones, and high-risk issues." }
      - { text: "AWS Service Catalog portfolio", correct: false, explain: "It distributes approved templates; it does not review architecture." }
      - { text: "AWS Cost Explorer", correct: false, explain: "It analyzes cost and usage only." }
      - { text: "AWS Systems Manager Patch Manager", correct: false, explain: "It handles node patching, not architecture review." }
    source: https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html
  - q: "A Bedrock client in a batch job receives many ThrottlingException errors at high volume against one model. Which statements about AWS SDK retry behavior are correct? Choose TWO."
    type: multi
    options:
      - { text: "Standard retry mode uses exponential backoff with jitter and a retry quota, and is the recommended default", correct: true, explain: "Standard mode is the default for all workloads; throttling errors use a longer base delay than transient errors." }
      - { text: "Adaptive mode adds a client-side rate limiter and is suited to a single throttled resource but can delay the initial request", correct: true, explain: "Adaptive mode can delay even initial requests and is not recommended as a general default, particularly for clients serving multiple resources." }
      - { text: "Setting max attempts to 1 enables unlimited retries", correct: false, explain: "Max attempts counts the initial request; 1 disables retries." }
      - { text: "Throttling errors are classified as non-retryable", correct: false, explain: "Throttling errors are retried with a longer base delay." }
      - { text: "Legacy mode is the recommended mode for new code", correct: false, explain: "Legacy exists only for backward compatibility." }
    source: https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html
---

## 1. What it is and when to use it
These 31 in-scope services show up as supporting actors in GenAI architectures: edge and network delivery, hybrid placement, storage and transfer, operations, cost control, and developer tooling. Each entry gives role in a GenAI solution and an exam signal. Outposts, Wavelength, Amplify, Well-Architected (Generative AI Lens), Auto Scaling and the cost tools are named directly in exam skills, so they get more depth. For the observability/CI-CD services see the CloudWatch, X-Ray, CloudTrail and CI/CD pages.

## 2. Key concepts, limits, quotas, pricing dimensions

### Hybrid and edge placement (task 2.3.4)
**AWS Outposts**: fully managed service extending AWS infrastructure, services, APIs and tools to customer premises. Form factors: **Outposts racks** (42U; an ACE rack is required with four or more compute racks) and **Outposts servers** (1U/2U). Connectivity back to the Region via the **service link**; **local gateway** (racks) / local network interface (servers) to the on-prem network. Racks support EC2, ECS, EKS nodes, RDS, ElastiCache, EMR, EBS, S3, ALB, Route 53 Resolver; servers support fewer (EC2, ECS, VPC subnets, App Mesh Envoy, IoT Greengrass). Role: run pre/post-processing, retrieval, caching and data prep near on-prem data for residency or latency while calling Bedrock in the parent Region over private connectivity. **Signal**: "on-premises", "data cannot leave the facility", "same APIs on-prem". Outposts are an extension of a Region's AZ and cannot be connected to another Outpost or Local Zone within the same VPC.

**AWS Wavelength**: AWS compute and storage embedded in communications service providers' (5G) networks via **Wavelength Zones**. Extend a VPC to a Wavelength Zone, use a **carrier gateway** for carrier-network traffic. Supports EC2, EBS, EKS, ECS, EC2 Auto Scaling, Systems Manager, CloudWatch, CloudTrail, CloudFormation, ALB in select zones. Role: ultra-low-latency pre/post-processing or small-model inference for mobile and edge users, calling Regional services (Bedrock) in the parent Region. **Signal**: "mobile 5G", "carrier network", "edge deployment".

| Need | Outposts | Wavelength |
|---|---|---|
| Location | Customer site | Carrier 5G network |
| Driver | Residency, local processing | Mobile-user latency |
| Gateway | Local gateway / service link | Carrier gateway |

### Web, API and delivery
- **Amazon CloudFront**: CDN; edge locations cache static and dynamic content from S3 or HTTP origins; default cache expiry 24 h unless origin headers say otherwise. GenAI role: edge caching of repeated answers/static assets (4.1.4 "edge caching"), TLS and WAF front door. **Signal**: "edge caching", "global low latency content".
- **AWS Lambda@Edge**: Lambda extension to customize content CloudFront delivers; author Node.js or Python in us-east-1, then associate triggers; not supported with gRPC. Role: request validation, auth, header-based routing, light prompt normalization at the edge. **Signal**: "customize at the edge", "CloudFront request/response manipulation".
- **Elastic Load Balancing**: distributes traffic across healthy targets in multiple AZs; current types ALB, NLB, GWLB (Classic is previous generation). Role: fronts self-hosted inference on EC2/ECS/EKS; integrates with WAF (ALB), ACM, Auto Scaling. **Signal**: "distribute across instances/containers".
- **AWS Global Accelerator**: static anycast IPs (two IPv4; four with dual-stack) and AWS-backbone routing to healthy endpoints (ALB, NLB, EC2, Elastic IP). Custom routing accelerators map users to specific VPC private destinations. **Signal**: "static IPs", "fast regional failover over the AWS network". Not a cache (that is CloudFront).
- **Amazon Route 53**: DNS, domain registration, health checks, Traffic Flow (geoproximity, latency, health), Resolver endpoints and DNS Firewall. Role: latency/failover routing across Regional GenAI endpoints; private DNS to VPC endpoints.
- **AWS AppSync**: managed GraphQL and Pub/Sub APIs; subscriptions over WebSockets; resolvers in JavaScript/TypeScript; auth via API keys, IAM, Cognito, OIDC, Lambda; caching; Private APIs; AppSync Events for WebSocket pub/sub (since Mar 13, 2025). Role: real-time/streaming UI for token-by-token or agent progress via a Lambda resolver. **Signal**: "GraphQL", "real-time subscriptions".
- **AWS App Runner**: deploy from source or container image to a scalable web service with automatic scaling. **Availability change**: no longer open to new customers; AWS recommends Amazon ECS Express Mode. Treat as a legacy distractor for new designs.
- **AWS Amplify**: Amplify Hosting is a Git-based CI/CD host on the AWS CDN (SSR/SPA frameworks, feature branches, PR previews, atomic deploys). **Amplify Gen 2** is a TypeScript code-first backend framework (Data, Auth). Exam skill 2.5.2: "AWS Amplify to develop declarative UI components" for accessible AI interfaces. Amplify AI-specific components/Bedrock conversation routes [unverified; not on fetched pages]. **Signal**: "declarative UI components", "full-stack web front end fast".
- **Amazon Connect** (docs now say "Amazon Connect Customer"): cloud contact center with routing, flows, agent and supervisor tooling. Role: channel for GenAI customer-service assistants and agent assist [generative features not on fetched page; unverified]. **Signal**: "contact center".
- **Amazon AppFlow**: no-code SaaS-to-AWS data flows (Salesforce, Zendesk, Slack, etc. to S3, Redshift), on demand/schedule/event, PrivateLink, Glue Data Catalog cataloging, up to 100 GB per flow in the weekly-aggregate example. Role: ingest SaaS data into S3 for knowledge bases/RAG refresh. **Signal**: "SaaS connector", "Salesforce into S3".

### Compute and storage
- **Amazon EC2**: virtual servers; instance types; AMIs; purchase options (On-Demand, Savings Plans, Reserved, Spot, Dedicated Hosts, Capacity Reservations). Role: self-managed inference hosts, custom GPU workloads [GPU families not on fetched page]. **Signal**: "full OS control".
- **Amazon EBS**: block volumes for EC2 (SSD/HDD types, snapshots, encryption, Elastic Volumes). Role: model weight storage on self-hosted inference nodes. Distractor vs EFS: EBS is per-instance block storage.
- **Amazon EFS**: NFS (v4.1/4.0) elastic file storage, Regional or One Zone, accessible from EC2, ECS, EKS, Lambda, Fargate; General Purpose + Elastic throughput recommended; not supported on Windows EC2. Role: shared model artifacts/data across many containers or Lambda.
- **AWS DataSync**: high-speed transfer from NFS, SMB, HDFS, object storage, other clouds to S3, EFS, FSx; encryption, integrity validation, VPC endpoints. Role: bulk migrate corpora for RAG/fine-tuning from on-prem. **Signal**: "migrate large datasets online".
- **AWS Transfer Family**: managed SFTP, FTPS, FTP, AS2 and web apps into S3/EFS; managed workflows. Role: partner file drops that trigger ingestion pipelines. **Signal**: "SFTP".

### Operations and governance
- **Amazon Managed Grafana**: managed Grafana workspaces visualizing CloudWatch, X-Ray, OpenSearch, Managed Prometheus, etc.; SAML 2.0 or IAM Identity Center; priced per active user. Role: unified GenAI dashboards across metrics, logs, traces.
- **AWS Chatbot**: now **Amazon Q Developer in chat applications**; delivers SNS-based notifications to Slack, Teams, Chime and can run AWS CLI commands from chat; supports "Ask Amazon Q". Role: ChatOps for alarms and cost anomalies.
- **AWS Systems Manager**: manage nodes at scale: Run Command, Session Manager, Patch Manager, Automation, Parameter Store. Role: patch/operate self-hosted inference fleets; store prompt/config parameters.
- **AWS Service Catalog**: portfolios of approved products (CloudFormation-based), constraints and tags, self-service launch. Role: standardized, governed GenAI environments (1.1.3 "standardized technical components").

### AWS Well-Architected Tool and the Generative AI Lens (task 1.1.3)
- The Tool: define **workloads**, review against **lenses**, track **milestones**, get an improvement plan and high-risk issues; supports **custom lenses**.
- **Generative AI Lens** (published November 19, 2025): scope is GenAI workloads using foundation models on **Amazon Bedrock** or customer-managed models on **SageMaker AI**, plus Amazon Q; imported as a custom lens from the public GitHub repository. Covers lifecycle stages scoping, model selection, customization, development, deployment, continuous improvement, and responsible AI shared responsibility among model producers, providers and consumers.
- Pillar focus areas:
  - Operational excellence: consistent model output quality, monitor operational health, traceability, automate lifecycle management, decide when to customize.
  - Security: protect endpoints, mitigate harmful output and excessive agency, monitor/audit events, secure prompts, remediate model poisoning.
  - Reliability: throughput, reliable component communication, observability, graceful failure handling, version artifacts, distribute inference.
  - Performance efficiency: capture/improve model performance, optimize compute, improve retrieval performance.
  - Cost optimization: cost-optimized model selection, inference cost/performance balance, prompt engineering for cost, vector stores and agent workflows.
  - Sustainability: minimize compute, use model efficiency techniques and serverless.
- Traditional ML on SageMaker uses the separate Machine Learning Lens.

### Scaling and cost (tasks 4.1.3, 4.2.5, 4.3.2)
- **Application Auto Scaling** (what "AWS Auto Scaling" maps to for GenAI): scales SageMaker AI endpoint variants and inference components, SageMaker Serverless provisioned concurrency, Lambda provisioned concurrency, ECS services, DynamoDB, Aurora replicas, ElastiCache, and more. Policies: target tracking, step, scheduled, predictive. **EC2 Auto Scaling** is separate for instance groups. The legacy **AWS Auto Scaling scaling plans** feature has a documented migration path to EC2 Auto Scaling and Application Auto Scaling policies, so prefer those.
- **AWS Cost Explorer**: view up to 13 months history and forecast 18 months; UI free, API charges $0.01 per paginated request; refreshes at least every 24 h; cannot be disabled once enabled; same dataset as CUR. Bedrock attribution that reaches Cost Explorer comes via application inference profiles/projects/workspaces (cost allocation tags), **not** `requestMetadata`.
- **AWS Cost Anomaly Detection**: ML-based, runs about three times per day on net unblended cost; up to 24 h delay; new monitor needs about 24 h; new service needs 10 days of history; root causes by service, account, Region, usage type; alerts via email, SNS (to chat through Q Developer in chat applications), EventBridge. Covers third-party FMs on Bedrock billed through AWS Marketplace; other Marketplace charges need AWS Budgets.

### Developer tooling
- **AWS CodeArtifact**: managed package repository (npm, Maven, PyPI/pip, NuGet, Gradle, yarn) with upstream and external connections to public registries. Role: pin vetted LangChain/SDK dependencies for GenAI builds.
- **AWS CodeDeploy**: deploys to EC2/on-prem, Lambda, ECS; Lambda/ECS use canary, linear or all-at-once; automatic/manual rollback. Role: gradual rollout of GenAI gateway Lambdas.
- **AWS CloudFormation**: templates -> stacks, repeatable provisioning, rollback on failure; version templates in source control.
- **AWS CDK**: define infrastructure in TypeScript, JavaScript, Python, Java, C#/.NET, Go; synthesizes to CloudFormation; L1/L2/L3 constructs [level names from general knowledge; the fetched page only says low-level vs high-level constructs].
- **AWS CLI**: command-line access to service public APIs (v2 recommended). Role: scripts such as `put-model-invocation-logging-configuration` [command name derived from the API name].
- **AWS Tools and SDKs**: language SDKs handle signing, retries, errors. Retry modes: **standard** (default; exponential backoff with jitter, retry quota), **adaptive** (adds client-side rate limiter, can delay first request), **legacy**. Settings `AWS_RETRY_MODE`, `AWS_MAX_ATTEMPTS` (default 3 total attempts; DynamoDB 4). Base delay 50 ms transient, 1,000 ms throttling, capped at 20 s. The page notes the described behavior requires opting in with `AWS_NEW_RETRIES_2026=true` until it becomes default. Exam skill 2.4.3: SDK exponential backoff.

## 3. Architecture and integration patterns
- Global GenAI API: Route 53 (latency/failover) or Global Accelerator (static IPs) -> CloudFront (+Lambda@Edge) -> ALB/API Gateway -> Lambda/ECS -> Bedrock.
- Hybrid: on-prem data -> Outposts (local preprocessing) -> private link/service link -> Regional Bedrock Knowledge Base.
- Ingestion: AppFlow (SaaS), DataSync (files), Transfer Family (SFTP) -> S3 -> Knowledge Base sync.
- Ops: CloudWatch/X-Ray/Grafana dashboards; Cost Anomaly Detection -> SNS -> Q Developer in chat applications.
- Delivery: CDK/CloudFormation + CodeArtifact + CodePipeline/CodeBuild + CodeDeploy; Service Catalog for governed self-service; Well-Architected Tool reviews.

## 4. Exam focus
| Looks similar | Choose A when | Choose B when |
|---|---|---|
| Outposts vs Wavelength | on-prem site, residency | carrier 5G edge, mobile latency |
| CloudFront vs Global Accelerator | caching content | static anycast IPs, non-HTTP, fast failover |
| Lambda@Edge vs Lambda | CloudFront request/response customization | normal backend logic |
| EBS vs EFS | single-instance block disk | shared NFS across many compute |
| DataSync vs Transfer Family | bulk online migration | partner SFTP/FTPS/AS2 endpoint |
| Cost Explorer vs Cost Anomaly Detection | explore/forecast spend | ML alerts on unusual spend |
| EC2 Auto Scaling vs Application Auto Scaling | EC2 instance groups | SageMaker endpoints, Lambda provisioned concurrency, ECS, etc. |
| CloudFormation vs CDK | declarative templates | code constructs (still deploys via CloudFormation) |
| Service Catalog vs Well-Architected Tool | provisioning governance | architecture review |

Traps: App Runner is closed to new customers; AWS Chatbot is renamed; `requestMetadata` does not reach Cost Explorer; Application Auto Scaling, not EC2 Auto Scaling, scales SageMaker endpoints; Global Accelerator does not cache.

## 5. Security, governance, cost, and performance
- Private connectivity: AppFlow PrivateLink, DataSync VPC endpoints, Outposts service link, Route 53 Resolver for private names.
- Governance: Service Catalog constraints/tags, Well-Architected milestones, CloudTrail for CloudFormation/CLI actions.
- Cost: Cost Explorer for analysis, Cost Anomaly Detection for alerts, tag application inference profiles for chargeback; Lambda@Edge/CloudFront reduce origin and FM calls when caching is safe.
- Performance: scale on token- or queue-driven metrics via target tracking; use provisioned concurrency where cold starts matter.

## 6. Diagram
No diagram: this is a catalogue page; the services are peripheral and do not form a single architecture.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/appflow/latest/userguide/what-is-appflow.html (AppFlow)
- https://docs.aws.amazon.com/apprunner/latest/dg/what-is-apprunner.html (App Runner, availability change)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html (EC2)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-at-the-edge.html (Lambda@Edge)
- https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html (Outposts)
- https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html (Wavelength)
- https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html (Amazon Connect Customer)
- https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html (AppSync)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html (CloudFront)
- https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html (ELB)
- https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html (Global Accelerator)
- https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html (Route 53)
- https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html (EBS)
- https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html (EFS)
- https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html (DataSync)
- https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html (Transfer Family)
- https://docs.aws.amazon.com/grafana/latest/userguide/what-is-Amazon-Managed-Service-Grafana.html (Managed Grafana)
- https://docs.aws.amazon.com/chatbot/latest/adminguide/what-is.html (Chatbot rename, ChatOps)
- https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html (Systems Manager)
- https://docs.aws.amazon.com/servicecatalog/latest/adminguide/introduction.html (Service Catalog)
- https://docs.aws.amazon.com/wellarchitected/latest/userguide/intro.html (Well-Architected Tool)
- https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html (Generative AI Lens)
- https://docs.aws.amazon.com/autoscaling/application/userguide/what-is-application-auto-scaling.html (Application Auto Scaling)
- https://docs.aws.amazon.com/autoscaling/plans/userguide/what-is-aws-auto-scaling.html (scaling plans migration)
- https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html (Cost Anomaly Detection)
- https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html (Cost Explorer)
- https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html (request metadata vs cost allocation tags)
- https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html (CodeArtifact)
- https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html (CodeDeploy)
- https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html (CloudFormation)
- https://docs.aws.amazon.com/cdk/v2/guide/home.html (CDK)
- https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html (AWS CLI)
- https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html (SDK retry behavior)
- https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html (Amplify Hosting, Gen 2)
