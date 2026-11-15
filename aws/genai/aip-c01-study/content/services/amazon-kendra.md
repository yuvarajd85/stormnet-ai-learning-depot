---
id: svc-amazon-kendra
kind: service
domain: services
title: "Amazon Kendra"
tasks: []
skills: []
services: ["Amazon Kendra"]
sources:
  - https://docs.aws.amazon.com/kendra/latest/dg/what-is-kendra.html
  - https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html
  - https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html
  - https://docs.aws.amazon.com/kendra/latest/dg/user-context-filter.html
  - https://docs.aws.amazon.com/kendra/latest/APIReference/API_Retrieve.html
  - https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
quiz:
  - q: "A team builds a RAG assistant over 40,000 internal documents. The retriever must return up to 100 long, semantically relevant passages per query so the FM prompt can be assembled by the application. Which Kendra operation fits best?"
    type: single
    options:
      - { text: "Retrieve", correct: true, explain: "Retrieve returns passages of up to 200 token words and up to 100 semantically relevant passages, designed for RAG." }
      - { text: "Query", correct: false, explain: "By default Query returns excerpt passages of up to 100 token words and also returns FAQ and answer-type results, suited to search UIs." }
      - { text: "BatchPutDocument", correct: false, explain: "That is an ingestion API for adding documents directly to an index." }
      - { text: "SubmitFeedback", correct: false, explain: "That is for incremental learning signals on result quality, not retrieval." }
    source: https://docs.aws.amazon.com/kendra/latest/APIReference/API_Retrieve.html
  - q: "A company uses a Kendra GenAI Enterprise Edition index. A developer tries to enforce document-level access by passing a user token in UserContext (USER_TOKEN). What happens?"
    type: single
    options:
      - { text: "Retrieve returns a ValidationException; only user attribute (ATTRIBUTE_FILTER) filtering is supported for this edition", correct: true, explain: "Docs state GenAI Enterprise Edition indexes do not support token-based user access control and Retrieve returns ValidationException if USER_TOKEN is used." }
      - { text: "The token is validated against IAM Identity Center automatically", correct: false, explain: "Token-based access control is not supported on this index type." }
      - { text: "All documents are returned because no ACL exists", correct: false, explain: "The call fails rather than silently returning everything." }
      - { text: "The request falls back to the Developer Edition behavior", correct: false, explain: "There is no fallback between index editions." }
    source: https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html
  - q: "Choose TWO true statements about Kendra user context filtering."
    type: multi
    options:
      - { text: "Documents without an ACL are treated as public documents", correct: true, explain: "The docs state documents without an ACL are public." }
      - { text: "It is not an authentication or authorization control; the application must authenticate the user and groups it sends to Query", correct: true, explain: "The docs explicitly say Kendra does not authenticate the user and groups passed in." }
      - { text: "Kendra authenticates end users via IAM Identity Center by default and rejects forged group lists", correct: false, explain: "Customers are responsible for authenticating and authorizing user access." }
      - { text: "If no user/group info is sent in the query for user-ID/group filtering, Kendra returns nothing", correct: false, explain: "If that information is not included, Kendra returns all documents." }
      - { text: "ACL deny lists are supported for database data sources", correct: false, explain: "Database data sources support allow lists of groups only." }
    source: https://docs.aws.amazon.com/kendra/latest/dg/user-context-filter.html
  - q: "A new greenfield GenAI search project starts today, and the architect proposes Kendra. What is the documented position of AWS for new search and RAG applications?"
    type: single
    options:
      - { text: "Kendra is in maintenance mode and closed to new customers; Amazon Bedrock Knowledge Bases is the recommended alternative", correct: true, explain: "The availability-change page says maintenance mode effective June 30, 2026, no new customers from July 30, 2026, recommending Bedrock managed knowledge bases." }
      - { text: "Kendra is deprecated and all existing indexes are deleted", correct: false, explain: "The service remains fully supported with bug fixes and security updates for existing customers." }
      - { text: "Kendra is the only AWS service that supports hybrid search", correct: false, explain: "Bedrock managed knowledge bases always perform hybrid (keyword plus semantic) search." }
      - { text: "Kendra replaces Amazon Q Business", correct: false, explain: "Kendra can be a retriever for Q Business; it does not replace it." }
    source: https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html
  - q: "A Lex V2 bot locale must answer FAQs using an existing Kendra index. The team already uses AMAZON.KendraSearchIntent. They want to add generative AMAZON.QnAIntent in the same locale. What is the constraint?"
    type: single
    options:
      - { text: "AMAZON.QnAIntent and AMAZON.KendraSearchIntent cannot be used in the same bot locale", correct: true, explain: "The Lex docs carry this explicit warning." }
      - { text: "QnAIntent only supports OpenSearch", correct: false, explain: "QnAIntent supports OpenSearch Service, Kendra index, and Bedrock Knowledge Base." }
      - { text: "QnAIntent requires a Kendra GenAI index", correct: false, explain: "Any of the three knowledge stores can be used; Kendra FAQ docs are needed only for exact response." }
      - { text: "Both can coexist but only with a Lambda router", correct: false, explain: "They cannot coexist in one locale." }
    source: https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html
  - q: "Which statements correctly describe Kendra index types? Choose TWO."
    type: multi
    options:
      - { text: "GenAI Enterprise Edition offers the highest accuracy for Retrieve and RAG using hybrid search, semantic embeddings and re-rankers", correct: true, explain: "Stated in the index types page." }
      - { text: "Developer Edition provides semantic search but is not recommended for production", correct: true, explain: "Designed for PoC; not recommended for production workloads." }
      - { text: "GenAI Enterprise Edition supports all AWS Regions and languages", correct: false, explain: "Limited to US East (N. Virginia) and US West (Oregon) and English content only." }
      - { text: "GenAI index can be used with Bedrock knowledge bases but not Q Business", correct: false, explain: "It can be used with both." }
      - { text: "GenAI index supports v1.0 and v2.0 connectors", correct: false, explain: "Only v2.0 connectors are supported." }
    source: https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html
