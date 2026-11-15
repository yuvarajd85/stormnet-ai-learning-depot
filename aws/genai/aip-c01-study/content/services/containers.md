---
id: svc-containers
kind: service
domain: services
title: "ECS, EKS, Fargate and ECR for GenAI hosting"
tasks: ["2.1", "2.2"]
skills: []
services: ["Amazon ECS", "Amazon EKS", "AWS Fargate", "Amazon ECR"]
sources:
  - https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html
  - https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html
  - https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-gpu.html
  - https://docs.aws.amazon.com/eks/latest/userguide/ml-eks-optimized-ami.html
  - https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html
  - https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html
  - https://awslabs.github.io/mcp/
diagram:
  nodes:
    - { id: ecr, label: "Amazon ECR", x: 0, y: 0, what: "Private registry for model-server and MCP images", why: "Scan on push, replicate, lifecycle cleanup", tip: "Large images: consider SOCI lazy loading" }
    - { id: alb, label: "ALB / NLB", x: 220, y: 0, what: "Load balancer in front of tasks", why: "Distribute inference/MCP traffic", tip: "Fargate targets must be type ip" }
    - { id: far, label: "ECS on Fargate", x: 440, y: 0, what: "Serverless containers for gateways and MCP servers", why: "No instances to manage", tip: "No GPU parameter on Fargate" }
    - { id: ec2, label: "ECS/EKS on GPU EC2", x: 440, y: 160, what: "GPU instances (g5, p4d, p5...) running LLM servers", why: "Self-hosted model inference", tip: "ECS needs ECS_ENABLE_GPU_SUPPORT=true" }
    - { id: br, label: "Amazon Bedrock", x: 660, y: 0, what: "Managed FM invoked by gateway containers", why: "Gateway pattern in front of models", tip: "Use task role, not keys" }
  edges:
    - { from: ecr, to: far, label: "pull image" }
    - { from: ecr, to: ec2, label: "pull image" }
    - { from: alb, to: far }
    - { from: alb, to: ec2 }
    - { from: far, to: br, label: "InvokeModel" }
