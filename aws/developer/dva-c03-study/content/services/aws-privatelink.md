---
id: svc-aws-privatelink
kind: service
domain: services
title: "AWS PrivateLink for developers"
tasks: ["2.3", "1.2"]
skills: []
services: ["AWS PrivateLink"]
sources:
  - https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-share-your-services.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/aws-services-privatelink-support.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
diagram:
  nodes:
    - { id: client, label: "Workload in private subnet", x: 0, y: 0, what: "Lambda, ECS task or EC2 with no public IP", why: "Needs to call an AWS API privately", tip: "No IGW, NAT, VPN or Direct Connect required" }
    - { id: dns, label: "Private DNS", x: 220, y: 0, what: "Default regional service name resolves to endpoint ENI private IPs", why: "No code change for AWS SDKs", tip: "Requires VPC DNS hostnames and DNS resolution enabled" }
    - { id: eni, label: "Interface endpoint ENIs", x: 440, y: 0, what: "One endpoint network interface per selected subnet (one subnet per AZ)", why: "Private entry point into the service", tip: "Attach a security group allowing inbound HTTPS" }
    - { id: pol, label: "Endpoint policy", x: 440, y: 200, what: "Resource policy on the endpoint (must include Principal)", why: "Restrict which principals, actions, resources use the endpoint", tip: "Default policy allows everything; does not replace IAM policies" }
    - { id: svc, label: "AWS service or endpoint service", x: 660, y: 0, what: "For example bedrock-runtime, secretsmanager, or a provider service behind an NLB", why: "Destination of private traffic", tip: "Provider must allow your principal and may accept/reject the request" }
  edges:
    - { from: client, to: dns, label: "resolve" }
    - { from: dns, to: eni, label: "private IP" }
    - { from: eni, to: svc, label: "PrivateLink" }
    - { from: pol, to: eni, label: "evaluated" }
