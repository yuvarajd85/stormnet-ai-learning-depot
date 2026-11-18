---
id: svc-amazon-ec2
kind: service
domain: services
title: "Amazon EC2 for developers"
tasks: ["4.3", "2.1"]
skills: []
services: ["Amazon EC2"]
sources:
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-groups.html
  - https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html
  - https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html
diagram:
  nodes:
    - { id: lt, label: "Launch template", x: 0, y: 0, what: "AMI, instance type, SG, instance profile, user data", why: "Reusable launch definition", tip: "ASG requires a launch template or config" }
    - { id: asg, label: "Auto Scaling group", x: 220, y: 0, what: "Min/desired/max across AZs", why: "Self-healing, elastic fleet", tip: "Target tracking creates its own alarms" }
    - { id: inst, label: "EC2 instance", x: 440, y: 0, what: "Runs user data at first boot", why: "Bootstraps app", tip: "User data max 16 KB before base64" }
    - { id: imds, label: "IMDSv2", x: 660, y: -100, what: "169.254.169.254 session-token metadata", why: "Instance ID, region, role credentials", tip: "PUT for token then GET with header" }
    - { id: role, label: "Instance profile (IAM role)", x: 660, y: 100, what: "Temporary credentials to the SDK", why: "No keys on disk", tip: "Required for user-data AWS API calls" }
  edges:
    - { from: lt, to: asg, label: "launches" }
    - { from: asg, to: inst, label: "creates" }
    - { from: inst, to: imds, label: "metadata" }
    - { from: inst, to: role, label: "credentials" }
