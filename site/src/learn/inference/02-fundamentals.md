# Inference fundamentals

An autoregressive LLM generates text in **two phases**. They stress different parts of the hardware.

```flow
llm-phases
```

## Prefill and decode

| Phase | What happens | Usual limit |
|---|---|---|
| **Prefill** | All prompt tokens are processed in parallel | Compute (matrix-matrix multiplication) |
| **Decode** | One token per step, per sequence | Memory bandwidth |

- **Prefill** produces the first token and fills the KV cache. It decides **time to first token (TTFT)**.
- **Decode** repeats until the answer ends. It decides the **tokens per second** you feel while reading.

## Why decode is bandwidth-bound

- For each new token a dense model reads nearly **all of its weights**.
- At batch size 1 each weight is used about once per token.
- A matrix-vector product on FP16 does about 2 FLOPs per 2 bytes read: roughly **1 FLOP per byte**.
- A modern GPU can do far more than one FLOP in the time it takes to fetch a byte, so it **waits on memory**.
- That is why bandwidth, not compute, sets the decode ceiling.

## Batching

- With B concurrent requests, **one read of the weights serves B tokens**.
- Total throughput rises with B until compute, KV cache bandwidth or memory capacity becomes the limit.
- **Single user:** you are at B = 1, so bandwidth rules.
- **Many users:** batching raises aggregate tok/s, which is why vLLM and SGLang exist (continuous batching).
- Per-user speed usually falls a little as B grows.

## KV cache

- **What:** keys and values stored for every past token, in every layer, so they are not recomputed.
- **Why it matters:** it grows with **context length** and with **concurrent users**.

```flow
llm-kv
```

- **Grouped-query attention (GQA)** uses fewer KV heads than query heads, which shrinks the cache. Llama 3.1 8B and Llama 3.3 70B both use 8 KV heads.
- **Long context** also adds KV reads to each decode step, so speed falls as context grows.
- **KV cache can be quantized** (for example to 8-bit), separately from the weights.

## Dense versus mixture of experts (MoE)

- **Dense:** every weight is read per token.
- **MoE:** only the **active experts** are read per token, so decode can be fast.
- **But all experts must still fit in memory.** That is why an MoE model can decode fast and still need a large machine.

## Where each hardware part matters

| Concern | Limited by |
|---|---|
| Will it load? | Memory capacity |
| Decode tok/s | Memory bandwidth |
| Prefill, TTFT | Compute |
| Concurrent users | Capacity (KV) and bandwidth |
