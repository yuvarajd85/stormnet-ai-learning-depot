# Inference fundamentals

What happens between typing a prompt and getting the next token, and why the hardware cares. This page builds the mental model. The next page, [Building an engine](#/learn/inference/02b-engine-walkthrough), implements the first steps in C++ and CUDA.

## What is inference?

- **Inference** is using a trained model on new input to produce a prediction.
- **For a causal LLM** the prediction is a **score for every possible next token**. You pick one, append it, and run the model again.
- **Training** adjusts the weights from examples and an objective. **Inference** keeps the weights fixed.
- **Loading a model file is only the start.** The file does not execute itself.

```flow
llm-engine-parts
```

*Click a node. Four things make a running model.*

| Part | What it is | Changes when? |
|---|---|---|
| **Architecture** | The blueprint: which operations, in what order, with what shapes | Never, for a model family |
| **Weights** | Learned numbers the operations use (`model.safetensors`) | Only in training |
| **Activations** | Temporary values produced for this prompt as it flows through | Every request |
| **Inference engine** | The program that loads weights, implements the architecture, manages memory and runs the operations | When you swap engines |

- **Predicts a token, not a word.** A token can be a word, part of one, punctuation or a byte piece.
- **The engine can change the numbers** if it changes precision, operation order or sampling. Its job is to run the intended computation correctly and efficiently.

### The chef analogy

```flow
llm-chef
```

- **Training is culinary school:** the chef learns. That learning is the weights.
- **Inference is cooking a meal** from new ingredients with what was learned.
- **The engine is the kitchen:** equipment, space and process. A better kitchen serves more meals, faster, with less waste.
- **Where it breaks down:** the real program follows exact numerical operations. You need the blueprint **and** the weights. A raw weight file cannot run like an executable, and an empty architecture has nothing learned to apply.

## Why an inference engine at all?

Even with the weight file in hand you still need code to:

1. **Read** the tensor metadata and place the weights where computation can use them.
2. **Tokenize:** turn text into the token IDs this model expects.
3. **Run the operations** in the model's exact order, with the right tensor shapes.
4. **Keep intermediate values** and, soon, the attention KV cache in memory.
5. **Choose a next token** and translate its ID back to text.

- **Serving adds more:** latency for one prompt, throughput across prompts, and GPU memory use.
- **That is why the engine matters** even when the model is already trained. llama.cpp, vLLM and the others on the [engines page](#/learn/inference/05-engines) are different answers to these problems.

## The whole trip

```flow
llm-trip
```

```text
text prompt
  -> tokenizer -> token IDs
  -> embedding lookup -> hidden vectors
  -> 16 Transformer layers -> final hidden vector
  -> output scores for vocabulary tokens
  -> choose next token ID -> tokenizer decode -> text
```

*The loop at the bottom is generation: the new token is appended and the trip runs again.*

### The shapes, for Llama 3.2 1B Instruct

| Stage | Shape | Note |
|---|---|---|
| Token IDs | `[T]` | `T` = number of prompt tokens |
| Embeddings | `[T, 2048]` | hidden width 2048 |
| Inside each of 16 layers | `[T, 2048]` | attention then MLP, width preserved |
| Final RMSNorm | `[T, 2048]` | |
| Vocabulary scores (logits) | `[T, 128256]` | 128,256 vocabulary entries |

- **Logits are scores, not words.** Greedy decoding takes the largest with `argmax`. Other strategies may not.
- **Only the last row matters when generating.** The model can compute scores at every prompt position, but an engine applies the final norm and LM head only to the last row, because that row predicts the first response token. It saves a lot of work.
- **Order matters.** RMSNorm, Q/K/V projections, RoPE, masked attention, residual additions and the MLP are **not** interchangeable.

### Inside one decoder layer

```flow
llm-layer
```

- **Sixteen of these** run in sequence. Each has its own weights.
- **Grouped-query attention:** 32 query heads share 8 key/value heads, so each KV head serves 4 query heads. This is what shrinks the KV cache.
- **Residual adds** carry the layer input forward so each block only has to learn a correction.
- **Attention scores** are scaled by `1 / sqrt(64) = 0.125` for 64-wide heads.

## Why C++ and CUDA?

- **Speed, and visibility of the hardware.** C++ handles the host side: file loading, tokenizer, allocations, kernel launches. CUDA expresses numerical work for an NVIDIA GPU. See [Hardware](#/learn/inference/01-hardware) for CUDA versus ROCm.
- **LLM work is mostly matrix multiplication** and other operations over huge arrays, which gives a GPU plenty of parallel work.
- **Not every GPU task beats the CPU.** Moving data between CPU memory and GPU memory costs time, so:
  - Load the large, mostly fixed weights to VRAM **once**.
  - Keep intermediate activations in VRAM between operations.
  - Send only small inputs, such as token IDs, each request.

```flow
llm-hostdev
```

| Term | Meaning |
|---|---|
| **Host** | The CPU and its RAM. Opens files, parses metadata, tokenizes, schedules work |
| **Device** | The GPU and its VRAM. Holds tensors; CUDA kernels do the math |
| **Kernel** | A function launched on the GPU and run by many lightweight threads at once |


## Prefill and decode

An autoregressive LLM generates text in **two phases**. They stress different parts of the hardware.

```flow
llm-phases
```


| Phase | What happens | Usual limit |
|---|---|---|
| **Prefill** | All prompt tokens are processed in parallel | Compute (matrix-matrix multiplication) |
| **Decode** | One token per step, per sequence | Memory bandwidth |

- **Prefill** produces the first token and fills the KV cache. It decides **time to first token (TTFT)**. Each layer keeps its K and V values for every prompt position.
- **Decode** repeats until the answer ends. It decides the **tokens per second** you feel while reading. Each step appends one token and **reuses the cached K and V** instead of recomputing the whole prompt.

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

## Causal masking

- **Rule:** when predicting the next token, a position may use tokens at that position or **earlier**. It must not see later text.
- **During prefill** the mask is applied to the attention scores so the whole prompt can be processed in parallel without leaking the future.
- **RoPE does not do this.** It injects position information; the causal mask handles permission separately.

## Sampling: from scores to a token

- **Greedy:** `argmax` of the logits. Deterministic.
- **Sampling:** temperature, top-k, top-p and similar rules choose among high-scoring tokens. The same prompt can then give different text.
- **The engine's role:** produce the logits faithfully. How you choose from them is a separate, cheap step.

## Where to go next

- **Follow the code, in order:**
  - [Load, embed, normalize, rotate](#/learn/inference/02b-engine-walkthrough): weights, embedding gather, RMSNorm and RoPE kernels.
  - [Projections, attention, feed-forward, first token](#/learn/inference/02c-engine-attention-mlp): Q/K/V with cuBLAS, causal softmax, SwiGLU, the LM head.
  - [Decode, KV cache, batching, paging](#/learn/inference/02d-engine-decode-batching): token-by-token generation and serving many requests.
- **Size a model:** [Sizing math](#/learn/inference/03-sizing).
