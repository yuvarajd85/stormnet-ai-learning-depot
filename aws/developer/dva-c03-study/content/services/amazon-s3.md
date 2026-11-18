---
id: svc-amazon-s3
kind: service
domain: services
title: "Amazon S3 and S3 Glacier for developers"
tasks: ["1.3", "2.1"]
skills: []
services: ["Amazon S3", "Amazon S3 Glacier"]
sources:
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html
  - https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
  - https://docs.aws.amazon.com/amazonglacier/latest/dev/introduction.html
diagram:
  nodes:
    - { id: client, label: "Client / app", x: 0, y: 0, what: "Uploads and downloads objects", why: "Source of data", tip: "Use multipart upload for large objects" }
    - { id: bucket, label: "S3 bucket", x: 220, y: 0, what: "Objects addressed by bucket + key", why: "Durable, strongly consistent object store", tip: "Prefix scales 3,500 writes / 5,500 reads per second" }
    - { id: life, label: "Lifecycle rules", x: 440, y: -100, what: "Transition and expire objects by age, prefix, tag", why: "Cost control and retention", tip: "Min 30/90/180 day durations apply" }
    - { id: glacier, label: "Glacier classes", x: 660, y: -100, what: "Instant, Flexible Retrieval, Deep Archive", why: "Cheapest long-term archive", tip: "Flexible and Deep need a restore first" }
    - { id: events, label: "Event notifications", x: 440, y: 100, what: "Send events to SNS, SQS, Lambda or EventBridge", why: "React to uploads", tip: "At-least-once; make handlers idempotent" }
    - { id: fn, label: "Lambda", x: 660, y: 100, what: "Processes new objects", why: "Serverless pipeline", tip: "Avoid writing to the same bucket/prefix (loop)" }
  edges:
    - { from: client, to: bucket, label: "PutObject / presigned URL" }
    - { from: bucket, to: life, label: "evaluate daily" }
    - { from: life, to: glacier, label: "transition" }
    - { from: bucket, to: events, label: "s3:ObjectCreated" }
    - { from: events, to: fn, label: "invoke" }
