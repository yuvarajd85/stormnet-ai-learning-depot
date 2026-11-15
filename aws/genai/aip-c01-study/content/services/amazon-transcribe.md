---
id: svc-amazon-transcribe
kind: service
domain: services
title: "Amazon Transcribe"
tasks: ["1.3"]
skills: []
services: ["Amazon Transcribe"]
sources:
  - https://docs.aws.amazon.com/transcribe/latest/dg/what-is.html
  - https://docs.aws.amazon.com/transcribe/latest/dg/how-it-works.html
  - https://docs.aws.amazon.com/transcribe/latest/dg/feature-matrix.html
  - https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction.html
  - https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction-batch.html
quiz:
  - q: "Call recordings in S3 must be transcribed for an FM summarization pipeline. Compliance requires the stored transcript to have SSNs and names masked, but auditors may need the original. What configuration meets this?"
    type: single
    options:
      - { text: "Batch job with ContentRedaction (PII) and RedactionOutput set to redacted_and_unredacted", correct: true, explain: "Both transcripts can be generated and stored in the output bucket; docs advise keeping an unredacted one since media may be the only record." }
      - { text: "Streaming only with language identification", correct: false, explain: "The task is files in S3 (batch); redaction is also incompatible with language identification in batch." }
      - { text: "Custom vocabulary containing PII terms", correct: false, explain: "Vocabularies tune recognition, not redaction." }
      - { text: "Comprehend real-time DetectPiiEntities replaces the transcript", correct: false, explain: "It locates, not redacts, and is a different service." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction.html
  - q: "Choose TWO statements about batch PII redaction in Transcribe."
    type: multi
    options:
      - { text: "Each identified PII instance is replaced with [PII] in the main transcript text", correct: true, explain: "Documented." }
      - { text: "Redaction is not compatible with language identification", correct: true, explain: "Documented." }
      - { text: "It satisfies HIPAA de-identification requirements", correct: false, explain: "Docs state it does not meet de-identification requirements under laws such as HIPAA." }
      - { text: "It guarantees all sensitive data is removed", correct: false, explain: "ML may miss instances; review output." }
      - { text: "It works for all languages", correct: false, explain: "Limited to listed English, Spanish, French, German, Italian, and Portuguese dialects." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction-batch.html
  - q: "A voice assistant needs live transcription with speaker partitioning and the ability to flag PII without redacting it. Which is correct?"
    type: single
    options:
      - { text: "Streaming transcription supports diarization and PII identification (flagging) as well as redaction", correct: true, explain: "Feature matrix lists diarization for batch and streaming; streaming offers PII identification." }
      - { text: "Only batch supports PII flagging", correct: false, explain: "Docs: with streaming you can flag PII without redacting." }
      - { text: "Diarization is not available in streaming", correct: false, explain: "It is available in batch and streaming." }
      - { text: "Transcribe cannot do real time", correct: false, explain: "Streaming is supported." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/feature-matrix.html
  - q: "Which API starts a batch transcription job, and which starts a streaming session?"
    type: single
    options:
      - { text: "StartTranscriptionJob; StartStreamTranscription", correct: true, explain: "Named in How Transcribe works." }
      - { text: "StartStreamTranscription; StartTranscriptionJob", correct: false, explain: "Reversed." }
      - { text: "CreateTranscript; OpenStream", correct: false, explain: "Not real API names." }
      - { text: "AnalyzeDocument; DetectText", correct: false, explain: "Textract and Rekognition." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/how-it-works.html
  - q: "Which customization options are listed for Transcribe language customization? Choose TWO."
    type: multi
    options:
      - { text: "Custom vocabularies", correct: true, explain: "Batch and streaming." }
      - { text: "Custom language models", correct: true, explain: "Batch and streaming (not all languages)." }
      - { text: "Fine-tuning with LoRA adapters", correct: false, explain: "Not listed." }
      - { text: "Bedrock Guardrails", correct: false, explain: "Separate service." }
      - { text: "Slot types", correct: false, explain: "Lex concept." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/feature-matrix.html
  - q: "A contact-center team wants call characteristics, sentiment per speaker, and custom categorization on recorded calls. Which offering fits?"
    type: single
    options:
      - { text: "Amazon Transcribe Call Analytics", correct: true, explain: "Only Call Analytics lists call characteristics, summarization, categorization, sentiment." }
      - { text: "Standard batch transcription only", correct: false, explain: "Those analytics are marked 'no' for standard Transcribe." }
      - { text: "Transcribe Medical", correct: false, explain: "Medical dictation focus, US English only." }
      - { text: "Rekognition video", correct: false, explain: "Video analysis, not speech." }
    source: https://docs.aws.amazon.com/transcribe/latest/dg/feature-matrix.html
---

## 1. What it is and when to use it
Amazon Transcribe is an automatic speech recognition (ASR) service that converts audio to text, batch (files in S3) or streaming (real time). In GenAI pipelines it converts meetings, calls, and voice interactions into text for summarization, RAG ingestion, analytics, and compliance-redacted storage (exam skill 1.3.2: audio processing for FM consumption).

## 2. Key concepts, limits, quotas, pricing dimensions
- **Modes**: Batch `StartTranscriptionJob`; Streaming `StartStreamTranscription` (HTTP/2, WebSockets, SDKs). Feature and language support differ by mode.
- **Outputs**: transcript with per-word confidence scores and timestamps.
- **Features** (standard Transcribe): alternative transcriptions, channel identification, language identification, multi-language identification, speaker diarization, digit transcription, custom language models, custom vocabularies, vocabulary filtering, redacting transcripts, subtitles (batch), job queueing (batch), tagging (batch). PII *identification* is a streaming feature.
- **Call Analytics**: post-call and real-time; call characteristics, summarization, custom categorization, sentiment, issue detection, audio redaction.
- **Transcribe Medical**: US English only; PHI identification.
- **Batch PII redaction**: `ContentRedaction` {RedactionType: PII, RedactionOutput: redacted | redacted_and_unredacted, PiiEntityTypes}; `[PII]` placeholder; supported dialect list in English, Spanish (es-US), French, German, Italian, Portuguese; not compatible with language identification; only in listed Regions; extra charge.
- **Pricing**: seconds of audio, 1-second increments, no minimum; extra for PII redaction and custom language models.
- Max file duration/size and concurrency quotas: see AWS General Reference service quotas [unverified numbers; not captured].
- HIPAA eligible under BAA; automatic PHI identification available.

## 3. Architecture and integration patterns
S3 audio -> EventBridge -> Lambda `StartTranscriptionJob` (redaction on) -> output S3 -> Comprehend (entities/sentiment) -> Bedrock summarization / KB ingestion. Real time: app -> streaming API -> partial results -> Bedrock agent/Lex. Human review of transcripts via A2I; review results can seed custom vocabularies.

## 4. Exam focus
**Signal keywords**: "audio", "call recordings", "speech-to-text", "speaker labels", "redact PII from transcript", "real-time captions" -> Transcribe.

| Need | Transcribe | Call Analytics | Bedrock multimodal / Data Automation |
|---|---|---|---|
| Plain ASR | Yes | Yes | Audio processing [unverified] |
| Sentiment/categories on calls | No | Yes | Via prompts |
| PII redaction | Transcript (batch/streaming) | Transcript + audio | Guardrails on text |

**Traps**
- Transcribe redaction does not meet HIPAA de-identification and may miss PII; review output.
- Redaction can't combine with batch language identification.
- Redacted-only output means the unredacted PII exists only in media.
- Transcribe returns text; semantic understanding is Comprehend/FM.

## 5. Security, governance, cost, and performance
- Encrypt S3 input/output; IAM roles for the service; control access to unredacted transcripts separately.
- Choose batch for cost on recorded media; streaming for latency; only enable add-ons (redaction, CLM) when needed.
- Check Region support: batch vs streaming differ by Region.

## 6. Diagram
No diagram: single-purpose ingestion service; pipeline appears on task pages.

## 7. Section quiz
Rendered from frontmatter `quiz`.

## 8. Sources
- https://docs.aws.amazon.com/transcribe/latest/dg/what-is.html (overview, pricing, Regions)
- https://docs.aws.amazon.com/transcribe/latest/dg/how-it-works.html (batch vs streaming APIs)
- https://docs.aws.amazon.com/transcribe/latest/dg/feature-matrix.html (feature matrix)
- https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction.html (redaction concepts and caveats)
- https://docs.aws.amazon.com/transcribe/latest/dg/pii-redaction-batch.html (batch redaction)
