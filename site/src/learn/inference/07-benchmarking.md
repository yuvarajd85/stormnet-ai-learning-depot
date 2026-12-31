# Benchmarking and troubleshooting

**Do not buy or recommend hardware from a formula alone.** Measure your model, quant, engine and prompt.

## Record separately

- **Prefill tok/s**
- **Decode tok/s**
- **Time to first token**
- **Peak memory**
- **Aggregate tok/s and p95 latency** at your expected concurrency

## Control

- Model and quant
- Engine version
- Context length, prompt length and output length
- Power limit

```bash
llama-bench -m model.gguf -p 512,4096 -n 128
```

- `-p` tests prompt (prefill) sizes, `-n` tests generated (decode) tokens.
- Run each case several times and report the spread.
- Compare decode against your ceiling: real decode is often 60 to 85% of it, and often lower with long context.

## Diagnosing a gap

```flow
llm-trouble
```

| Symptom | Check |
|---|---|
| Decode far below ceiling | Are layers or KV cache spilling to CPU? Check `-ngl` and VRAM use |
| Slow first token | Prompt length and prefill rate |
| Speed falls over time | Thermal or power throttling |
| Out of memory under load | KV cache x concurrency |
| Model will not load on AMD | Backend support for that exact card; try Vulkan |
| Newer model fails in an app | The app's bundled llama.cpp is old (a known GPT4All problem) |

## Example: reading a result (hypothetical numbers, not a measurement)

- Suppose you measure 5 tok/s on a 40 GB model on a 32 GB card.
- The split math gives a ceiling of 7.1 tok/s, so you reached 70% of it.
- That is inside the usual 60 to 85% range, so nothing is broken. The model simply does not fit.
- Fix: a smaller quant or more memory. Do not tune flags.
