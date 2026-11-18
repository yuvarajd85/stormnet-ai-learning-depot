---
id: svc-amazon-vpc
kind: service
domain: services
title: "Amazon VPC for developers"
tasks: ["1.2", "2.3"]
skills: []
services: ["Amazon VPC"]
sources:
  - https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html
  - https://docs.aws.amazon.com/vpc/latest/userguide/amazon-vpc-limits.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html
  - https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html
  - https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html
diagram:
  nodes:
    - { id: lam, label: "Lambda (VPC-attached)", x: 0, y: 200, what: "Function with VpcConfig: subnets and security groups", why: "Reach private resources such as RDS or ElastiCache", tip: "Execution role needs ec2 ENI permissions (AWSLambdaVPCAccessExecutionRole)" }
    - { id: priv, label: "Private subnet", x: 220, y: 200, what: "No direct route to an internet gateway", why: "Hosts the function and databases", tip: "A public subnet does NOT give a Lambda internet access" }
    - { id: sg, label: "Security group", x: 440, y: 200, what: "Stateful allow rules on the resource ENI", why: "Fine-grained access (for example DB port from the Lambda SG)", tip: "Return traffic is automatically allowed" }
    - { id: nat, label: "NAT gateway (public subnet)", x: 220, y: 0, what: "Outbound internet for private subnets", why: "Calls to external SaaS APIs", tip: "Lives in a public subnet, routes to the IGW; has hourly and data charges" }
    - { id: gw, label: "Gateway endpoint (S3, DynamoDB)", x: 440, y: 0, what: "Route-table prefix-list route to S3 or DynamoDB", why: "Private access at no charge", tip: "Only S3 and DynamoDB use gateway endpoints" }
    - { id: ifc, label: "Interface endpoint (PrivateLink)", x: 660, y: 0, what: "ENIs with private IPs for AWS APIs such as Bedrock, Secrets Manager", why: "Reach AWS APIs without NAT or IGW", tip: "Needs a security group allowing HTTPS from your resources" }
    - { id: db, label: "RDS / private resource", x: 660, y: 200, what: "Database in private subnets", why: "Not exposed to the internet", tip: "Allow inbound only from the function's security group" }
  edges:
    - { from: lam, to: priv, label: "ENI" }
    - { from: priv, to: sg, label: "filtered by" }
    - { from: sg, to: db, label: "TCP" }
    - { from: priv, to: nat, label: "0.0.0.0/0" }
    - { from: priv, to: gw, label: "prefix list" }
    - { from: priv, to: ifc, label: "private DNS" }
