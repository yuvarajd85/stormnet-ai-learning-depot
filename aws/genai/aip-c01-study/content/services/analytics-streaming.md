---
id: svc-analytics-streaming
kind: service
domain: services
title: "Athena, EMR, Kinesis, MSK and Quick Sight"
tasks: ["1.3.2", "1.4.5", "4.3.3"]
skills: []
services: ["Amazon Athena", "Amazon EMR", "Amazon Kinesis", "Amazon Managed Streaming for Apache Kafka (Amazon MSK)", "Amazon Quick Sight"]
sources:
  - https://docs.aws.amazon.com/athena/latest/ug/when-should-i-use-ate.html
  - https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-overview-benefits.html
  - https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html
  - https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html
  - https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html
  - https://docs.aws.amazon.com/quicksight/latest/user/welcome.html
quiz:
  - q: "A team wants ad hoc SQL over GenAI invocation logs stored as JSON/Parquet in S3 with no clusters to manage and pay-per-query. Which service?"
    type: single
    options:
      - { text: "Amazon Athena", correct: true, explain: "Athena runs interactive ANSI SQL directly on S3 data, serverless, and uses the Glue Data Catalog." }
      - { text: "Amazon EMR cluster with Hive", correct: false, explain: "Needs cluster configuration; for custom large-scale frameworks, not simplest ad hoc SQL." }
      - { text: "Amazon MSK", correct: false, explain: "Streaming platform, not a query engine." }
      - { text: "DynamoDB Streams", correct: false, explain: "Change log, not SQL analytics." }
    source: https://docs.aws.amazon.com/athena/latest/ug/when-should-i-use-ate.html
  - q: "A company must process extremely large datasets with custom Spark code and full control over cluster software and instance mix (including Spot) to produce training and RAG corpora. Which service?"
    type: single
    options:
      - { text: "Amazon EMR", correct: true, explain: "EMR gives control over cluster configuration and installed software, with On-Demand plus Spot instance groups." }
      - { text: "Amazon Athena", correct: false, explain: "Serverless SQL; you do not control cluster software." }
      - { text: "Amazon Quick Sight", correct: false, explain: "Visualization service." }
      - { text: "Amazon Kinesis Data Streams", correct: false, explain: "Ingestion, not batch compute." }
    source: https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-overview-benefits.html
  - q: "Which statements about Kinesis Data Streams are correct? Choose TWO."
    type: multi
    options:
      - { text: "Default retention is 24 hours and can be increased to 365 days", correct: true, explain: "IncreaseStreamRetentionPeriod goes up to 8760 hours; extended retention costs extra." }
      - { text: "On-demand mode needs no shard planning and scales automatically; provisioned mode requires you to set the shard count", correct: true, explain: "Documented capacity modes." }
      - { text: "Each shard accepts up to 5 MB/s of writes", correct: false, explain: "A shard supports up to 1 MB/s and 1,000 records/s for writes." }
      - { text: "A data record can be up to 10 MB", correct: false, explain: "The documented blob limit in the concepts page is 1 MB." }
      - { text: "Retention can be reduced below 24 hours", correct: false, explain: "Minimum is 24 hours." }
    source: https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html
  - q: "An existing application uses the Apache Kafka producer/consumer APIs and Kafka Connect plugins. The team wants a managed streaming backbone for change events that feed a vector store refresh, with no code changes. Which service?"
    type: single
    options:
      - { text: "Amazon MSK", correct: true, explain: "MSK runs open-source Apache Kafka, so existing applications, tooling and plugins work unchanged; MSK Connect streams data to and from clusters." }
      - { text: "Amazon Kinesis Data Streams", correct: false, explain: "Different API; would require code changes." }
      - { text: "Amazon SQS", correct: false, explain: "Queue, not Kafka-compatible log." }
      - { text: "Amazon Athena", correct: false, explain: "Query engine." }
    source: https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html
  - q: "Multiple independent consumer applications must each read a Kinesis stream with dedicated throughput. What should be used, and what is the documented consumer count for on-demand Standard mode?"
    type: single
    options:
      - { text: "Enhanced fan-out (SubscribeToShard), up to 20 consumer applications", correct: true, explain: "Docs: EFO supports up to 20 consumers with dedicated throughput; On-demand Advantage allows up to 50." }
      - { text: "Shared GetRecords consumers, up to 100", correct: false, explain: "Shared throughput; and the 100 figure is not documented here." }
      - { text: "Resharding to one shard per consumer", correct: false, explain: "Does not create dedicated per-consumer throughput." }
      - { text: "DynamoDB Streams", correct: false, explain: "Different service." }
    source: https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html
  - q: "A product owner asks for dashboards over Athena query results on Bedrock usage and cost, shared with business users and embeddable in an app. Which service, and how is it currently named?"
    type: single
    options:
      - { text: "Amazon Quick Sight, now a feature within Amazon Quick; existing QuickSight APIs continue to work", correct: true, explain: "Docs: Amazon Quick evolved from QuickSight; Quick Sight provides dashboards and embedded analytics." }
      - { text: "Amazon CloudWatch Logs Insights only", correct: false, explain: "Operational log queries, not shared BI with embedding." }
      - { text: "Amazon EMR Studio", correct: false, explain: "Notebook environment for EMR." }
      - { text: "AWS Glue DataBrew", correct: false, explain: "Visual data preparation." }
    source: https://docs.aws.amazon.com/quicksight/latest/user/welcome.html
