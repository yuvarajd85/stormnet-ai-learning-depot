---
id: svc-amazon-ebs
kind: service
domain: services
title: "Amazon EBS for developers"
tasks: ["1.3"]
skills: []
services: ["Amazon EBS"]
sources:
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AmazonEBS.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volume-types.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-creating-snapshot.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/EBSEncryption.html
  - https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volumes-multi.html
diagram:
  nodes:
    - { id: ec2, label: "EC2 instance", x: 0, y: 0, what: "Attaches a volume as a block device", why: "Boot and data disks", tip: "Volume and instance must be in the same AZ" }
    - { id: vol, label: "EBS volume", x: 220, y: 0, what: "gp3, io2, st1, sc1 and others", why: "Persistent block storage independent of the instance", tip: "gp3 default for general use" }
    - { id: snap, label: "Snapshot", x: 440, y: 0, what: "Incremental point-in-time backup stored in S3", why: "Backup, copy across AZ/Region, restore", tip: "Snapshots restore to any AZ in the Region" }
    - { id: kms, label: "KMS key", x: 220, y: 120, what: "Encrypts volumes and snapshots", why: "Data at rest and in transit to instance", tip: "Snapshots of encrypted volumes are encrypted" }
  edges:
    - { from: ec2, to: vol, label: "attach" }
    - { from: vol, to: snap, label: "snapshot" }
    - { from: kms, to: vol, label: "encrypt" }
