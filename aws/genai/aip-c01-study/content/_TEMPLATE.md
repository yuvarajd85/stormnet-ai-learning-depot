---
id: t1.1                      # task pages: t<task>  | service pages: svc-<slug>
kind: task                    # task | service
domain: d1                    # d1..d5 for task pages; "services" for service pages
title: "Analyze requirements and design GenAI solutions"   # task pages: exam-map task title without trailing period
tasks: ["1.1"]                # task pages: exactly the one task id | service pages: related task ids (may be [])
skills: ["1.1.1", "1.1.2"]    # task pages: ALL skill ids of the task (every skill must be addressed in the body) | service pages: []
services: ["Amazon Bedrock"]  # EXACT names from content/exam-map.json services.categories this page genuinely covers
sources:                      # >=1; real, fetched URLs only (docs.aws.amazon.com preferred, FAQs, aws.amazon.com/blogs, whitepapers)
  - https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html
diagram:                      # OPTIONAL. Omit entirely when it adds no value. <=10 nodes. Coordinates lay out left->right / top->bottom, ~200px apart.
  nodes:
    - { id: client, label: "Client", x: 0, y: 0, what: "What it does", why: "Why it is here", tip: "Exam tip" }
    - { id: fm, label: "Amazon Bedrock", x: 220, y: 0, what: "...", why: "...", tip: "..." }
  edges:
    - { from: client, to: fm, label: "InvokeModel" }
quiz:                         # 5-8 questions; ORIGINAL exam-style scenario questions; every claim verifiable in AWS docs
  - q: "Scenario-style question text"
    type: single              # single (exactly 1 correct of 4) | multi (2+ correct of 5+; say "Choose TWO" in q)
    options:
      - { text: "Option A", correct: true,  explain: "Why right, with the specific doc-backed fact." }
      - { text: "Option B", correct: false, explain: "Why wrong / which service or feature it actually fits." }
    source: https://docs.aws.amazon.com/...   # doc URL backing the answer
---

## 1. What it is and when to use it
2-3 sentences.

## 2. Key concepts, limits, quotas, pricing dimensions
Bullets/tables. Only numbers you saw in AWS docs; tag anything uncertain `[unverified]`.

## 3. Architecture and integration patterns
How it combines with other in-scope services.

## 4. Exam focus
- Scenarios and **signal keywords** -> service/feature
- "X vs Y" decision tables
- Frequent distractors and traps

## 5. Security, governance, cost, and performance
Bullets.

## 6. Diagram
One line: what the diagram shows, or `No diagram: <reason>`. (Data lives in frontmatter.)

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- URL (what it supports)
