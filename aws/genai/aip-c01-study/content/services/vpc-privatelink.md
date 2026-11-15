---
id: svc-vpc-privatelink
kind: service
domain: services
title: "VPC and PrivateLink for private Bedrock access"
tasks: ["2.3", "3.2"]
skills: []
services: ["Amazon VPC", "AWS PrivateLink"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/usingVPC.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
diagram:
  nodes:
    - { id: app, label: "Lambda/ECS in private subnet", x: 0, y: 0, what: "Workload with no internet route", why: "Isolated GenAI app tier", tip: "No NAT or IGW needed for Bedrock when endpoints exist" }
    - { id: rt, label: "vpce bedrock-runtime", x: 220, y: 0, what: "Interface endpoint for InvokeModel/Converse", why: "Private path to inference", tip: "Attach an endpoint policy to restrict actions" }
    - { id: agent, label: "vpce bedrock-agent-runtime", x: 220, y: 140, what: "Interface endpoint for agent runtime APIs", why: "InvokeAgent/Retrieve privately", tip: "Separate endpoint from bedrock-runtime" }
    - { id: s3, label: "S3 gateway endpoint", x: 220, y: 280, what: "Route-table endpoint to S3", why: "Private access to data and training buckets", tip: "Gateway endpoints do not use PrivateLink" }
    - { id: bedrock, label: "Amazon Bedrock", x: 440, y: 0, what: "Managed FM service", why: "Inference target", tip: "Private DNS keeps default hostnames" }
    - { id: bucket, label: "S3 data bucket", x: 440, y: 280, what: "KB sources and training data", why: "Data stays on AWS network", tip: "Pair with bucket policy on aws:SourceVpce [unverified]" }
  edges:
    - { from: app, to: rt, label: "HTTPS" }
    - { from: rt, to: bedrock }
    - { from: app, to: agent }
    - { from: agent, to: bedrock }
    - { from: app, to: s3 }
    - { from: s3, to: bucket }
quiz:
  - q: "A Lambda function in a private subnet with no NAT gateway calls Converse and also Retrieve on a knowledge base. Which interface endpoints are required?"
    type: single
    options:
      - { text: "bedrock-runtime and bedrock-agent-runtime", correct: true, explain: "Runtime API actions use the bedrock-runtime endpoint; Agents runtime APIs use bedrock-agent-runtime." }
      - { text: "bedrock only", correct: false, explain: "The bedrock endpoint covers the control plane API." }
      - { text: "bedrock-agent only", correct: false, explain: "That is for agents build-time APIs." }
      - { text: "None; Lambda reaches Bedrock privately by default", correct: false, explain: "Without an internet path or endpoints the calls cannot reach the public service endpoints." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - q: "After creating a bedrock-runtime interface endpoint without private DNS, existing code still times out. What is the documented fix?"
    type: single
    options:
      - { text: "Enable the Private DNS name on the endpoint, or pass the vpce-specific endpoint URL in the SDK client", correct: true, explain: "With private DNS no code changes are needed; otherwise set endpoint_url to the VPC endpoint DNS name." }
      - { text: "Add an internet gateway", correct: false, explain: "That defeats the isolation goal." }
      - { text: "Create a gateway endpoint for Bedrock", correct: false, explain: "Gateway endpoints exist only for S3 and DynamoDB." }
      - { text: "Switch to a FIPS Region", correct: false, explain: "FIPS endpoints are unrelated to resolution." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - q: "Security wants the interface endpoint to permit only bedrock:InvokeModel and InvokeModelWithResponseStream from the VPC. What mechanism does this?"
    type: single
    options:
      - { text: "A custom VPC endpoint policy attached to the interface endpoint", correct: true, explain: "The default policy allows full access; a custom endpoint policy lists allowed principals, actions and resources." }
      - { text: "A security group rule on the endpoint listing API actions", correct: false, explain: "Security groups filter network traffic, not API actions." }
      - { text: "A Bedrock guardrail", correct: false, explain: "Guardrails filter content." }
      - { text: "Route table entries", correct: false, explain: "Routes do not evaluate API actions." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - q: "Which statements are correct about private connectivity for Bedrock-related data paths? Choose TWO."
    type: multi
    options:
      - { text: "Gateway endpoints send traffic to Amazon S3 or DynamoDB and do not use AWS PrivateLink", correct: true, explain: "Documented distinction between gateway and interface endpoints." }
      - { text: "Model customization and batch inference jobs can be configured to run with a VPC", correct: true, explain: "usingVPC lists model customization and batch inference among features that can use a VPC." }
      - { text: "Interface endpoints require an internet gateway on the VPC", correct: false, explain: "PrivateLink works without IGW, NAT, VPN or Direct Connect." }
      - { text: "FIPS endpoint services are available in every Region", correct: false, explain: "bedrock-fips and bedrock-runtime-fips are listed for a limited set of Regions such as us-east-1, us-east-2, us-west-2, ca-central-1 and GovCloud." }
      - { text: "Default endpoint policy denies all actions", correct: false, explain: "The default allows full access." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/usingVPC.html
  - q: "On-premises clients connected through Direct Connect must call Bedrock privately in a hub VPC. Which approach fits?"
    type: single
    options:
      - { text: "Interface VPC endpoint in the hub VPC, resolving the Bedrock hostname to endpoint ENIs for on-premises callers", correct: true, explain: "Consumers can access endpoint services from their VPCs or from on premises; private DNS plus resolution to endpoint private IPs is the pattern." }
      - { text: "Public endpoint with IP allow-list on Bedrock", correct: false, explain: "Bedrock has no IP allow-list feature in the fetched docs; traffic would traverse the internet." }
      - { text: "Gateway endpoint for Bedrock", correct: false, explain: "Not a supported type for Bedrock." }
      - { text: "Place Bedrock inside your VPC", correct: false, explain: "Bedrock is a managed service; you reach it through an endpoint." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html
---

## 1. What it is and when to use it
Amazon VPC provides the isolated network; AWS PrivateLink exposes AWS services to it through interface endpoints with private IPs, so GenAI traffic reaches Bedrock without an internet gateway, NAT, VPN or Direct Connect. Use it when requirements say "no public internet", "private connectivity", or "isolate network" for inference, agents, and data access.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Bedrock endpoint service names** (`com.amazonaws.<region>.<suffix>`): `bedrock` (control plane), `bedrock-runtime` (runtime APIs), `bedrock-mantle`, `bedrock-agent` (agents build-time), `bedrock-agent-runtime` (agents runtime), plus `bedrock-fips` and `bedrock-runtime-fips` (limited Regions: us-east-1, us-east-2, us-west-2, ca-central-1, us-gov-east-1, us-gov-west-1).
- **Private DNS**: if enabled, default hostnames (for example `bedrock-runtime.<region>.amazonaws.com`) resolve to the endpoint with no code change; else set the SDK `endpoint_url` to `https://<vpce-id>.bedrock-runtime.<region>.vpce.amazonaws.com`.
- **Endpoint policy**: IAM resource policy on the endpoint; default allows all actions by all principals on all resources; restrict principals, actions, resources (for example only `InvokeModel*`).
- **Endpoint ENIs**: requester-managed, one per enabled subnet; Bedrock endpoints span multiple AZs (enable at least two for resilience `[unverified recommendation]`).
- **Endpoint types**: Interface (PrivateLink), Gateway Load Balancer, Resource, Tunnel, Service network; **Gateway** endpoints (S3 and DynamoDB only) do not use PrivateLink.
- **Bedrock features that can use a VPC**: model customization jobs, batch inference jobs, Knowledge Bases with OpenSearch Serverless via interface endpoint; VPC Flow Logs monitor job container traffic.
- **Cross-Region inference**: data stays on the AWS network and is encrypted in transit between Regions.
- **Pricing**: interface endpoints bill per endpoint-hour and per GB processed `[unverified, not fetched]`.

## 3. Architecture and integration patterns
- **Isolated app tier**: private subnets -> `bedrock-runtime` (+ `bedrock-agent-runtime` for agents/KBs) interface endpoints -> Bedrock; S3 gateway endpoint for data; CloudWatch Logs and KMS endpoints as needed `[unverified list]`.
- **Hybrid**: Direct Connect/VPN to a hub VPC hosting endpoints; Route 53 private hosted zones or resolver rules for DNS.
- **Locked-down data path**: S3 bucket policy restricting to the VPC endpoint `[unverified condition detail]`, KMS ViaService, endpoint policy limiting model ARNs.
- **Jobs**: pass VPC config (subnets, security groups) to customization/batch jobs so training data never traverses the internet.

## 4. Exam focus
**Signal keywords -> answer**
- "no internet / private connectivity to Bedrock" -> interface endpoint (PrivateLink)
- "invoke agent / retrieve from KB privately" -> `bedrock-agent-runtime`
- "restrict which models via the VPC" -> endpoint policy
- "S3 privately" -> gateway endpoint
- "FIPS" -> `bedrock-fips`/`bedrock-runtime-fips`

| X vs Y | Choose X when | Choose Y when |
|---|---|---|
| Interface vs gateway endpoint | Bedrock and most AWS services | S3 or DynamoDB route-table based |
| bedrock-runtime vs bedrock-agent-runtime | InvokeModel/Converse | InvokeAgent/Retrieve/RetrieveAndGenerate |
| Endpoint policy vs IAM policy | Constrain what the VPC path allows | Constrain what the principal can do |
| PrivateLink vs NAT | No public path required | Need arbitrary internet egress |

**Traps**: one endpoint does not cover all four Bedrock API families; private DNS off means code must override the URL; the default endpoint policy is wide open; security groups are not API-aware; the endpoint policy and IAM both must allow.

## 5. Security, governance, cost, and performance
- Enforce with SCP/IAM conditions that calls originate through the endpoint `[aws:SourceVpce unverified in fetched pages]`.
- Use VPC Flow Logs and CloudTrail for monitoring; TLS 1.2+ is required by Bedrock.
- Cost: endpoint-hours across AZs and data processed; consolidate endpoints in a shared-services VPC when appropriate.
- Latency: private path avoids NAT hops; endpoints scale automatically `[unverified]`.

## 6. Diagram
Private subnet workload reaching Bedrock through interface endpoints and S3 through a gateway endpoint.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html (service names, private DNS, endpoint policy, FIPS)
- https://docs.aws.amazon.com/bedrock/latest/userguide/usingVPC.html (Bedrock features that use VPC)
- https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html (endpoint types, ENIs, policies)
- https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html (cross-Region data path)
