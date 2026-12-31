# Self-test

Answer in your head first, then open the answer.

```qa
1. Why does a 40 GB model run at about 7 tok/s on a 32 GB RTX 5090 when the card's ceiling looks like 45?
---
It does not fit. About 12 GB of weights sit in system RAM, and the time to read them (12/96 = 0.125 s) dominates the time to read the VRAM part (28/1792 = 0.0156 s). 1 / 0.141 = 7.1 tok/s.
```

```qa
2. What happens to KV cache memory if you double both context and users?
---
It grows 4x. KV memory is linear in context and linear in users.
```

```qa
3. Why can an MoE model be fast to decode but still need a large machine?
---
Only the active experts are read per token, so decode is quick. But every expert must be stored in memory, so capacity must cover all of them.
```

```qa
4. Why does pipeline-splitting across two GPUs not double single-user speed?
---
Each token still passes through the cards one after the other, so only one is working at a time. You gain capacity, not speed.
```

```qa
5. Which number would you check first for a slow RAG app: prefill or decode?
---
Prefill (time to first token). RAG prompts are long, so reading them dominates. Measure both.
```

```qa
6. What does NVLink-C2C change compared with PCIe?
---
It links the CPU and GPU dies inside one package, coherently, at far higher bandwidth (NVIDIA quotes 900 GB/s, about 7x PCIe 5.0 x16, for Grace Hopper). The two share one memory pool, so weights are not copied across a bus. PCIe is the bus between separate chips on a motherboard.
```

```qa
7. Is Radeon "the same as RTX" for local LLMs?
---
No. The hardware design is similar (own VRAM, PCIe), but the software differs: ROCm or Vulkan instead of CUDA, and support depends on the exact card, OS and engine. Verify before buying.
```

```qa
8. Why is MLX not a hardware architecture?
---
It is Apple's array framework, software built on Metal. The hardware is Apple silicon with unified memory.
```

```qa
9. When is a bandwidth ceiling not a benchmark?
---
Always. It is arithmetic (bandwidth / bytes read per token) for batch 1 and dense models. Real decode is often 60 to 85% of it, and MoE models and batching change the picture.
```

## Try it yourself

- Run the estimator from the sizing page. Change the bandwidth to your own machine and compare with a `llama-bench` result.
- Size a 32B model at Q4_K_M and Q5_K_M against a 24 GB card.
- Compute the break-even months for a purchase you are considering.