quiz:
  - q: "A mobile app must let users upload a 3 GB video directly to S3 without routing through servers and with resumable parts. What is the best approach?"
    type: single
    options:
      - { text: "Multipart upload using presigned URLs for each part", correct: true, explain: "Multipart upload is recommended for large objects (best practice from 100 MB) and allows parallel, retryable parts; a single PUT supports up to 5 GB but is not resumable." }
      - { text: "A single presigned PUT URL with a 7-day expiry", correct: false, explain: "Not resumable, and presigned URL expiry limits differ by credential type." }
      - { text: "Upload to Lambda and then to S3", correct: false, explain: "Exceeds Lambda payload limits and adds cost." }
      - { text: "Store the video in DynamoDB", correct: false, explain: "DynamoDB item size limit is far smaller." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html
  - q: "Users in Asia upload large files to a bucket in us-east-1 and see slow, variable transfers. Which feature improves this with the least change?"
    type: single
    options:
      - { text: "S3 Transfer Acceleration", correct: true, explain: "Routes uploads to the nearest CloudFront edge location and then over an optimized AWS network path." }
      - { text: "S3 Lifecycle", correct: false, explain: "Cost management, not transfer speed." }
      - { text: "S3 Object Lock", correct: false, explain: "Protects data from deletion." }
      - { text: "Versioning", correct: false, explain: "Keeps object versions." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html
  - q: "Data in a bucket must be undeletable and unchangeable by anyone, including the root user, for 5 years. Which setting?"
    type: single
    options:
      - { text: "S3 Object Lock in compliance mode with a 5-year retention period", correct: true, explain: "In compliance mode no user, including root, can overwrite or delete a protected version, and retention cannot be shortened." }
      - { text: "S3 Object Lock in governance mode", correct: false, explain: "Users with s3:BypassGovernanceRetention can override governance mode." }
      - { text: "A bucket policy denying DeleteObject", correct: false, explain: "Policies can be changed by an admin." }
      - { text: "Enable MFA only", correct: false, explain: "Does not enforce a retention period." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
  - q: "An application overwrites an object and immediately reads it back. What does it receive?"
    type: single
    options:
      - { text: "The new object, because S3 provides strong read-after-write consistency", correct: true, explain: "S3 gives strong read-after-write consistency for PUT and DELETE of objects in all Regions." }
      - { text: "Possibly the old object until replication finishes", correct: false, explain: "That was the pre-2020 eventual model for overwrites." }
      - { text: "An error until a HEAD request is made", correct: false, explain: "No such requirement." }
      - { text: "The old object for up to 15 minutes", correct: false, explain: "No such delay." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html
  - q: "A versioned bucket receives a DELETE for an object key without a version ID. What happens?"
    type: single
    options:
      - { text: "S3 inserts a delete marker that becomes the current version; older versions remain", correct: true, explain: "Deleting in a versioned bucket adds a delete marker; previous versions can be restored." }
      - { text: "All versions are permanently removed", correct: false, explain: "Only a request with a version ID permanently deletes that version." }
      - { text: "The request fails", correct: false, explain: "It succeeds." }
      - { text: "The object moves to Glacier", correct: false, explain: "No storage class change." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
  - q: "Which TWO are true about S3 Glacier Flexible Retrieval and S3 Glacier Deep Archive? Choose TWO."
    type: multi
    options:
      - { text: "Objects must be restored before they can be read", correct: true, explain: "Archived objects are not available for real-time access until restored." }
      - { text: "Deep Archive has a 180-day minimum storage duration", correct: true, explain: "Flexible Retrieval is 90 days; Deep Archive 180 days." }
      - { text: "Both provide millisecond access", correct: false, explain: "Only Glacier Instant Retrieval does." }
      - { text: "Deep Archive has no minimum duration", correct: false, explain: "It has 180 days." }
      - { text: "They cannot be targets of Lifecycle transitions", correct: false, explain: "Lifecycle rules can transition to them." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html
  - q: "A bucket stores objects with unpredictable access patterns and the team wants automatic cost optimization without retrieval-fee surprises or code. Which class?"
    type: single
    options:
      - { text: "S3 Intelligent-Tiering", correct: true, explain: "Automatically moves objects between access tiers based on access, for a small monitoring and automation fee." }
      - { text: "S3 One Zone-IA", correct: false, explain: "Single AZ, retrieval fee, for re-creatable infrequent data." }
      - { text: "S3 Glacier Deep Archive", correct: false, explain: "Hours to retrieve." }
      - { text: "S3 Standard with a Lifecycle rule at 1 day", correct: false, explain: "Fixed schedule not matched to unpredictable access." }
    source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html
---

## 1. What it is and when to use it
S3 is regional object storage (bucket + key + metadata) with 99.999999999% designed durability and strong read-after-write consistency. Use it for blobs, static assets, backups, logs, data lakes (Athena queries it), and as the large-payload side of other designs. "Amazon S3 Glacier" covers the archival storage classes (Glacier Instant Retrieval, Flexible Retrieval, Deep Archive); the original standalone vault-based Amazon Glacier service no longer accepts new customers.

## 2. Key concepts, limits, quotas, pricing dimensions
| Storage class | Use | Min duration |
|---|---|---|
| Standard | Frequent access | none |
| Intelligent-Tiering | Unknown/changing access; auto tiers (Frequent, Infrequent after 30 days, Archive Instant after 90 days, optional Archive/Deep Archive) | none |
| Standard-IA / One Zone-IA | Infrequent, millisecond access; One Zone = 1 AZ | 30 days; 128 KB min billable size |
| Glacier Instant Retrieval | Quarterly access, millisecond | 90 days |
| Glacier Flexible Retrieval | Yearly access, minutes to hours (restore needed) | 90 days |
| Glacier Deep Archive | Rare access, hours (restore needed) | 180 days |

- **Lifecycle**: Transition and Expiration actions, also `NoncurrentVersionTransition/Expiration`, `AbortIncompleteMultipartUpload`, expired delete-marker cleanup. Filters: prefix, tags, object size. Objects under 128 KB are not transitioned by default (since September 2024). Transition requests are billed; moving out of a class before its minimum duration still charges the remainder. Rules apply to existing and future objects. Transitions go "down" the waterfall (Standard -> IA -> Glacier ...).
- **Consistency**: strong read-after-write for PUT/DELETE and list operations.
- **Performance**: at least 3,500 PUT/COPY/POST/DELETE and 5,500 GET/HEAD requests per second per prefix; no limit on prefixes; parallelize. Multipart upload recommended for objects of 100 MB and larger, up to 10,000 parts; single PUT up to 5 GB, object up to 5 TB.
- **Versioning**: keep multiple versions; delete adds a delete marker; once enabled it can only be suspended. Required by replication and Object Lock.
- **Object Lock**: WORM; Governance (bypassable with permission) vs Compliance (nobody, even root); legal hold; needs versioning.
- **Presigned URLs**: time-limited GET/PUT using the signer's credentials; console max 12 hours, CLI max 7 days (604800 s); effective lifetime also bounded by the credential (IAM role/STS session) that signed it. Cross-Region/same-Region **replication** (CRR/SRR) asynchronous, needs versioning on both buckets.
- **Event notifications**: to SNS, SQS, Lambda, or Amazon EventBridge.
- **Transfer Acceleration**: edge-routed uploads over long distances.
- Pricing dimensions: storage per GB by class, requests, retrievals, data transfer out, lifecycle transition requests, monitoring fee (Intelligent-Tiering).

## 3. Architecture and integration patterns
- Upload: client gets a presigned URL (or Cognito/STS credentials) from a Lambda and uploads directly to S3; S3 event -> Lambda/SQS processes the file.
- Static site: S3 + CloudFront with Origin Access Control.
- Data lake: S3 + Glue catalog + Athena.
- Archive: DynamoDB TTL/Streams -> S3 -> Lifecycle -> Glacier.
- Large payloads: S3 object, pointer in SQS/DynamoDB (SQS Extended Client pattern).
- Lambda trigger must not write back to the same bucket/prefix that triggers it (recursive loop).

## 4. Exam focus
**Signal keywords -> answer**
- "after 30 days move, after a year delete" -> Lifecycle
- "cannot be deleted by anyone, regulation" -> Object Lock compliance mode
- "recover accidentally deleted" -> Versioning
- "large file, parallel, resume" -> multipart upload
- "long distance uploads" -> Transfer Acceleration
- "temporary access without AWS credentials" -> presigned URL
- "react to upload" -> event notification (Lambda, SQS, SNS, EventBridge)
- "unknown access pattern" -> Intelligent-Tiering
- "archive, retrieve in hours" -> Glacier Flexible Retrieval/Deep Archive; "milliseconds archive" -> Glacier Instant Retrieval
- "copy across Regions" -> CRR (needs versioning)

| X vs Y | X | Y |
|---|---|---|
| S3 vs EBS vs EFS | Objects over HTTP | Block per instance / shared NFS |
| Governance vs Compliance | Privileged bypass | No override |
| Standard-IA vs One Zone-IA | Multi-AZ | One AZ, cheaper, re-creatable data |
| Lifecycle vs Intelligent-Tiering | Fixed schedule | Access-based automatic |

**Traps**: Glacier objects are not directly readable; a presigned URL stops working when the signing role session expires; Lifecycle will not move tiny objects by default; delete in a versioned bucket does not free storage; replication does not copy existing objects by default `[unverified]`; S3 listing is not a query engine, use Athena.

## 5. Security, governance, cost, and performance
- Block Public Access, bucket policies, IAM; SSE-S3 (default), SSE-KMS, SSE-C; TLS enforced with `aws:SecureTransport`.
- Access Points, VPC gateway endpoint, CloudTrail data events.
- Cost: right class, lifecycle, abort incomplete multipart uploads, avoid many small objects in IA classes.
- Performance: spread keys across prefixes, byte-range GETs, CloudFront for read-heavy.

## 6. Diagram
Client writes to a bucket; lifecycle rules tier data to Glacier while event notifications drive Lambda.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html (overview, consistency)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html (lifecycle)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html (128 KB, durations)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html (classes)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html (versioning)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html (multipart)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html (acceleration)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html (request rates)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html (replication)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html (events)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html (presigned URLs)
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html (Object Lock)
- https://docs.aws.amazon.com/amazonglacier/latest/dev/introduction.html (standalone Glacier status)
