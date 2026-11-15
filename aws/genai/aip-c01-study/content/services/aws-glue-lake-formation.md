---
id: svc-aws-glue-lake-formation
kind: service
domain: services
title: "AWS Glue, Data Catalog, Data Quality and Lake Formation"
tasks: ["1.3.1", "1.3.2", "1.4.5", "3.2.1", "3.3.1", "3.3.2"]
skills: []
services: ["AWS Glue", "AWS Glue Data Quality", "AWS Glue Data Catalog", "AWS Lake Formation"]
sources:
  - https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html
  - https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html
  - https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html
  - https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
  - https://docs.aws.amazon.com/lake-formation/latest/dg/tag-based-access-control.html
quiz:
  - q: "A team prepares documents and tabular records for FM grounding. Before data lands in the lake, they want to evaluate rules (completeness, uniqueness, freshness), identify the exact failing records, and quarantine them. Which option fits?"
    type: single
    options:
      - { text: "AWS Glue Data Quality evaluated inside an AWS Glue ETL job", correct: true, explain: "The ETL-job entry point is proactive (before load) and, per the comparison table, supports identifying records that failed checks; the Data Catalog entry point does not." }
      - { text: "AWS Glue Data Quality evaluated only on the Data Catalog table", correct: false, explain: "Catalog-side evaluation is for data at rest and does not support identifying failed records per the docs table." }
      - { text: "Lake Formation row filters", correct: false, explain: "Row filters restrict who can read rows; they do not validate quality." }
      - { text: "Amazon Athena views", correct: false, explain: "Views do not score or quarantine bad records." }
    source: https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html
  - q: "Rules for data quality must be written in an open, version-controllable language and the team wants rule suggestions generated automatically for a cataloged table. What do they use? Choose TWO."
    type: multi
    options:
      - { text: "Data Quality Definition Language (DQDL) rulesets", correct: true, explain: "DQDL is the domain-specific language for Glue Data Quality rules; rulesets are Glue resources with ARNs." }
      - { text: "Rule recommendation on the Data Catalog table", correct: true, explain: "Recommendations are supported for the Data Catalog entry point (not for ETL jobs)." }
      - { text: "Lake Formation LF-Tags", correct: false, explain: "LF-Tags drive access control, not quality rules." }
      - { text: "Crawler classifiers", correct: false, explain: "Classifiers infer schema; they do not define quality rules." }
      - { text: "Amazon Macie", correct: false, explain: "Macie discovers sensitive data in S3; it is not a rules engine for data quality." }
    source: https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html
  - q: "A data lake holds hundreds of tables used by RAG ingestion jobs. Analysts from different departments should see only tables tagged for their department, and administrators want to avoid thousands of per-table grants. What is the recommended Lake Formation approach?"
    type: single
    options:
      - { text: "LF-Tags assigned to catalog resources and granted to principals via LF-Tag expressions (LF-TBAC)", correct: true, explain: "Docs call LF-TBAC the recommended method when there are many Data Catalog objects; grants scale as principals + resources instead of principals x resources." }
      - { text: "Named-resource grants per table", correct: false, explain: "Works but needs n(P) x n(R) grants at worst." }
      - { text: "S3 bucket policies per prefix only", correct: false, explain: "Bypasses Lake Formation's column/row/cell controls and central governance." }
      - { text: "IAM tags only, treated as LF-Tags", correct: false, explain: "IAM tags and LF-Tags are different and not interchangeable." }
    source: https://docs.aws.amazon.com/lake-formation/latest/dg/tag-based-access-control.html
  - q: "Auditors ask which data sources feed a GenAI application and how they were transformed. Which services best support registering sources and tracking provenance? Choose TWO."
    type: multi
    options:
      - { text: "AWS Glue Data Catalog to register data sources and capture lineage metadata", correct: true, explain: "The catalog is the central metadata repository and keeps lineage information for audit and compliance." }
      - { text: "AWS CloudTrail for audit logging (including Lake Formation API calls)", correct: true, explain: "Lake Formation logs through CloudTrail to show who accessed what, with which service, and when." }
      - { text: "Amazon Polly", correct: false, explain: "Text-to-speech, unrelated." }
      - { text: "Amazon SNS", correct: false, explain: "Notification, not provenance." }
      - { text: "ElastiCache", correct: false, explain: "Cache, not governance." }
    source: https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html
  - q: "Compliance requires that a fine-tuning data analyst can query a customer table through Athena but must never see the SSN column, and only rows for their region. Where is this enforced centrally?"
    type: single
    options:
      - { text: "Lake Formation data filters (column, row and cell-level security) on the Data Catalog table", correct: true, explain: "Lake Formation enforces column, row and cell-level controls across Athena, EMR, Glue and Redshift Spectrum." }
      - { text: "An S3 Lifecycle rule", correct: false, explain: "Manages object lifecycle, not query-time filtering." }
      - { text: "Glue crawler schedule", correct: false, explain: "Only updates metadata." }
      - { text: "Glue Data Quality score", correct: false, explain: "Measures quality, not access." }
    source: https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
  - q: "Which statement about the Glue Data Catalog is correct?"
    type: single
    options:
      - { text: "It is a central metadata repository (location, schema, properties) that Athena, EMR, Redshift Spectrum and Lake Formation use; crawlers can populate it", correct: true, explain: "As documented; it also encrypts metadata with AWS KMS." }
      - { text: "It stores the underlying data files itself", correct: false, explain: "It stores metadata; data stays in S3 or other stores." }
      - { text: "It can only be populated manually", correct: false, explain: "Crawlers or manual definition both work." }
      - { text: "It replaces IAM for authorization", correct: false, explain: "Lake Formation augments IAM; neither is replaced." }
    source: https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html
