---
id: svc-amazon-eks
kind: service
domain: services
title: "Amazon EKS for developers"
tasks: ["3.3"]
skills: []
services: ["Amazon EKS"]
sources:
  - https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html
  - https://docs.aws.amazon.com/eks/latest/userguide/fargate.html
  - https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
diagram:
  nodes:
    - { id: dev, label: "Developer / CI", x: 0, y: 0, what: "kubectl, CodeBuild, CodePipeline EKS action, or GitOps", why: "Applies Kubernetes manifests", tip: "Manifests are standard Kubernetes YAML" }
    - { id: ecr, label: "Amazon ECR", x: 220, y: 0, what: "Image registry for pod images", why: "Pods pull the container image", tip: "Reference the image in the Deployment spec" }
    - { id: cp, label: "EKS control plane", x: 440, y: 0, what: "AWS-managed Kubernetes API, scheduler, etcd", why: "Receives manifests, reconciles desired state", tip: "You never manage control-plane servers" }
    - { id: nodes, label: "Managed nodes / Auto Mode", x: 660, y: -80, what: "EC2 worker nodes (data plane)", why: "Run pods needing DaemonSets, EBS, GPUs", tip: "Auto Mode lets EKS manage nodes too" }
    - { id: fg, label: "Fargate profile", x: 660, y: 80, what: "Serverless pod compute selected by namespace/labels", why: "No nodes to manage", tip: "Pods must match a profile or stay Pending" }
    - { id: lb, label: "ALB / NLB", x: 880, y: 0, what: "Load balancer from Service/Ingress", why: "Exposes the app", tip: "Fargate requires IP targets" }
  edges:
    - { from: dev, to: cp, label: "apply manifests" }
    - { from: ecr, to: nodes, label: "image pull" }
    - { from: cp, to: nodes, label: "schedule pods" }
    - { from: cp, to: fg, label: "schedule pods" }
    - { from: nodes, to: lb, label: "targets" }