---

## 1. What it is and when to use it
Amazon Kendra is a managed intelligent search / retrieval service that uses semantic and contextual ranking (not just keywords) over documents ingested from connectors or uploaded directly. For GenAI it offers a **GenAI Enterprise Edition index** tuned for RAG via the **Retrieve** API, and that index can serve as a managed retriever for Amazon Bedrock Knowledge Bases and Amazon Q Business.

Status you must know: Kendra entered **Maintenance Mode on June 30, 2026** and is closed to new customers from **July 30, 2026**; AWS recommends Bedrock managed knowledge bases for new work. Existing customers remain fully supported (bug fixes, security updates, no new features).

## 2. Key concepts, limits, quotas, pricing dimensions
- **Index types**: GenAI Enterprise Edition, Basic Enterprise Edition, Basic Developer Edition (PoC, not for production).
- **Retrieve vs Query**: Query returns excerpt passages of up to 100 token words by default (plus FAQ and answer-style results); Retrieve returns passages up to 200 token words, up to 100 passages (PageSize default 10, max 100), no FAQ/Q&A results. Retrieve shares the index's query capacity units.
- Query text is truncated at 30 token words (excludes punctuation and stop words).
- **GenAI index limitations**: only us-east-1 and us-west-2; English only; v2.0 connectors only; user context filtering via user attributes only (no token-based, no user-ID/group-based); `CreateAccessControlConfiguration` disabled.
- **Filtering**: document attribute filters (`AttributeFilter`), facets, relevance tuning, custom document enrichment, confidence score buckets (English only).
- **ACLs**: ALLOW/DENY entries for USER/GROUP; up to 200 entries in `AccessControlList`; up to 100 group identifiers in attribute filtering.
- **Pricing dimensions**: provisioned index (charged even if empty) with adjustable query/document capacity units, plus connector scan/sync charges. Free trial of 750 hours for first 30 days for GenAI Enterprise or Developer index; connector usage excluded.
- **Intelligent Ranking** can re-rank another search service's results.

## 3. Architecture and integration patterns
- **Kendra as retriever for Q Business**: Q Business can use a Kendra index as its retriever; with a Kendra index, Q Business relays the user's email ID for document filtering. If data sources do not use email-ID filtering (or none present), Q Business answers only from public documents.
- **Kendra in Bedrock Knowledge Bases**: GenAI index as managed retriever, usable by Bedrock agents and flows.
- **Lex QnAIntent**: Kendra index as a knowledge store; "exact response" requires FAQs in the index.
- **DIY RAG**: Lambda calls `Retrieve` -> builds prompt -> `InvokeModel`/`Converse`.
- Migration to Bedrock managed KB: Kendra has 32+ connectors vs 7 in the managed KB; features needing workarounds include faceted search, query suggestions, custom synonyms, spell check, incremental learning, document enrichment hooks.

## 4. Exam focus
**Signal keywords -> answer**
- "enterprise search", "connectors to SharePoint/Confluence/Salesforce", "document-level ACLs honored in search", "no vector DB to manage" -> Kendra.
- "Retrieve API", "passages for RAG" -> Kendra Retrieve (or Bedrock KB `Retrieve`).
- "ranked FAQ answers / extractive answers / search UI facets" -> Kendra Query.

| Need | Kendra | Bedrock Knowledge Bases | Amazon Q Business |
|---|---|---|---|
| You own the FM, prompt, orchestration | Yes (retrieval only) | Yes (Retrieve) or RetrieveAndGenerate | No; fully managed assistant |
| Retrieval only vs generation | Retrieval/search | Retrieve + optional RetrieveAndGenerate | Retrieval + generation + UI |
| Connectors | 32+ | 7 (managed KB) | Many; plus Kendra retriever |
| Chunking / embedding control | Managed internally | Selectable chunking and embedding | Managed |
| Status for new customers | Closed (maintenance mode) | Recommended | Closed (see Q Business page) |

**Traps**
- Retrieve vs Query confusion: RAG -> Retrieve.
- Assuming GenAI index supports token-based ACLs, any language or any Region. It does not.
- User context filtering is not authentication; the app must authenticate users.
- Kendra does not generate answers by itself (RAG "requires external LLM integration").

## 5. Security, governance, cost, and performance
- Access control via ACLs on ingestion plus `UserContext` or attribute filters at query time; customers authenticate users.
- Cost is dominated by provisioned index capacity; right-size capacity units. Dev Edition for PoC only.
- Retrieve consumes the same query capacity units as Query; throttling (`ThrottlingException`) means add capacity.
- Re-ranking and hybrid search quality are managed; relevance tuning and metadata boosting for freshness.

## 6. Diagram
No diagram: single-service retrieval pattern; integration shown on the Q Business, Lex, and task pages.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/kendra/latest/dg/what-is-kendra.html (overview, editions, pricing)
- https://docs.aws.amazon.com/kendra/latest/dg/hiw-index-types.html (index types, GenAI limitations)
- https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html (maintenance mode, migration, connector counts)
- https://docs.aws.amazon.com/kendra/latest/dg/user-context-filter.html (ACL and user context filtering)
- https://docs.aws.amazon.com/kendra/latest/APIReference/API_Retrieve.html (Retrieve vs Query, limits)
- https://docs.aws.amazon.com/lexv2/latest/dg/built-in-intent-qna.html (QnAIntent constraint)