---

## 1. What it is and when to use it
**AWS Glue** is a serverless data integration service: crawlers, ETL jobs (Spark; also streaming), workflows, and the **Data Catalog**. **Glue Data Quality** measures data quality with rules. **Lake Formation** is the governance layer: fine-grained permissions on Data Catalog resources and their S3 data. In the GenAI exam these appear in data preparation and validation for FM consumption (1.3), data maintenance for vector stores (1.4.5), protected data access (3.2.1), and lineage/source tracking (3.3). [Exam scope note: data engineering itself is out of scope; expect only the validate/govern/track roles.]

## 2. Key concepts, limits, quotas, pricing dimensions
- **Glue**: serverless; 70+ data sources; Glue Studio visual ETL; interactive sessions; `FindMatches` ML dedup; sensitive data detection; event/scheduled triggers; workflows. Pay-as-you-go (see pricing page).
- **Data Catalog**: metadata (location, schema, runtime metrics) in databases/tables; populated by crawlers or manually; schema versioning; lineage record; managed compaction for Iceberg tables; column statistics; KMS-encrypted metadata; Schema registry listed under it. Business context/semantic search is **Preview** at the time of the docs.
- **Glue Data Quality**: built on open-source **DeeQu**; rules in **DQDL**; 25+ built-in rule types; score = % of rules passing; ML anomaly detection and dynamic rules (GA Aug 2024); results to S3, CloudWatch, EventBridge. Two entry points:

| | Data Catalog | ETL jobs |
|---|---|---|
| Timing | At rest, ongoing governance | Proactive, before load |
| Rule recommendations | Yes | No |
| Identify failed records | No | Yes |
| Incremental | Pushdown predicates | Job bookmarks |

  Limits: 2,000 rules and 65 KB per ruleset; 100,000 statistics per account, kept up to 2 years. Cannot evaluate nested/list types (flatten first). Newer: `ADVANCED` rule recommendation through **Amazon Bedrock** (Sept 2026 release note); `BASIC` is default.
- **Lake Formation**: permissions model that augments IAM; database/table/column/row/cell grants; **LF-Tags** (key-value, e.g. `classification=restricted`; tables inherit from databases, columns from tables); **hybrid access mode** for incremental adoption; cross-account sharing; CloudTrail audit; enforced in Athena, EMR, Glue ETL, Redshift Spectrum, Quick.

## 3. Architecture and integration patterns
- **Ingest-quality gate**: S3 raw -> Glue ETL job with DQDL checks -> quarantine failures -> curated S3 -> Bedrock Knowledge Bases / embedding pipeline. Emit EventBridge/CloudWatch alarms on low quality scores (1.3.1).
- **Governed access**: Catalog tables + LF-Tags; Athena/EMR/Glue read only what the principal's tags allow (3.2.1). Pair with VPC endpoints and IAM.
- **Lineage and attribution**: register every source in the Catalog; tag metadata; CloudTrail logs access (3.3.2).
- **Refresh**: Glue triggers/workflows run scheduled or event-driven re-ingestion for vector store freshness (1.4.5).

## 4. Exam focus
**Signal keywords**: "validate data quality before FM consumption", "DQDL", "data lineage", "register data sources", "column/row-level access to data lake", "LF-Tags", "central catalog".

| Need | Pick | Why |
|---|---|---|
| Measure/enforce data quality rules | Glue Data Quality | DQDL, scores, anomaly detection |
| Who can see which column/row | Lake Formation | Column/row/cell filters |
| Discover schema in S3 | Glue crawler + Data Catalog | Auto schema inference |
| Scale permissions for many tables | LF-TBAC | n(P)+n(R) operations |
| Find sensitive data in S3 | Macie | Glue detects in pipelines; Macie scans S3 |
| Fail bad records before load | Data Quality in ETL job | Catalog mode cannot flag records |

**Traps**
- Lake Formation augments IAM; it does not replace it. IAM tags are not LF-Tags.
- Catalog-side Data Quality cannot identify failing records; ETL-side can.
- The Data Catalog holds metadata, not data.
- Glue Data Quality cannot evaluate nested/list columns directly.
- Do not confuse S3 bucket policies with Lake Formation column/row security.

## 5. Security, governance, cost, and performance
- KMS encrypts Catalog metadata; use least-privilege IAM for Glue job roles and Lake Formation grants for data.
- CloudTrail records Lake Formation API calls and data access across integrated services.
- Hybrid access mode lets you adopt LF per use case without breaking existing IAM-based workloads.
- Cost: serverless pay-as-you-go; Data Quality has no license fee; use Glue Flex and auto scaling for ETL (Flex not supported on Catalog mode); incremental evaluation reduces scans.
- Performance: Iceberg compaction and column statistics speed Athena/EMR reads.

## 6. Diagram
No diagram: these are metadata, quality and governance layers around a pipeline rather than a single request flow.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html (Glue features)
- https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html (DQDL, entry points, limits, release notes)
- https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html (Data Catalog features, lineage, KMS)
- https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html (permissions, filters, hybrid mode, audit)
- https://docs.aws.amazon.com/lake-formation/latest/dg/tag-based-access-control.html (LF-TBAC)