quiz:
  - q: "A team wants to run Kubernetes pods without managing EC2 worker nodes, selecting which pods run serverless by namespace and labels. Which EKS feature fits?"
    type: single
    options:
      - { text: "Fargate profiles", correct: true, explain: "Fargate profiles control which pods start on Fargate; each pod gets its own compute boundary." }
      - { text: "Managed node groups only", correct: false, explain: "Managed node groups still use EC2 instances." }
      - { text: "Amazon ECS task definitions", correct: false, explain: "That is ECS, not Kubernetes." }
      - { text: "Karpenter on EC2 Spot only", correct: false, explain: "That still provisions instances." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/fargate.html
  - q: "A pod was created in a cluster that has a Fargate profile for namespace 'prod', but the pod is in namespace 'staging' and stays Pending with no nodes. Why?"
    type: single
    options:
      - { text: "Pods must match a Fargate profile at scheduling time; otherwise they can remain Pending without node capacity", correct: true, explain: "Pods that don't match a Fargate profile might be stuck as Pending." }
      - { text: "Fargate pods require a public subnet", correct: false, explain: "Fargate pods run only in private subnets." }
      - { text: "Fargate does not support Deployments", correct: false, explain: "Standard Kubernetes workloads are supported." }
      - { text: "The control plane is down", correct: false, explain: "The control plane is managed and scheduling failed because of the profile mismatch." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/fargate.html
  - q: "A workload needs a DaemonSet log agent and privileged containers. Where can it run? Choose TWO valid statements."
    type: multi
    options:
      - { text: "On EC2 nodes (managed node groups) because DaemonSets and privileged containers are not supported on Fargate", correct: true, explain: "The Fargate considerations list DaemonSets and privileged containers as unsupported." }
      - { text: "On Fargate if the logging agent is run as a sidecar container instead of a DaemonSet", correct: true, explain: "The docs recommend reconfiguring daemons to run as sidecars in the pod on Fargate." }
      - { text: "On Fargate using HostNetwork", correct: false, explain: "HostPort and HostNetwork are not supported on Fargate." }
      - { text: "On Fargate with privileged: true", correct: false, explain: "Privileged containers are not supported." }
      - { text: "On Fargate with EBS volumes", correct: false, explain: "EBS volumes cannot be mounted to Fargate pods." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/fargate.html
  - q: "Which responsibility does AWS take in standard Amazon EKS?"
    type: single
    options:
      - { text: "Managing the Kubernetes control plane components", correct: true, explain: "In EKS standard, AWS manages the control plane; EKS Auto Mode also manages nodes." }
      - { text: "Writing and applying your application manifests", correct: false, explain: "You own workload definitions." }
      - { text: "Patching every worker node in a self-managed node group", correct: false, explain: "Node management is yours unless you use Auto Mode or Fargate." }
      - { text: "Choosing your container images", correct: false, explain: "That is the developer's responsibility." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html
  - q: "A pipeline must deploy manifests to an EKS cluster as a stage. Which CodePipeline capability exists?"
    type: single
    options:
      - { text: "The Amazon EKS deploy action (V2 pipelines only)", correct: true, explain: "The valid providers table lists an Amazon EKS action supported on V2 pipelines." }
      - { text: "The Amazon ECS (Blue/Green) action", correct: false, explain: "That targets ECS via CodeDeploy." }
      - { text: "The Elastic Beanstalk action", correct: false, explain: "Beanstalk deploys to Beanstalk environments." }
      - { text: "An S3 deploy action", correct: false, explain: "That copies files to a bucket." }
    source: https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html
  - q: "A team wants Git as the source of truth with continuous reconciliation of Kubernetes manifests into the cluster, managed by AWS. Which EKS feature supports this?"
    type: single
    options:
      - { text: "EKS Capabilities with Argo CD (declarative GitOps continuous deployment)", correct: true, explain: "EKS Capabilities include Argo CD, ACK and kro as fully managed cluster services." }
      - { text: "Fargate profiles", correct: false, explain: "Control where pods run, not deployment source." }
      - { text: "Nitro Sandboxes", correct: false, explain: "That is pod isolation." }
      - { text: "VPC CNI plugin", correct: false, explain: "That provides pod networking." }
    source: https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html
---

## 1. What it is and when to use it
Amazon EKS is managed Kubernetes. AWS runs the control plane; you deploy Kubernetes manifests for your workloads and choose compute (managed EC2 nodes, Fargate profiles, or EKS Auto Mode). Choose EKS when you need Kubernetes APIs and tooling or portability; choose ECS for AWS-native simplicity. The exam expects you to recognise EKS as a deploy target and to know manifest-based deployment and the Fargate limits.

## 2. Key concepts, limits, quotas, pricing dimensions
- **EKS standard**: AWS manages the control plane. **EKS Auto Mode** also manages nodes (provisioning, scaling, OS patching). EKS is certified Kubernetes-conformant, so standard manifests (Deployment, Service, Ingress, ConfigMap) work unchanged; standard and extended version support exist.
- **Manifests**: YAML objects applied with `kubectl apply -f` or pipelines/GitOps; a Deployment describes replicas, pod template and image; a Service/Ingress exposes it `[unverified: manifest syntax and kubectl commands are general Kubernetes knowledge, not from the fetched pages]`.
- **Compute**: managed nodes (EC2, full instance range incl. Graviton), **Fargate** (serverless pods), Auto Mode.
- **Fargate considerations** (docs): each pod has its own compute boundary (own kernel, CPU, memory, ENI); pods must match a **Fargate profile** or may stay Pending; **no DaemonSets** (use sidecars), **no privileged containers**, no HostPort/HostNetwork, **no GPUs**, no EBS volumes (EFS supported), **private subnets only**, load balancers via **IP targets**, no IMDS for pods (use IAM roles for service accounts), no Fargate Spot, default `nofile` 1024 soft / 65535 hard, cannot deploy to Outposts/Wavelength/Local Zones, Linux only.
- **Auth**: IAM plus Kubernetes RBAC; workloads get AWS access via Kubernetes service accounts (IAM roles for service accounts).
- **EKS Capabilities** (managed): Argo CD (GitOps CD), AWS Controllers for Kubernetes (ACK), kro.
- **Pricing**: per-cluster charge plus the AWS resources you use (EC2, EBS, Fargate, load balancers, data transfer); Auto Mode, Capabilities and Hybrid Nodes have separate pricing.

## 3. Architecture and integration patterns
- CodePipeline (V2) **EKS deploy action** applies manifests after CodeBuild builds and pushes an image to ECR.
- GitOps: Argo CD capability reconciles manifests from Git.
- Observability: CloudWatch, Prometheus, CloudTrail, ADOT; images in ECR; ELB for exposure.
- Rolling updates are Kubernetes Deployment behavior `[unverified: strategy fields not in fetched pages]`; ALB-based canary needs tooling beyond the default Deployment.

## 4. Exam focus
**Signal keywords -> answer**
- "Kubernetes manifests", "kubectl" -> EKS
- "no worker nodes to manage, per-pod compute" -> EKS on Fargate (profile)
- "DaemonSet / privileged / GPU / EBS" -> EC2 nodes, not Fargate
- "managed Argo CD / GitOps" -> EKS Capabilities
- "AWS manages nodes too" -> EKS Auto Mode
- "pods need AWS permissions" -> IAM roles for service accounts

| X vs Y | X | Y |
|---|---|---|
| ECS vs EKS | AWS-native, task definitions | Kubernetes, manifests, portability |
| Managed nodes vs Fargate | EC2 control, DaemonSets, EBS, GPUs | No nodes, pod isolation, limited features |
| EKS standard vs Auto Mode | You manage nodes | AWS manages nodes |

**Traps**: Fargate pods only in private subnets; DaemonSet agents must become sidecars; Fargate pods cannot use EC2 IMDS; a pod not matching any profile hangs in Pending; completed Jobs on Fargate keep costing until cleaned (use `ttlSecondsAfterFinished`).

## 5. Security, governance, cost, and performance
- Per-pod VM isolation on Fargate; shared responsibility still applies (separate clusters isolate best).
- Use IAM roles for service accounts, not node credentials; pull images from private ECR.
- Cost: cluster fee + compute; Fargate per pod size; Savings Plans apply to compute.
- Performance: size Fargate pods via Vertical Pod Autoscaler, scale with Horizontal Pod Autoscaler.

## 6. Diagram
Manifests reach the managed control plane, which schedules pods onto managed nodes or Fargate; images come from ECR and traffic enters through a load balancer.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html (EKS overview, Auto Mode, Capabilities, pricing)
- https://docs.aws.amazon.com/eks/latest/userguide/fargate.html (Fargate considerations)
- https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-valid-providers.html (EKS deploy action)
