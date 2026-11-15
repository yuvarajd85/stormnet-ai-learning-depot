---
id: svc-bedrock-model-evaluations
kind: service
domain: services
title: "Amazon Bedrock Model Evaluations"
tasks: ["1.2", "3.1", "4.1", "5.1"]
skills: []
services: ["Amazon Bedrock Model Evaluations"]
sources:
  - https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-kb.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-metrics.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-tasks.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-type-human.html
diagram:
  nodes:
    - { id: ds, label: "Prompt dataset (S3)", x: 0, y: 0, what: "JSONL prompts, optional ground truth / your own inference responses", why: "Input to every job type", tip: "RAG jobs need ground truth for context coverage" }
    - { id: gen, label: "Generator / RAG source", x: 220, y: 0, what: "Bedrock FM, custom/imported model, prompt router, KB, or your own responses", why: "Produces outputs to be scored", tip: "Bring-your-own responses skip the invoke step" }
    - { id: judge, label: "Judge or scorer", x: 440, y: 0, what: "Programmatic metrics, a judge LLM, or human work team", why: "Computes metrics", tip: "Judge needs a second, evaluator model" }
    - { id: rep, label: "Report (S3 + console)", x: 660, y: 0, what: "Scores, histograms, explanations", why: "Compare models / KBs and decide", tip: "Full report lands in your S3 bucket" }
  edges:
    - { from: ds, to: gen, label: "prompts" }
    - { from: gen, to: judge, label: "responses" }
    - { from: judge, to: rep, label: "metrics" }
