---
id: svc-amazon-efs
kind: service
domain: services
title: "Amazon EFS for developers"
tasks: ["1.3", "1.2"]
skills: []
services: ["Amazon EFS"]
sources:
  - https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
  - https://docs.aws.amazon.com/efs/latest/ug/performance.html
  - https://docs.aws.amazon.com/efs/latest/ug/using-fs.html
  - https://docs.aws.amazon.com/efs/latest/ug/mounting-fs.html
diagram:
  nodes:
    - { id: fn, label: "Lambda / ECS / EC2", x: 0, y: 0, what: "Compute that needs shared files", why: "Common file system across many clients", tip: "Lambda mounts via access point, must be in the VPC" }
    - { id: mt, label: "Mount targets", x: 220, y: 0, what: "One NFS endpoint per AZ in your VPC", why: "Network access to the file system", tip: "Security group must allow TCP 2049" }
    - { id: efs, label: "EFS file system", x: 440, y: 0, what: "Elastic, regional NFS (v4.1/4.0) storage", why: "Grows and shrinks automatically", tip: "Linux only; POSIX permissions" }
    - { id: life, label: "Lifecycle to IA/Archive", x: 660, y: 0, what: "Moves cold files to cheaper classes", why: "Cost savings", tip: "Quick create: IA after 30 days, Archive after 90" }
  edges:
    - { from: fn, to: mt, label: "NFS 2049" }
    - { from: mt, to: efs, label: "mount" }
    - { from: efs, to: life, label: "lifecycle policy" }
quiz:
  - q: "A fleet of EC2 instances across multiple AZs must read and write the same set of files with POSIX semantics. Which storage?"
    type: single
    options:
      - { text: "Amazon EFS", correct: true, explain: "EFS is a managed NFS file system accessible from many instances across AZs." }
      - { text: "Amazon EBS", correct: false, explain: "Block volume tied to one AZ (Multi-Attach limited to same AZ)." }
      - { text: "Amazon S3 mounted as a local disk", correct: false, explain: "Object store, not POSIX." }
      - { text: "Instance store", correct: false, explain: "Ephemeral, per host." }
    source: https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
  - q: "A Lambda function needs a shared 20 GB model file and persistent scratch space across invocations. Which solution?"
    type: single
    options:
      - { text: "Mount an EFS file system through an access point (function in the VPC)", correct: true, explain: "Lambda supports mounting EFS for shared, persistent storage beyond /tmp." }
      - { text: "Increase /tmp to 20 GB only", correct: false, explain: "/tmp is per environment and not shared or persistent." }
      - { text: "Attach an EBS volume to Lambda", correct: false, explain: "Lambda cannot attach EBS." }
      - { text: "Use environment variables", correct: false, explain: "Tiny size limit." }
    source: https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
  - q: "An EFS file system holds data rarely accessed after a month. How can cost be reduced with no application change?"
    type: single
    options:
      - { text: "Configure lifecycle management to transition files to EFS Infrequent Access or Archive", correct: true, explain: "Lifecycle policies move files by last access; the quick create default uses 30 days to IA and 90 days to Archive." }
      - { text: "Move to EBS gp2", correct: false, explain: "Not shared, not cheaper." }
      - { text: "Delete files after 1 day", correct: false, explain: "Loses data." }
      - { text: "Use S3 Lifecycle on EFS", correct: false, explain: "S3 Lifecycle manages S3 objects." }
    source: https://docs.aws.amazon.com/efs/latest/ug/using-fs.html
  - q: "An EC2 Linux instance cannot mount EFS and the mount hangs. What is the most likely cause?"
    type: single
    options:
      - { text: "The mount target security group does not allow inbound NFS (TCP 2049) from the instance", correct: true, explain: "EFS is accessed over NFS through mount targets governed by security groups." }
      - { text: "EFS needs an internet gateway", correct: false, explain: "VPC-internal service." }
      - { text: "The instance needs an EBS volume", correct: false, explain: "Unrelated." }
      - { text: "Versioning is disabled", correct: false, explain: "Not an EFS feature requirement." }
    source: https://docs.aws.amazon.com/efs/latest/ug/mounting-fs.html
  - q: "Which TWO are true about Amazon EFS? Choose TWO."
    type: multi
    options:
      - { text: "It supports the NFSv4.1 and NFSv4.0 protocols", correct: true, explain: "Per the service overview." }
      - { text: "Regional file systems store data redundantly across multiple Availability Zones", correct: true, explain: "Regional (recommended) vs One Zone." }
      - { text: "It is a block device attached to a single instance", correct: false, explain: "That is EBS." }
      - { text: "It is supported on Windows with SMB", correct: false, explain: "Windows file shares use FSx for Windows `[unverified in fetched page]`." }
      - { text: "Capacity must be provisioned in advance", correct: false, explain: "Storage grows and shrinks automatically." }
    source: https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