quiz:
  - q: "A self-managed database on EC2 needs sustained 50,000 IOPS with consistent low latency. Which volume type?"
    type: single
    options:
      - { text: "Provisioned IOPS SSD (io2 / io2 Block Express)", correct: true, explain: "io2 supports far above gp3's 16,000 IOPS; io1 maxes at 64,000, io2 Block Express up to 256,000." }
      - { text: "gp3 with default settings", correct: false, explain: "gp3 maxes at 16,000 IOPS." }
      - { text: "st1 throughput-optimized HDD", correct: false, explain: "HDD for sequential throughput, not IOPS." }
      - { text: "sc1 cold HDD", correct: false, explain: "Lowest cost, low performance." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volume-types.html
  - q: "An application running in us-east-1a needs data that is on an EBS volume in us-east-1b. What is the correct way to move it?"
    type: single
    options:
      - { text: "Snapshot the volume and create a new volume from the snapshot in us-east-1a", correct: true, explain: "EBS volumes are AZ-scoped; snapshots can restore into any AZ in the Region." }
      - { text: "Attach the volume directly across AZs", correct: false, explain: "Not possible." }
      - { text: "Enable Multi-Attach", correct: false, explain: "Multi-Attach works only within the same AZ." }
      - { text: "Use S3 Lifecycle", correct: false, explain: "Not relevant." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volumes-multi.html
  - q: "Two EC2 instances in the same AZ need concurrent read/write access to the same block volume for a clustered application. Which feature?"
    type: single
    options:
      - { text: "EBS Multi-Attach on an io1 or io2 volume", correct: true, explain: "Multi-Attach attaches a Provisioned IOPS SSD volume to multiple instances in the same AZ." }
      - { text: "gp3 attached twice", correct: false, explain: "gp3 does not support Multi-Attach." }
      - { text: "Cross-AZ attach", correct: false, explain: "Not supported." }
      - { text: "EBS snapshots", correct: false, explain: "Backups only." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volumes-multi.html
  - q: "Compliance requires all EBS data at rest to be encrypted with a customer-managed key. What is true?"
    type: single
    options:
      - { text: "EBS encryption uses KMS keys for volumes and snapshots, and data is encrypted on the host between instance and volume", correct: true, explain: "Both data at rest and data in transit between instance and EBS are covered." }
      - { text: "EBS cannot be encrypted", correct: false, explain: "It can." }
      - { text: "Only snapshots can be encrypted", correct: false, explain: "Volumes too." }
      - { text: "Encryption requires application code changes", correct: false, explain: "Transparent to the application." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/EBSEncryption.html
  - q: "Which TWO statements about EBS snapshots are correct? Choose TWO."
    type: multi
    options:
      - { text: "Snapshots are incremental after the first", correct: true, explain: "Only changed blocks are saved." }
      - { text: "A snapshot can be used to create a volume in a different AZ of the Region", correct: true, explain: "Restores are not tied to the source AZ." }
      - { text: "Snapshots must be deleted before the volume", correct: false, explain: "Independent lifecycle." }
      - { text: "Snapshots can be mounted directly by two instances", correct: false, explain: "You create a volume from a snapshot first." }
      - { text: "Snapshots are stored on the instance store", correct: false, explain: "Stored durably in S3-backed storage." }
    source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-creating-snapshot.html
---

## 1. What it is and when to use it
Amazon EBS provides persistent block storage volumes for EC2, in one Availability Zone each. Use it for boot disks, databases you run yourself, and workloads needing a low-latency disk. For shared file access use EFS; for objects use S3; for managed databases prefer RDS/Aurora/DynamoDB.

## 2. Key concepts, limits, quotas, pricing dimensions
| Type | Class | Max IOPS | Max throughput | Size | Use |
|---|---|---|---|---|---|
| gp3 | General Purpose SSD | 16,000 | 1,000 MiB/s | 1 GiB - 16 TiB | Default; IOPS and throughput independent of size |
| gp2 | General Purpose SSD | 16,000 | 250 MiB/s | 1 GiB - 16 TiB | Legacy; baseline tied to size |
| io1 | Provisioned IOPS SSD | 64,000 | 1,000 MiB/s | 4 GiB - 16 TiB | I/O-intensive DBs; Multi-Attach |
| io2 Block Express | Provisioned IOPS SSD | 256,000 | 4,000 MiB/s | 4 GiB - 64 TiB | Highest performance, 99.999% durability |
| st1 / sc1 | HDD | n/a | `[unverified]` | n/a | Throughput-optimized / cold, big sequential |

- **AZ-bound**; attach to instance in same AZ; persists independent of instance (set `DeleteOnTermination` appropriately). Instance store, by contrast, is ephemeral.
- **Snapshots**: incremental, stored durably (S3-backed), can create volumes in any AZ, copy cross-Region, share, automate with Data Lifecycle Manager.
- **Encryption**: KMS keys, covers data at rest, snapshots, and data in transit between instance and volume; can enforce by default per Region.
- **Multi-Attach**: io1/io2 only, same AZ, requires cluster-aware file system.
- Pricing: GB-month provisioned, provisioned IOPS/throughput above baseline, snapshot storage.

## 3. Architecture and integration patterns
- EC2 + EBS for self-managed databases and boot volumes; snapshots to back up and clone environments.
- AMIs are backed by snapshots.
- Not usable by Lambda (use /tmp, EFS or S3); containers on EC2/EKS can use EBS volumes `[unverified]`.

## 4. Exam focus
**Signal keywords -> answer**
- "block storage for EC2", "boot volume" -> EBS
- "sustained high IOPS database" -> io2/io1
- "cost-effective general purpose" -> gp3
- "big sequential throughput, log processing" -> st1; "cold archive disk" -> sc1
- "backup, copy to another Region/AZ" -> snapshot
- "shared by many instances, multi-AZ" -> EFS, not EBS

| X vs Y | X | Y |
|---|---|---|
| EBS vs instance store | Persistent | Ephemeral, tied to host |
| EBS vs EFS | One AZ, one instance (Multi-Attach limited) | NFS, multi-AZ, many clients |
| gp3 vs io2 | Up to 16,000 IOPS | Beyond 16,000, consistent latency |

**Traps**: EBS cannot be attached across AZs; Multi-Attach is not on gp3; stopping the instance keeps the volume, terminating may delete it; snapshots are regional.

## 5. Security, governance, cost, and performance
- Encrypt by default, restrict snapshot sharing, IAM for volume operations.
- Cost: gp3 over gp2, delete unattached volumes, snapshot lifecycle.
- Performance: EBS-optimized instances to fully use provisioned IOPS.

## 6. Diagram
EC2 attaches an EBS volume encrypted by KMS; snapshots back it up.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AmazonEBS.html (overview)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volume-types.html (types and limits)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-creating-snapshot.html (snapshots)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/EBSEncryption.html (encryption)
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volumes-multi.html (Multi-Attach)