quiz:
  - q: "An application on EC2 must call S3 using the AWS SDK. What is the recommended way to supply credentials?"
    type: single
    options:
      - { text: "Attach an IAM role through an instance profile; the SDK retrieves temporary credentials from the instance metadata service", correct: true, explain: "Instance profiles supply role credentials via IMDS; user data scripts calling AWS APIs also require an instance profile." }
      - { text: "Store an IAM user access key in the AMI", correct: false, explain: "Long-lived keys on disk are a risk and not rotated." }
      - { text: "Pass access keys in user data", correct: false, explain: "User data is readable on the instance and via the API." }
      - { text: "Put keys in environment variables in the launch template", correct: false, explain: "Static keys again." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html
  - q: "A security review requires that the metadata service reject simple GET requests (mitigating SSRF). What must be configured, and how does the client call it?"
    type: single
    options:
      - { text: "Require IMDSv2; clients first PUT to /latest/api/token with a TTL header, then send the token in X-aws-ec2-metadata-token on GET requests", correct: true, explain: "IMDSv2 is session-oriented with tokens (1 second to 6 hours) and can be enforced so IMDSv1 calls fail." }
      - { text: "Disable the instance profile", correct: false, explain: "Does not control IMDS versions." }
      - { text: "Block port 169.254.169.254 in the security group", correct: false, explain: "Link-local metadata traffic is not controlled by security groups; applications would lose metadata." }
      - { text: "Enable detailed monitoring", correct: false, explain: "Unrelated to IMDS." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  - q: "A user data script installs packages at launch. After a reboot, the script does not run again and a developer asks why. What is the default behavior?"
    type: single
    options:
      - { text: "User data scripts and cloud-init directives run only during the first boot cycle unless configured otherwise", correct: true, explain: "By default they run only when you first launch; extra configuration is required to run on every restart." }
      - { text: "They run on every reboot", correct: false, explain: "Not by default on Linux." }
      - { text: "They run only if the instance is in a placement group", correct: false, explain: "Unrelated." }
      - { text: "They run only when an AMI is created", correct: false, explain: "User data is an instance attribute, not included in an AMI." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html
  - q: "A tightly coupled HPC workload needs the lowest node-to-node latency. A separate Kafka cluster needs fault isolation between groups of nodes. Which placement groups? Choose TWO."
    type: multi
    options:
      - { text: "Cluster placement group for the HPC nodes", correct: true, explain: "Cluster packs instances close together in an AZ for low-latency networking." }
      - { text: "Partition placement group for Kafka", correct: true, explain: "Partition spreads instances across logical partitions that do not share hardware; typical for Hadoop, Cassandra, Kafka." }
      - { text: "Spread placement group for the HPC nodes", correct: false, explain: "Spread separates a small group across hardware, opposite of packing." }
      - { text: "Cluster placement group for Kafka", correct: false, explain: "Increases correlated failure risk." }
      - { text: "Dedicated Hosts in a placement group", correct: false, explain: "Dedicated Hosts cannot be launched in placement groups." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-groups.html
  - q: "An Auto Scaling group should keep average CPU near 50 percent with the least maintenance. Which is correct?"
    type: single
    options:
      - { text: "Target tracking on ASGAverageCPUUtilization with an instance warmup", correct: true, explain: "Target tracking maintains the metric near the target and manages its own alarms; warmup keeps new instances out of aggregates." }
      - { text: "Manually create CloudWatch alarms and edit them over time", correct: false, explain: "Do not create, edit, or delete the alarms of a target tracking policy." }
      - { text: "Scheduled scaling only", correct: false, explain: "Not load-driven." }
      - { text: "Target tracking on ELB Latency", correct: false, explain: "Not a proportional utilization metric." }
    source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html
  - q: "A developer wants guidance on whether EC2 instances are over-provisioned based on utilization. Which service?"
    type: single
    options:
      - { text: "AWS Compute Optimizer", correct: true, explain: "Analyzes CloudWatch utilization (14-day default lookback) and gives rightsizing recommendations for EC2, ASGs, Lambda and more." }
      - { text: "AWS CloudTrail", correct: false, explain: "API auditing." }
      - { text: "AWS Config", correct: false, explain: "Configuration compliance." }
      - { text: "Amazon Inspector", correct: false, explain: "Vulnerability scanning." }
    source: https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html
---

## 1. What it is and when to use it
EC2 provides resizable virtual servers. The developer-associate scope is not VPC architecture or capacity planning; it is how code on EC2 gets credentials and configuration (instance profile, IMDS, user data), how fleets scale (Auto Scaling), and how placement affects performance and resilience.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Instance profile**: container that passes one IAM role to an instance; the SDK/CLI fetch rotating temporary credentials via IMDS automatically. Required if user data calls AWS APIs.
- **IMDS** at `169.254.169.254` (IPv6 `fd00:ec2::254` on Nitro). **IMDSv2** = session tokens (PUT with `X-aws-ec2-metadata-token-ttl-seconds`, 1 s to 6 h, then GET with `X-aws-ec2-metadata-token`); default PUT response hop limit 1 (raise for containers); `PUT` with `X-Forwarded-For` rejected; when required, missing/expired token gives 401. Default allows both v1 and v2. Metadata categories include ami-id, instance-id, instance-type, local-ipv4, iam, tags (if enabled).
- **User data**: up to 16 KB raw, base64-encoded; shell script (`#!`) or cloud-init (`#cloud-config`); runs as root (no sudo); runs only at first boot by default; editable only on stopped instance; not saved into AMIs; log at `/var/log/cloud-init-output.log`.
- **Auto Scaling**: group (min/desired/max, multi-AZ), launch template, health checks (EC2 or ELB), policies: target tracking (`ASGAverageCPUUtilization`, `ASGAverageNetworkIn/Out`, `ALBRequestCountPerTarget`), step, simple, scheduled, predictive [policy list beyond target tracking not in fetched page]. Default metrics are 5-minute unless detailed monitoring (1-minute). Instance warmup excludes new instances from aggregates; scale-in blocked during warmup.
- **Placement groups**: cluster (low latency, HPC), partition (large distributed stores: Hadoop, Cassandra, Kafka), spread (small critical group on distinct hardware). No charge; an instance in one group at a time; cannot merge; no Dedicated Hosts.
- Purchase options (On-Demand, Savings Plans, Reserved, Spot) affect cost, not code.
- Storage: EBS (persistent) vs instance store (lost on stop).

## 3. Architecture and integration patterns
- Launch template (AMI + instance profile + user data) -> ASG across AZs -> ALB target group.
- SQS worker fleet scaled on backlog-per-instance custom metric.
- CloudWatch agent for memory/disk metrics; Systems Manager for patching and Session Manager instead of SSH.
- Bake golden AMIs to shorten user data boot time.

## 4. Exam focus
| Signal | Answer |
|---|---|
| "app on EC2 needs AWS access without keys" | Instance profile / IAM role |
| "get instance ID or region from inside instance" | IMDS (v2 with token) |
| "mitigate SSRF stealing role credentials" | Require IMDSv2 |
| "bootstrap/install at launch" | User data (first boot only) |
| "run a script on every boot" | Configure persistence (cloud-init per-boot, Windows `<persist>true</persist>`) |
| "low-latency HPC" | Cluster placement group |
| "isolate failures for Kafka/Cassandra" | Partition placement group |
| "a few critical instances on separate hardware" | Spread |
| "keep CPU at 50%" | Target tracking |

Traps: user data is not encrypted or secret-safe; editing user data on a running instance is not allowed; user data does not rerun by default; long-lived access keys on instances; scaling on SQS `ApproximateNumberOfMessagesVisible` directly does not work with target tracking (use backlog per instance); metadata hop limit 1 breaks containers using IMDSv2.

## 5. Security, governance, cost, and performance
- Least-privilege instance role; require IMDSv2; never put secrets in user data (use Secrets Manager/Parameter Store).
- Rightsize with Compute Optimizer; combine Spot with On-Demand in ASG mixed instances for cost.
- Enable detailed monitoring for faster scaling response.

## 6. Diagram
Launch template feeds an Auto Scaling group; each instance reads IMDSv2 and receives role credentials from its instance profile.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html (IMDSv2)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html (user data, instance profile requirement)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-groups.html (placement groups)
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html (target tracking)
- https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html (rightsizing)