---

## 1. What it is and when to use it
Amazon EFS is serverless, elastic, shared file storage using NFS (v4.1 and v4.0). Use it when many compute resources (EC2, ECS, EKS, Fargate, Lambda) need a common POSIX file system, for content repositories, shared ML models/libraries, home directories, and Lambda state beyond /tmp.

## 2. Key concepts, limits, quotas, pricing dimensions
- **File system types**: Regional (data across multiple AZs, recommended) vs One Zone (single AZ, cheaper).
- **Storage classes / lifecycle**: Standard, Infrequent Access, Archive; lifecycle policy moves files after a period without access; quick create default: IA after 30 days, Archive after 90 days.
- **Performance modes**: General Purpose and Max I/O; **throughput modes**: Elastic (quick-create default), Provisioned, Bursting `[unverified details of each mode]`.
- **Mount targets** (one per AZ) with security groups (NFS TCP 2049 `[unverified in fetched page]`); mount helper (`amazon-efs-utils`, `mount -t efs`) recommended.
- **Access points**: application-specific entry points enforcing a POSIX user/group and root directory; used by Lambda.
- **Encryption** at rest (KMS) and in transit (TLS via mount helper); IAM authorization for NFS clients plus file system policies.
- Pricing: GB-month per storage class, throughput (Elastic per data transferred; Provisioned per MiB/s), access charges for IA/Archive.

## 3. Architecture and integration patterns
- Lambda in VPC + EFS access point for large dependencies, shared state, model weights; connection via mount target.
- ECS/Fargate tasks with EFS volumes for shared persistent data.
- EC2 Auto Scaling group sharing configuration and uploads.
- Backups with AWS Backup; replication to another Region.

## 4. Exam focus
**Signal keywords -> answer**
- "shared file system, NFS, multiple instances/AZs" -> EFS
- "Lambda needs persistent shared storage" -> EFS (via access point)
- "infrequently accessed files, reduce cost" -> EFS lifecycle (IA/Archive)
- "Linux POSIX permissions" -> EFS access points
- "block storage / boot volume" -> EBS; "objects/static" -> S3

| X vs Y | X | Y |
|---|---|---|
| EFS vs EBS | Shared, multi-AZ, elastic | Single instance, one AZ, provisioned size |
| EFS vs S3 | Mounted file semantics | Object API, cheapest, unlimited scale |
| Regional vs One Zone | AZ failure tolerant | Cheaper, single AZ |

**Traps**: EFS is Linux/NFS (not SMB); Lambda must be in a VPC to use it; latency is higher than local EBS; S3 Lifecycle does not apply to EFS.

## 5. Security, governance, cost, and performance
- Security groups, IAM and file system policies, access points, KMS.
- Cost: lifecycle to IA/Archive, One Zone for non-critical, Elastic throughput for spiky workloads.
- Performance: parallelize across many clients and threads for throughput.

## 6. Diagram
Compute reaches EFS via mount targets over NFS; lifecycle tiers cold files.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html (overview, NFS, Regional vs One Zone)
- https://docs.aws.amazon.com/efs/latest/ug/performance.html (performance and throughput modes)
- https://docs.aws.amazon.com/efs/latest/ug/using-fs.html (lifecycle defaults, access points)
- https://docs.aws.amazon.com/efs/latest/ug/mounting-fs.html (mount helper)