quiz:
  - q: "A Lambda function attached to a VPC must call an external third-party REST API on the internet. Its subnets are private. Which change gives it internet access?"
    type: single
    options:
      - { text: "Route the private subnets' 0.0.0.0/0 traffic to a NAT gateway located in a public subnet", correct: true, explain: "Attaching a function to a VPC restricts it to VPC resources; internet access requires VPC internet configuration such as a NAT gateway in a public subnet routed to an internet gateway." }
      - { text: "Attach the function to a public subnet", correct: false, explain: "Connecting a function to a public subnet gives it neither internet access nor a public IP." }
      - { text: "Add a public IP to the execution role", correct: false, explain: "Roles do not have IP addresses." }
      - { text: "Create a gateway endpoint for the external API", correct: false, explain: "Gateway endpoints exist only for S3 and DynamoDB." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html
  - q: "After attaching a function to a VPC with the AWS CLI, the update fails with permission errors about network interfaces. What is the simplest fix?"
    type: single
    options:
      - { text: "Attach the AWSLambdaVPCAccessExecutionRole managed policy to the function's execution role", correct: true, explain: "Lambda needs ec2:CreateNetworkInterface, DescribeNetworkInterfaces, DescribeSubnets, DeleteNetworkInterface, AssignPrivateIpAddresses and UnassignPrivateIpAddresses, which the managed policy provides." }
      - { text: "Add an inbound rule on the NACL for port 443", correct: false, explain: "The error is IAM, not network filtering." }
      - { text: "Increase the function timeout", correct: false, explain: "Timeouts do not affect ENI creation permissions." }
      - { text: "Use a dedicated-tenancy VPC", correct: false, explain: "Lambda cannot connect directly to a VPC with dedicated instance tenancy." }
    source: https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html
  - q: "An application subnet's NACL allows inbound TCP 443 from a partner network, but connections still time out. Responses to the partner are not leaving. What is the most likely cause?"
    type: single
    options:
      - { text: "NACLs are stateless, so an outbound rule must allow the return traffic (ephemeral ports)", correct: true, explain: "Network ACLs do not remember previous traffic; allowed inbound traffic does not automatically allow responses, unlike stateful security groups." }
      - { text: "Security groups are stateless", correct: false, explain: "Security groups are stateful." }
      - { text: "NACL rules are evaluated highest number first", correct: false, explain: "Rules are evaluated from the lowest number upward and processing stops at the first match." }
      - { text: "A subnet can have multiple NACLs and they conflict", correct: false, explain: "A subnet is associated with exactly one network ACL at a time." }
    source: https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html
  - q: "Private-subnet workloads read and write large objects in Amazon S3. The team wants private access with no hourly endpoint charge and no NAT data processing. What should they use?"
    type: single
    options:
      - { text: "A gateway VPC endpoint for S3 added to the subnet route tables", correct: true, explain: "Gateway endpoints for S3 and DynamoDB add a prefix-list route to selected route tables and have no additional charge." }
      - { text: "An interface endpoint for S3 in every subnet", correct: false, explain: "S3 supports interface endpoints too, but they bill hourly plus data processing." }
      - { text: "A public NAT gateway", correct: false, explain: "NAT works but adds hourly and data charges." }
      - { text: "An internet gateway attached to the private subnet", correct: false, explain: "That makes it a public subnet and removes the privacy goal." }
    source: https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html
  - q: "Which differences between security groups and network ACLs are correct? Choose TWO."
    type: multi
    options:
      - { text: "Security groups are stateful; network ACLs are stateless", correct: true, explain: "Documented directly in both user guide pages." }
      - { text: "Security groups apply to resources' network interfaces; network ACLs apply at the subnet level", correct: true, explain: "A security group controls traffic for the resources it is associated with, while a NACL controls traffic entering and leaving a subnet." }
      - { text: "Network ACLs evaluate all rules and the most specific wins", correct: false, explain: "NACL rules are evaluated in number order and the first match applies." }
      - { text: "A subnet can have up to five NACLs", correct: false, explain: "A subnet has one NACL at a time; a network interface can have up to five security groups by default." }
      - { text: "Security groups support explicit deny rules", correct: false, explain: "Security groups only define allowed traffic; explicit deny belongs to NACLs." }
    source: https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html
  - q: "A subnet's route table contains a route 0.0.0.0/0 to an internet gateway. How is the subnet classified, and is that alone enough for an EC2 instance in it to reach the internet over IPv4?"
    type: single
    options:
      - { text: "Public subnet; the instance also needs a public IPv4 address (or Elastic IP) and permissive security group/NACL rules", correct: true, explain: "An internet gateway enables instances in public subnets to connect if the resource has a public IPv4 address or an IPv6 address." }
      - { text: "Private subnet; NAT is automatic", correct: false, explain: "A route to an IGW defines a public subnet." }
      - { text: "Isolated subnet", correct: false, explain: "Isolated subnets have no routes outside the VPC." }
      - { text: "VPN-only subnet", correct: false, explain: "That route target is a virtual private gateway." }
    source: https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html
---

## 1. What it is and when to use it
Amazon VPC is your logically isolated virtual network. For the Developer exam it is mostly a *connectivity* topic: attach Lambda to private resources, choose subnets and security groups, give private workloads controlled paths to AWS APIs (endpoints) or the internet (NAT), and understand why a connection is blocked. You are not asked to design multi-VPC architectures or Transit Gateway topologies.

## 2. Key concepts, limits, quotas, pricing dimensions
- **VPC** spans a Region; **subnet** lives in exactly one Availability Zone. A default VPC exists in each Region. No charge for a VPC itself; NAT gateways, public IPv4 addresses, interface endpoints, traffic mirroring etc. cost money.
- **Subnet types by routing**: *public* (route to an internet gateway), *private* (no direct IGW route; needs NAT for internet), *VPN-only*, *isolated* (no routes outside VPC).
- **Internet gateway**: horizontally scaled, free; instance also needs a public IPv4/IPv6 address. **NAT gateway**: public (in a public subnet with an Elastic IP, default) or private connectivity type; lets private instances initiate outbound connections, blocks unsolicited inbound.
- **Security group (SG)**: stateful, allow rules only, attached to network interfaces/resources, multiple per resource; no extra charge; SGs do not filter traffic to Amazon DNS, DHCP, instance metadata, Time Sync. **Network ACL (NACL)**: stateless, allow and deny, subnet level, rules numbered 1-32766 evaluated lowest first and first match wins; one NACL per subnet (default NACL if none chosen).
- **Endpoints**: *gateway* (S3 and DynamoDB only, route-table prefix list, free, not PrivateLink) vs *interface* (PrivateLink ENIs, hourly + data charges, one subnet per AZ, security group on the endpoint ENI). See the PrivateLink page.
- **Quotas (defaults)**: VPCs per Region 5; subnets per VPC 200; IPv4 CIDR blocks per VPC 5; internet gateways per Region 5; NAT gateways per AZ 5; Elastic IPs per Region 5; security groups per Region 2,500; rules per SG 60 (inbound and outbound separately); SGs per network interface 5 (up to 16, rules x SGs capped at 1,000). Most are adjustable.
- **Lambda in a VPC**: configure `VpcConfig` (subnet IDs, security group IDs). Lambda creates shared **Hyperplane ENIs** per unique subnet + security-group combination, so reusing combinations avoids new ENIs. Execution role needs `ec2:CreateNetworkInterface`, `DescribeNetworkInterfaces`, `DescribeSubnets`, `DeleteNetworkInterface`, `AssignPrivateIpAddresses`, `UnassignPrivateIpAddresses` (managed policy `AWSLambdaVPCAccessExecutionRole`). Outbound IPv6 is off by default and needs dual-stack subnets. Dedicated-tenancy VPCs are not directly supported.
- **Lambda internet behavior**: by default a function has public internet access; once VPC-attached it can reach only VPC resources until you add NAT or endpoints. A public subnet does not help.

## 3. Architecture and integration patterns
- **Lambda -> RDS / ElastiCache**: function in private subnets; DB SG allows the DB port from the function's SG (SG-to-SG reference); consider RDS Proxy for connection pooling `[unverified: not fetched]`.
- **Lambda -> AWS APIs privately**: gateway endpoints for S3/DynamoDB; interface endpoints for Bedrock, Secrets Manager, SQS, STS and others, avoiding NAT.
- **Lambda -> external API**: NAT gateway in a public subnet; one NAT per AZ for resilience (per-AZ quota applies).
- **Observability**: VPC Flow Logs capture IP traffic metadata per network interface; Reachability Analyzer for debugging `[unverified: not fetched in detail]`.

## 4. Exam focus
**Signal keywords -> answer**
- "Lambda must reach RDS in a private subnet" -> **VPC config (private subnets + SG)**
- "after VPC attach, function can't call internet/AWS API" -> **NAT gateway or interface/gateway endpoint**
- "private access to S3/DynamoDB, no cost" -> **gateway endpoint**
- "private access to Bedrock/Secrets Manager/other AWS API" -> **interface endpoint (PrivateLink)**
- "return traffic blocked, explicit deny, subnet-level" -> **NACL (stateless)**
- "only allow DB port from app tier" -> **security group referencing app SG**
- "ENI creation permission error" -> **AWSLambdaVPCAccessExecutionRole**

| Security group vs NACL | SG | NACL |
|---|---|---|
| Level | Network interface / resource | Subnet |
| State | Stateful | Stateless |
| Rules | Allow only | Allow and deny, numbered |
| Evaluation | All rules together | Lowest number first, stop on match |

| NAT vs endpoint | NAT gateway | Gateway endpoint | Interface endpoint |
|---|---|---|---|
| Reaches | Internet and any public service | S3, DynamoDB | Many AWS services and partner/own services |
| Cost | Hourly + per GB | Free | Hourly + per GB |
| Traffic path | Via IGW | Stays on AWS network via route | Private IP ENI |

**Traps**: Lambda in public subnet != internet; NACLs need ephemeral return ports; adding a gateway endpoint requires route table association; interface endpoint private DNS requires VPC DNS hostnames and resolution enabled; Lambda function URL streaming does not work inside a VPC (see Lambda page).

## 5. Security, governance, cost, and performance
- Prefer private subnets for data stores; open only required ports from specific SGs; avoid 0.0.0.0/0 on SSH/RDP.
- Use VPC endpoint policies to constrain principals/actions; Flow Logs and CloudTrail for audit.
- Cost: NAT gateways are a common surprise; gateway endpoints for S3/DynamoDB cut NAT data charges; public IPv4 addresses are charged.
- Performance: share subnet + SG combinations across functions to reuse Hyperplane ENIs; deploy in multiple AZs.

## 6. Diagram
A VPC-attached Lambda reaching a private database via security groups, with NAT, gateway endpoint and interface endpoint egress options.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html (features, pricing)
- https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html (subnet types)
- https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html (IGW, public subnet)
- https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html (NAT)
- https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html (security groups)
- https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html (NACLs)
- https://docs.aws.amazon.com/vpc/latest/userguide/amazon-vpc-limits.html (quotas)
- https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html (gateway endpoints)
- https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html (interface endpoints)
- https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html (Lambda in VPC)