quiz:
  - q: "A company runs an internal API behind a Network Load Balancer in its own VPC and wants customers in other AWS accounts to call it privately without VPC peering or internet exposure. What should the company create?"
    type: single
    options:
      - { text: "A VPC endpoint service backed by the NLB, with permissions granted to the customers' principals", correct: true, explain: "A service provider creates an endpoint service with a load balancer front end and adds permissions; consumers create interface endpoints that connect to it." }
      - { text: "A gateway endpoint for the API", correct: false, explain: "Gateway endpoints exist only for S3 and DynamoDB." }
      - { text: "An internet gateway and a security group open to all", correct: false, explain: "That exposes the service publicly." }
      - { text: "A NAT gateway in each customer VPC", correct: false, explain: "NAT is for outbound internet access, not private service sharing." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-share-your-services.html
  - q: "A VPC interface endpoint to an AWS service exists, but SDK calls from private subnets still time out. The endpoint policy is default. Which TWO checks are most relevant? Choose TWO."
    type: multi
    options:
      - { text: "The security group on the endpoint network interfaces allows inbound HTTPS from the workloads", correct: true, explain: "A security group for the endpoint ENIs must allow the expected traffic, for example inbound HTTPS." }
      - { text: "Private DNS is enabled on the endpoint (and VPC DNS hostnames and resolution are on) or the SDK uses the endpoint URL", correct: true, explain: "Without private DNS, regional service names resolve to public endpoints, so traffic would not use the endpoint." }
      - { text: "A route to the endpoint exists in the route table with a prefix list", correct: false, explain: "That is how gateway endpoints work; interface endpoints use ENIs and DNS." }
      - { text: "The endpoint must be in a public subnet", correct: false, explain: "Not required; interface endpoints work from private subnets." }
      - { text: "A NAT gateway must exist for the endpoint to function", correct: false, explain: "PrivateLink removes the need for NAT, IGW, VPN or Direct Connect." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html
  - q: "Security wants only a specific IAM role in the account to use the Secrets Manager interface endpoint. Which control is attached directly to the endpoint?"
    type: single
    options:
      - { text: "A VPC endpoint policy that lists the allowed principal, actions and resources", correct: true, explain: "An endpoint policy is a resource-based policy on the endpoint; it does not override or replace identity-based or resource-based policies." }
      - { text: "A network ACL on the endpoint", correct: false, explain: "NACLs attach to subnets, not endpoints, and cannot express IAM principals." }
      - { text: "An S3 bucket policy", correct: false, explain: "Unrelated resource." }
      - { text: "A service control policy", correct: false, explain: "SCPs are organizational permission guardrails, not attached to endpoints." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html
  - q: "Which endpoint type does NOT use AWS PrivateLink?"
    type: single
    options:
      - { text: "Gateway endpoints (Amazon S3 and DynamoDB)", correct: true, explain: "Gateway endpoints send traffic via route table prefix lists and do not use AWS PrivateLink." }
      - { text: "Interface endpoints", correct: false, explain: "They are powered by PrivateLink." }
      - { text: "Resource endpoints", correct: false, explain: "A PrivateLink endpoint type for shared resources." }
      - { text: "Service-network endpoints", correct: false, explain: "Also PrivateLink-based." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html
  - q: "A developer must reach Amazon Bedrock model inference and Bedrock Agents runtime APIs privately. Which interface endpoint service names are required?"
    type: single
    options:
      - { text: "com.amazonaws.<region>.bedrock-runtime and com.amazonaws.<region>.bedrock-agent-runtime", correct: true, explain: "Runtime inference APIs use bedrock-runtime and agent runtime APIs use bedrock-agent-runtime; bedrock and bedrock-agent cover control plane and build-time actions." }
      - { text: "com.amazonaws.<region>.bedrock only", correct: false, explain: "That suffix carries control plane actions." }
      - { text: "com.amazonaws.<region>.s3", correct: false, explain: "S3 is unrelated to inference." }
      - { text: "A gateway endpoint for bedrock", correct: false, explain: "Bedrock has no gateway endpoint." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html
  - q: "A provider created a VPC endpoint service. A consumer creates an interface endpoint and sees it in PendingAcceptance. What does this mean?"
    type: single
    options:
      - { text: "The provider requires manual acceptance of connection requests and has not accepted yet", correct: true, explain: "PendingAcceptance is the initial state when requests are manually accepted; if auto-accepted it starts as Pending." }
      - { text: "The endpoint policy denies all access", correct: false, explain: "Policies do not drive this state." }
      - { text: "The endpoint is Available but DNS is not propagated", correct: false, explain: "Available is a different state." }
      - { text: "The consumer security group is missing", correct: false, explain: "Security groups do not cause this state." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html
---

## 1. What it is and when to use it
AWS PrivateLink lets you privately connect a VPC to AWS services, partner (SaaS) services, your own services in other VPCs/accounts, and shared resources, using private IPs and without an internet gateway, NAT device, public IP, Direct Connect or VPN. On the exam it is the answer to "keep traffic to AWS APIs (Bedrock, Secrets Manager, STS, KMS, SQS...) off the internet from private subnets" and "expose my service to other accounts privately".

## 2. Key concepts, limits, quotas, pricing dimensions
- **Roles**: *service provider* (owner of endpoint service; AWS, partners, other accounts) and *consumer* (creates a VPC endpoint). Traffic stays within the AWS network.
- **VPC endpoint types**: **Interface** (TCP/UDP to an endpoint service, DNS-resolved), **GatewayLoadBalancer** (appliance fleets), **Resource** (a shared database/instance/IP/domain target, no load balancer), **Tunnel** (a shared network segment, GENEVE-encapsulated), **Service network** (many services/resources via one endpoint). **Gateway** endpoints (S3, DynamoDB) are a separate type and do NOT use PrivateLink.
- **Endpoint service** (provider): needs a load balancer (Network Load Balancer is the documented front end for sharing a service); not available to consumers until you add permissions for specific principals; provider can accept or reject connection requests; generated DNS name `endpoint_service_id.region.vpce.amazonaws.com`; recommended in at least two AZs. Optional provider private DNS name.
- **Endpoint network interface**: requester-managed ENI in each subnet you select (one subnet per AZ); IPv4/IPv6 depending on endpoint IP type.
- **Endpoint states**: PendingAcceptance, Pending, Available, Rejected, Expired, Failed, Deleting, Deleted.
- **Endpoint policy**: resource-based JSON policy on the endpoint (must contain `Principal`, max 20,480 characters); default allows `*` on `*`; does not override IAM or resource policies; not all services support endpoint policies (then full access); gateway endpoints require `Principal: "*"` and use `aws:PrincipalArn` to scope identities.
- **Private DNS**: default regional DNS name resolves to endpoint private IPs; needs VPC DNS hostnames and DNS resolution enabled; otherwise use the vpce-specific DNS name or SDK `endpoint_url`. Route 53 private hosted zones enable split-horizon DNS.
- **Cross-Region**: console lets you enable a cross-Region endpoint to a service in another Region.
- **Pricing**: interface endpoints are billed hourly plus data processing; gateway endpoints are free.
- **Examples of service names**: `com.amazonaws.<region>.bedrock`, `.bedrock-runtime`, `.bedrock-agent`, `.bedrock-agent-runtime`, `.secretsmanager`, `.kms`, `.sqs`, `.sns`, `.sts`, `.logs`, `.lambda`, `.states` (Step Functions).

## 3. Architecture and integration patterns
- **Private AWS API calls**: Lambda in private subnets -> interface endpoint ENIs -> service; attach a security group that allows HTTPS inbound from the function SG; combine with a restrictive endpoint policy.
- **Defence in depth with IAM**: endpoint policy + identity policy + resource policy (for example bucket/KMS key policy conditioned on `aws:SourceVpce`) `[unverified: SourceVpce condition not in fetched pages]`.
- **Share your service**: NLB -> endpoint service -> consumers' interface endpoints; accept requests, allow principals; consumers get Regional and zonal DNS names.
- **Bedrock**: see the Bedrock endpoint list; FIPS variants (`bedrock-fips`, `bedrock-runtime-fips`) exist in listed Regions. `aws:SourceIp` is absent through a VPC endpoint.
- **Other AI tools**: Kiro supports interface endpoints (for example `com.amazonaws.us-east-1.q`); AgentCore supports VPC endpoints for Runtime and Gateway APIs.

## 4. Exam focus
**Signal keywords -> answer**
- "without internet gateway/NAT", "private connectivity to AWS service" -> **interface endpoint (PrivateLink)**
- "S3 or DynamoDB, free, route table" -> **gateway endpoint**
- "expose my service to many customer VPCs/accounts privately, no peering, overlapping CIDRs OK" -> **PrivateLink endpoint service (NLB)**
- "restrict which principals can use the endpoint" -> **endpoint policy**
- "traffic should not traverse internet to Bedrock" -> **bedrock-runtime interface endpoint**
- "SDK still goes to public IPs" -> **private DNS not enabled**

| X vs Y | PrivateLink | VPC peering |
|---|---|---|
| Scope | One service/resource, one direction (consumer initiates) | Whole VPC network |
| CIDR overlap | Allowed | Not allowed `[unverified: not in fetched pages]` |
| Access control | Endpoint policy, provider permissions | Route tables, SGs |

**Traps**: gateway endpoints are not PrivateLink; interface endpoints cost money; endpoint policy is not a substitute for IAM; interface endpoint needs a security group; you cannot select two subnets in the same AZ; the default policy is fully open.

## 5. Security, governance, cost, and performance
- Shrink the attack surface: no public IPs, no internet path; add endpoint policies for least privilege.
- Pair with VPC Flow Logs and CloudTrail for visibility.
- Cost: hourly per endpoint per AZ plus per-GB; consolidate endpoints in shared-services VPCs where appropriate `[unverified]`; use free gateway endpoints for S3/DynamoDB.
- Availability: deploy endpoints in multiple AZs.

## 6. Diagram
Private DNS resolves a service name to endpoint ENIs in your subnets; the endpoint policy gates which principals can use the connection to the service.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html (overview, pricing pointer)
- https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html (concepts, endpoint types and states)
- https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html (interface endpoint prerequisites)
- https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html (gateway endpoints)
- https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html (endpoint policies)
- https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-share-your-services.html (endpoint services)
- https://docs.aws.amazon.com/vpc/latest/privatelink/aws-services-privatelink-support.html (service names)
- https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html (Bedrock endpoints)