quiz:
  - q: "A team wants to compare two candidate foundation models on correctness, helpfulness and harmfulness across 2,000 prompts quickly, with a written reason per score. Which job type?"
    type: single
    options:
      - { text: "Model evaluation using a judge model (LLM-as-a-judge)", correct: true, explain: "A second LLM scores each response and provides an explanation; built-ins include Correctness, Helpfulness, Harmfulness." }
      - { text: "Human-based evaluation with a work team", correct: false, explain: "Valid for subjective quality but slower and costlier; not the quick scored-with-explanation option." }
      - { text: "Programmatic evaluation with built-in datasets", correct: false, explain: "Computes metrics like accuracy, robustness, toxicity; no LLM explanation." }
      - { text: "Guardrails contextual grounding", correct: false, explain: "Runtime hallucination filter, not an evaluation job." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html
  - q: "A RAG team must find whether poor answers come from retrieval or generation. Which approach isolates retrieval quality?"
    type: single
    options:
      - { text: "A retrieve-only RAG evaluation with Context relevance and Context coverage metrics", correct: true, explain: "Retrieve-only jobs report on retrieved data; coverage needs ground truth in the dataset." }
      - { text: "A retrieve-and-generate job with Faithfulness only", correct: false, explain: "Faithfulness measures hallucination relative to retrieved text, a generation aspect." }
      - { text: "Human evaluation of generated text", correct: false, explain: "Does not isolate retrieval." }
      - { text: "Model invocation logging", correct: false, explain: "Records calls, no metrics." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html
  - q: "The company hosts its model on Amazon SageMaker AI and wants to score its outputs with Bedrock's judge-based metrics. Is this possible?"
    type: single
    options:
      - { text: "Yes, supply your own inference response data in the prompt dataset; Bedrock skips the invoke step", correct: true, explain: "Judge-based jobs can evaluate non-Bedrock models via bring-your-own responses." }
      - { text: "No, only Bedrock-hosted models can be evaluated", correct: false, explain: "Docs allow non-Bedrock models and external RAG sources via supplied responses." }
      - { text: "Yes, but only through human evaluation", correct: false, explain: "Not limited to human jobs." }
      - { text: "Yes, but only with Provisioned Throughput", correct: false, explain: "Not required." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html
  - q: "Which metrics are documented as built-in for LLM-as-a-judge model evaluation? Choose TWO."
    type: multi
    options:
      - { text: "Logical coherence (Builtin.Coherence)", correct: true, explain: "Listed built-in metric." }
      - { text: "Refusal (Builtin.Refusal)", correct: true, explain: "Listed built-in metric." }
      - { text: "Citation precision (Builtin.CitationPrecision) for plain model evaluation", correct: false, explain: "Citation metrics belong to retrieve-and-generate RAG evaluation." }
      - { text: "BERTScore", correct: false, explain: "A computed metric in programmatic summarization evaluation." }
      - { text: "Context coverage", correct: false, explain: "A retrieve-only RAG metric." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-metrics.html
  - q: "A legal firm needs domain experts to rate responses for tone and brand voice, comparing two models. What fits?"
    type: single
    options:
      - { text: "A model evaluation job that uses human workers (a work team of employees or subject-matter experts)", correct: true, explain: "Human-based jobs rate or compare responses for up to two models; teams managed via Cognito-backed work teams." }
      - { text: "Programmatic toxicity evaluation", correct: false, explain: "Only automated toxicity scoring." }
      - { text: "Retrieve-only RAG evaluation", correct: false, explain: "About retrieval." }
      - { text: "AgentCore Evaluations", correct: false, explain: "Assesses agent sessions/traces." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-type-human.html
  - q: "Which statements about automatic (programmatic) evaluation are correct? Choose TWO."
    type: multi
    options:
      - { text: "You choose one task type per job, such as summarization or question answering", correct: true, explain: "Docs: one task type per model evaluation job." }
      - { text: "You can use built-in datasets or your own prompt dataset", correct: true, explain: "Built-ins include BoolQ, Gigaword, RealToxicityPrompts; custom datasets are supported." }
      - { text: "It requires a second judge LLM", correct: false, explain: "That is the judge-model job type." }
      - { text: "It can only evaluate Amazon Titan models", correct: false, explain: "Supports foundation models, custom, imported, routers, provisioned models." }
      - { text: "It produces per-response written explanations", correct: false, explain: "Explanations come from judge-based jobs." }
    source: https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-tasks.html
---

## 1. What it is and when to use it
Bedrock evaluations score models and RAG sources (Bedrock Knowledge Bases or external) so you can choose between candidates, tune prompts, and gate releases. Job types: programmatic (automatic), judge-model (LLM-as-a-judge), human-based, and RAG evaluations (retrieve-only, retrieve-and-generate). Not a runtime filter; it is offline quality measurement.

## 2. Key concepts, limits, quotas, pricing dimensions
| Job type | Scorer | Key facts |
|---|---|---|
| Programmatic | Computed metrics | One task type per job (general text generation, summarization, Q&A, classification); metrics accuracy, robustness, toxicity; built-in datasets (TREX, BOLD, RealToxicityPrompts, Gigaword, BoolQ, NaturalQuestions, TriviaQA, WikiText2, Women's Ecommerce Clothing Reviews) or custom |
| Judge model | Evaluator LLM scores generator output with an explanation | Needs a generator and an evaluator model; built-in metrics plus custom metrics; supports bring-your-own responses |
| Human | Work team (employees or SMEs) | Rate/compare up to two models; Cognito-managed work team via console; dataset in S3 |
| RAG retrieve-only | Evaluator LLM | Context relevance, Context coverage (needs ground truth) |
| RAG retrieve-and-generate | Evaluator LLM | Correctness, Completeness, Helpfulness, Logical coherence, Faithfulness, Citation precision, Citation coverage, Harmfulness, Stereotyping, Refusal |

- Judge built-in metrics: Correctness, Completeness, Faithfulness, Helpfulness, Logical coherence, Relevance, Following instructions, Professional style and tone, Harmfulness, Stereotyping, Refusal.
- Evaluable models: foundation models, Marketplace models, customized, imported, prompt routers, models with Provisioned Throughput.
- Inputs/outputs: prompt dataset in S3, report in your S3 bucket; console shows histograms and explanations for the first five prompts. CORS configuration on S3 needed for human jobs [see CORS topic, not fetched].
- Pricing: judge/generator model inference and human work costs apply [unverified details].

## 3. Architecture and integration patterns
- CI gate: evaluate prompt variants (Prompt Management) against a golden dataset with judge metrics before promoting a prompt version.
- Model selection: same dataset across candidate models; add Flex or batch inference for cost.
- RAG tuning: vary chunking/embedding/reranker in Knowledge Bases, compare with RAG evaluation.
- Pair with Guardrails for runtime protection; evaluation shows whether protections are needed.
- Agents: AgentCore Evaluations covers agent sessions/traces (see AgentCore page).

## 4. Exam focus
**Signal keywords**: "compare models quantitatively", "LLM-as-a-judge", "ground truth", "retrieval quality vs generation quality", "subject-matter experts rate" -> evaluation job types.

| Need | Choose |
|---|---|
| Fast, scalable, explained scores | Judge model |
| Standard benchmark accuracy/toxicity | Programmatic |
| Subjective brand/tone, SME judgment | Human |
| Retrieval quality only | RAG retrieve-only |
| End-to-end RAG quality incl. citations | RAG retrieve-and-generate |

**Traps**
- Guardrail contextual grounding is runtime; Faithfulness metric is offline.
- Evaluating a non-Bedrock model needs supplied responses.
- Context coverage requires ground truth.
- Judge model and generator are different models.

## 5. Security, governance, cost, and performance
- Service role for S3 and model access; evaluation data encrypted (see data management topic, not fetched); CloudTrail management events cover jobs.
- Use sampled datasets to control judge cost; use cheaper evaluator where acceptable.
- Treat judge scores as relative signals; calibrate with human review.

## 6. Diagram
Dataset to generator/RAG source to scorer (programmatic, LLM judge, or human) to report.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html (job types, supported models)
- https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html (judge)
- https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-kb.html (RAG evaluation)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-metrics.html (judge metrics)
- https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html (RAG metrics)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-tasks.html (task types, datasets)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-type-human.html (human jobs)