---

## 1. What it is and when to use it
Supporting analytics and streaming services around GenAI apps, not core exam subjects: **Athena** (serverless SQL on S3), **EMR** (managed Hadoop/Spark clusters), **Kinesis** (managed streams) and **MSK** (managed Apache Kafka) move and process data for ingestion and sync pipelines; **Quick Sight** visualizes results (usage, cost, quality). Expect them as distractors or as one component in a pipeline. [Exam guide lists them as in-scope services; depth is shallow.]

## 2. Key concepts, limits, quotas, pricing dimensions
- **Athena**: ANSI SQL directly on S3 (CSV, JSON, Parquet, ORC); serverless; pay for queries run; Glue Data Catalog as metastore; Apache Spark option; JDBC/ODBC; Hive-metastore compatible. Integrates with Quick for visualization.
- **EMR**: managed cluster platform for Hadoop, Spark, Hive, Presto, HBase. Pricing by EC2 instance type/count and Region; Reserved and Spot options; transient vs long-running clusters; EMRFS separates compute from S3 storage; integrates with Lake Formation, CloudWatch, CloudTrail. Use VPC endpoints for S3 in private subnets to avoid NAT charges.
- **Kinesis Data Streams**:
  - Shard: up to 1 MB/s and 1,000 records/s write; 2 MB/s read, 5 read transactions/s. Record blob up to 1 MB.
  - Retention: default 24 h, up to 365 days (extra charge beyond 24 h).
  - Modes: on-demand Standard (auto-scale, pay per GB, accommodates up to double the prior 30-day peak), On-demand Advantage (account-level, warm throughput, 25 MiB/s minimum commit, up to 50 EFO consumers), provisioned (you set shards).
  - Consumers: shared (`GetRecords`) or enhanced fan-out (`SubscribeToShard`, up to 20 in on-demand Standard).
  - KMS server-side encryption; data delivery to Iceberg streaming tables or S3.
- **MSK**: open-source Apache Kafka; MSK Provisioned (Standard or Express brokers), MSK Serverless, MSK Connect, MSK Replicator; KRaft controllers at no extra cost; auto recovery from broker failure.
- **Quick Sight**: Amazon Quick evolved from QuickSight; Quick Sight is the BI/dashboard/embedding feature within Quick. Quick also includes Flows, Automate, Index, Research, and Apps.

## 3. Architecture and integration patterns
- **Change-driven vector refresh** (1.4.5): source events -> Kinesis or MSK -> Lambda/consumer -> embed -> vector store; or DynamoDB Streams/OpenSearch Ingestion for DynamoDB sources.
- **Invocation log analytics** (4.3.3): Bedrock logs to S3 -> Glue Catalog -> Athena -> Quick Sight dashboard. CloudWatch remains the operational monitoring tool.
- **Large-scale corpus processing** (1.3.2): EMR Spark for heavy custom transforms; Athena for ad hoc validation queries.
- Lake Formation can govern Athena/EMR/Quick access to the same catalog.

## 4. Exam focus
**Signal keywords**: "ad hoc SQL on S3", "no infrastructure" -> Athena; "custom Spark/Hadoop, full control, Spot" -> EMR; "real-time ingestion, AWS-native" -> Kinesis; "existing Kafka apps, no code change" -> MSK; "BI dashboards, embedded analytics" -> Quick Sight.

| Need | Pick | Why |
|---|---|---|
| Quick SQL on S3 | Athena | Serverless, per query |
| Custom big-data code | EMR | Cluster control |
| AWS-native stream ingest | Kinesis Data Streams | Shards or on-demand |
| Kafka compatibility | MSK | Open-source Kafka |
| Many joins across huge warehouse tables | Redshift | Per Athena docs, warehouse fits |
| Dashboards for business users | Quick Sight | BI and embedding |

**Traps**
- Kinesis retention default is 24 h, max 365 days (DynamoDB Streams stays at 24 h).
- Quick Sight is not a separate legacy product anymore; the name is Amazon Quick Sight within Amazon Quick.
- Streaming APIs of Bedrock (response streaming) are unrelated to Kinesis.
- Athena is not a managed-cluster service; EMR is.
- MSK needs Kafka clients; Kinesis needs the Kinesis API.

## 5. Security, governance, cost, and performance
- Kinesis SSE with KMS requires key permissions for producers and consumers (and adds KMS cost).
- EMR: IAM roles, security groups, EMRFS encryption (SSE/CSE), VPC, CloudTrail.
- Athena/EMR/Quick can enforce Lake Formation column/row/cell permissions.
- Cost: Athena per query (partition and columnar formats reduce scan) [general practice, unverified in fetched page]; EMR Spot for tolerant jobs; Kinesis on-demand for unpredictable traffic, provisioned for steady predictable load.
- Hot partition keys: on-demand does not isolate heavy hash keys; use provisioned for granular shard splits.

## 6. Diagram
No diagram: broad supporting-service comparison rather than one flow.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/athena/latest/ug/when-should-i-use-ate.html (Athena vs EMR vs Redshift)
- https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-overview-benefits.html (EMR benefits, pricing, security)
- https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html (shards, retention, record size)
- https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html (capacity modes, EFO)
- https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html (MSK overview)
- https://docs.aws.amazon.com/quicksight/latest/user/welcome.html (Amazon Quick and Quick Sight)