quiz:
  - q: "A team must self-host an open-weight LLM on Amazon ECS using NVIDIA GPUs. Which setup is documented?"
    type: single
    options:
      - { text: "ECS on EC2 GPU instances using the ECS GPU-optimized AMI with ECS_ENABLE_GPU_SUPPORT=true and a GPU resource requirement in the task definition", correct: true, explain: "ECS GPU support is described for EC2 GPU container instances (for example p4d, p5, g5, g6) with a GPU-optimized AMI." }
      - { text: "Fargate with the gpu parameter in the task definition", correct: false, explain: "The gpu parameter is listed as not valid in Fargate tasks." }
      - { text: "Windows containers on ECS with GPUs", correct: false, explain: "GPUs are not supported on Windows containers." }
      - { text: "Amazon ECR GPU mode", correct: false, explain: "ECR is a registry, not compute." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-gpu.html
  - q: "A containerized MCP server is stateless, needs 2 vCPU and 8 GB, and the team does not want to manage instances. Which is the best fit?"
    type: single
    options:
      - { text: "Amazon ECS service on AWS Fargate behind an Application Load Balancer", correct: true, explain: "Fargate removes instance management; 2 vCPU supports 4-16 GB, so 8 GB is a valid combination. ALB targets use type ip." }
      - { text: "A self-managed EC2 Auto Scaling group", correct: false, explain: "Adds instance management." }
      - { text: "ECS on GPU instances", correct: false, explain: "GPU not needed." }
      - { text: "Amazon ECR alone", correct: false, explain: "Registry only." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html
  - q: "Which statements about Amazon ECR are correct? Choose TWO."
    type: multi
    options:
      - { text: "Repositories can be configured to scan images on push", correct: true, explain: "Documented image scanning feature." }
      - { text: "Pull through cache rules cache upstream registry images in a private ECR registry", correct: true, explain: "Documented feature." }
      - { text: "ECR runs containers", correct: false, explain: "It stores and distributes images; ECS/EKS/Fargate run them." }
      - { text: "Lifecycle policies cannot be tested before applying", correct: false, explain: "Rules can be tested before applying." }
      - { text: "Replication is only within one Region", correct: false, explain: "Cross-Region and cross-account replication are supported." }
    source: https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html
  - q: "Fargate tasks that pull multi-gigabyte model-server images start too slowly. Which documented feature helps?"
    type: single
    options:
      - { text: "Seekable OCI (SOCI) lazy loading with an index stored in ECR on Linux platform version 1.4.0", correct: true, explain: "SOCI lets containers start before the whole image is downloaded; recommended for images above 250 MiB compressed." }
      - { text: "Setting privileged: true", correct: false, explain: "Privileged is not valid on Fargate." }
      - { text: "Using zstd-compressed layers", correct: false, explain: "SOCI supports gzip or uncompressed images, not zstd." }
      - { text: "Switching to Windows containers", correct: false, explain: "SOCI does not support Windows." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html
  - q: "On Amazon EKS, which statements about the EKS-optimized accelerated AL2023 NVIDIA AMI are correct? Choose TWO."
    type: multi
    options:
      - { text: "It includes the NVIDIA driver and container toolkit", correct: true, explain: "Listed components." }
      - { text: "The NVIDIA Kubernetes device plugin must be installed separately", correct: true, explain: "The AL2023 NVIDIA AMIs do not include the device plugin or DRA driver." }
      - { text: "It includes the Neuron driver", correct: false, explain: "Neuron has separate AMI variants for inf/trn." }
      - { text: "The NVIDIA GPU Operator should also install drivers", correct: false, explain: "Operator driver and toolkit installation must be disabled." }
      - { text: "It supports only CPU instances", correct: false, explain: "It targets GPU G and P instances." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/ml-eks-optimized-ami.html
  - q: "A Fargate task in a private subnet must pull images from ECR without internet access. What is documented?"
    type: single
    options:
      - { text: "Configure an Amazon ECR interface VPC endpoint (PrivateLink)", correct: true, explain: "Docs note that with ECR interface endpoints, the task private IP is used for the pull; otherwise a NAT gateway is needed." }
      - { text: "Assign a public IP in a private subnet", correct: false, explain: "Not the private option." }
      - { text: "Use bridge network mode", correct: false, explain: "Fargate always uses awsvpc." }
      - { text: "Nothing is needed", correct: false, explain: "Private subnet needs NAT or endpoint." }
    source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html
---

## 1. What it is and when to use it
ECR stores container images; ECS and EKS orchestrate them; Fargate is the serverless compute for ECS (and EKS, `[unverified here]`). For GenAI they host MCP servers with complex tools (skill 2.1.7), LLM-gateway/orchestration services, and self-hosted LLM inference where container patterns address memory, GPU utilization and token throughput (skill 2.2.2). Prefer Bedrock when managed models suffice; use containers when you need custom models, custom serving stacks, or long-lived stateful tools.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Fargate**: each task isolated (own kernel, CPU, memory, ENI); `awsvpc` only; Linux x86_64 or ARM64; task CPU/memory combos up to 32 vCPU (60/120/244 GB); 8+ vCPU needs Linux platform 1.4.0+. Storage: EBS, EFS, bind mounts. Fargate Spot gives discounts with a two-minute interruption warning.
- **Not valid on Fargate**: `gpu`, `privileged`, `placementConstraints`, `sharedMemorySize`, `devices`. So GPU LLM inference does not run via the ECS `gpu` parameter on Fargate.
- **ECS GPU**: EC2 container instances (p3, p4d, p5, g3-g6 families listed); ECS GPU-optimized AMI; set `ECS_ENABLE_GPU_SUPPORT=true`; NVIDIA runtime; set `NVIDIA_DRIVER_CAPABILITIES` if not using NVIDIA/CUDA base images; GPU sharing available; no GPUs on Windows.
- **EKS accelerated AMIs**: AL2023 and Bottlerocket for NVIDIA G/P and Neuron (inf1/inf2/trn1/trn2); AL2023 NVIDIA AMI lacks device plugin; with NVIDIA GPU Operator disable driver and toolkit install.
- **ECR**: private repos with IAM, scan on push, lifecycle policies, cross-Region/cross-account replication, pull through cache, repository creation templates, managed signing. Pay for storage, data transfer, opted-in actions.
- **SOCI** lazy loading: Linux platform 1.4.0, images from ECR, gzip/uncompressed, try for images > 250 MiB.
- **Load balancing** on Fargate: ALB, NLB, GLB; target type `ip`.

## 3. Architecture and integration patterns
- **MCP server on ECS/Fargate**: ALB -> service -> tasks; OAuth in front (Cognito/JWT); behind AgentCore Gateway as target `[unverified: container target specifics]`. AgentCore Runtime is the managed alternative (ARM64 image from ECR).
- **LLM gateway pattern**: Fargate service validates, rate-limits, routes to Bedrock or a self-hosted model; task role calls Bedrock.
- **Self-hosted LLM**: ECS on GPU EC2 or EKS GPU nodes; image from ECR; tune GPU memory vs model size and batch/token throughput `[unverified specifics]`.
- **Image pipeline**: build -> push to ECR -> scan -> replicate to DR Region.

## 4. Exam focus
**Signal keywords -> answer**
- "complex MCP tools, long-running, container" -> ECS (Fargate if no instance mgmt)
- "no servers to manage, containers" -> Fargate
- "GPU, self-hosted LLM, Kubernetes" -> EKS with accelerated AMI; ECS on EC2 GPU instances
- "scan images, store images, replicate" -> ECR

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| ECS vs EKS | AWS-native simplicity | Kubernetes ecosystem, device plugins, portability |
| Fargate vs EC2 | Stateless services, no GPU | GPU, host control, privileged |
| Fargate vs Lambda for MCP | Long-running, heavy, stateful | Short, stateless, bursty |
| Containers vs Bedrock | Custom model/serving stack | Managed FM, least ops |

**Traps**: Fargate has no `gpu` parameter; ECR only stores images; Fargate ALB targets must be `ip`; EKS AL2023 NVIDIA AMI needs a separately installed device plugin.

## 5. Security, governance, cost, and performance
- Task roles per service, not instance keys; ECR repository policies and scan-on-push; managed signing.
- Private subnets with ECR interface endpoints or NAT.
- Fargate Spot only for interruption-tolerant work; GPU instances are the main cost driver (right-size, scale in).
- Faster starts via SOCI and smaller images.

## 6. Diagram
ECR images pulled by Fargate and GPU EC2 workloads behind a load balancer, with a gateway calling Bedrock.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html (Fargate overview, Spot, load balancing)
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html (parameters, sizes, SOCI, networking)
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-gpu.html (ECS GPU)
- https://docs.aws.amazon.com/eks/latest/userguide/ml-eks-optimized-ami.html (EKS accelerated AMIs)
- https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html (ECR features)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html (container MCP on AgentCore Runtime)
- https://awslabs.github.io/mcp/ (ECS/EKS MCP servers)
