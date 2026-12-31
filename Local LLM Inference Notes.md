# Local LLM Inference: Hardware, Math and Tooling

*As of 31 December 2026. Built from handwritten study notes, with errors corrected.*

**Memory capacity decides whether a model runs. Memory bandwidth caps how fast it generates. Compute mostly decides how fast it reads your prompt.**

## Contents

1. [Corrections to the original notes](#1-corrections-to-the-original-notes)
2. [How inference uses the hardware](#2-how-inference-uses-the-hardware)
3. [Memory: will it fit?](#3-memory-will-it-fit)
4. [Speed: how fast will it run?](#4-speed-how-fast-will-it-run)
5. [Quantization](#5-quantization)
6. [Hardware architectures](#6-hardware-architectures)
7. [Inference engines and runners](#7-inference-engines-and-runners)
8. [Fine-tuning](#8-fine-tuning)
9. [Benchmarking](#9-benchmarking)
10. [Choosing hardware](#10-choosing-hardware)
11. [Self-test](#11-self-test)
12. [Sources](#12-sources)

---

## 1. Corrections to the original notes

| Note says | Problem | Correct version |
| --- | --- | --- |
| 40 GB model: RTX 4090 gives 25 tok/s, RTX 5090 gives 44 tok/s | It does not fit in 24 GB or 32 GB | With overflow in system RAM, a 5090 tops out near 7 tok/s |
| "40B model" divided as 40 GB | 40B counts parameters, not bytes | About 80 GB at FP16, 20–24 GB at 4-bit |
| Bandwidth ÷ weights = token speed | Ceiling for single-user decode only | Plan on roughly 60–80% of it (rule of thumb) |
| RTX is nearly 50× faster than Apple | Far too high | 5090 is about 2.9× an M5 Max and 1.5× an M5 Ultra, by bandwidth |
| Apple is "a little slower" | Depends on the chip | M5 Ultra has more bandwidth than an RTX 4090 |
| DGX Spark listed under Intel + Nvidia | Its CPU is Arm | 20-core Arm CPU + Blackwell GPU |
| DGX Spark "NVLink" | NVLink-C2C is the on-package CPU–GPU link | Two Sparks connect over ConnectX-7 |
| VRAM + RAM "share" weights | Layers are split | The slow part dominates |
| MLX "architecture" | MLX is software | Apple's array framework, running on Metal |

---

## 2. How inference uses the hardware

An autoregressive LLM runs in two phases.

| Phase | What happens | Usual limit |
| --- | --- | --- |
| **Prefill** | All prompt tokens are processed in parallel | Compute (matrix multiplication) |
| **Decode** | One token is generated at a time, per sequence | Memory bandwidth |

**Why decode is bandwidth-bound.** For each new token, a dense model reads nearly all its weights from memory. Each weight is used only about once per token at batch size 1, so the processor waits on memory. A matrix–vector product on FP16 weights performs about 2 FLOPs per 2 bytes read, roughly 1 FLOP per byte. A modern GPU can do far more than one FLOP in the time it takes to fetch a byte.

**Why batching helps.** With B concurrent requests, one read of the weights serves B tokens. Total throughput rises with B until compute, KV cache bandwidth or memory capacity becomes the limit.

---

## 3. Memory: will it fit?

$$M_{total} = M_{weights} + M_{KV} + M_{overhead}$$

### Weights

$$M_{weights}\,(\text{GB}) \approx \frac{N_{params}\,(\text{billions}) \times b}{8}$$

where `b` is the average number of bits per weight.

### KV cache

$$M_{KV} = 2 \times L \times n_{kv} \times d_{head} \times C \times s \times B$$

| Symbol | Meaning |
| --- | --- |
| 2 | One tensor for keys, one for values |
| L | Number of layers |
| n_kv | Key/value heads (fewer than query heads with GQA) |
| d_head | Head dimension |
| C | Context length in tokens |
| s | Bytes per value (2 for FP16) |
| B | Concurrent sequences |

| Model | Layers, KV heads, head dim | Context | Users | FP16 KV cache |
| --- | --- | --- | --- | --- |
| Llama 3.1 8B | 32, 8, 128 | 8K | 1 | 1.07 GB |
| Llama 3.1 8B | 32, 8, 128 | 32K | 1 | 4.3 GB |
| Llama 3.1 8B | 32, 8, 128 | 8K | 16 | 17 GB |
| Llama 3.3 70B | 80, 8, 128 | 8K | 1 | 2.7 GB |

The third row is the trap: concurrency can cost more memory than the model itself.

### Overhead

Allow 1–3 GB for activations, buffers and the runtime (rule of thumb). A display attached to the GPU also takes some.

### Worked examples (Q4_K_M, about 4.8 bits, 8K context, 1 user)

| Model | Weights | KV | Overhead | Total | Fits on |
| --- | --- | --- | --- | --- | --- |
| 8B | 4.8 GB | 1.1 GB | ~1.5 GB | ~7.4 GB | 8 GB card, barely |
| 70B | 42 GB | 2.7 GB | ~2 GB | ~47 GB | 64 GB+ unified, 96 GB card; 2 × 24 GB is very tight |

---

## 4. Speed: how fast will it run?

### Decode ceiling

$$T_{decode} \le \frac{BW}{M_{read\ per\ token}}$$

- **Dense model:** read per token is roughly the weight file.
- **Mixture of experts (MoE):** only active experts are read. All experts must still fit.
- **Long context:** KV cache reads add to the bytes per token.

### Split across VRAM and system RAM

Times add, not bandwidths:

$$T \le \left(\frac{M_{VRAM}}{BW_{VRAM}} + \frac{M_{RAM}}{BW_{RAM}}\right)^{-1}$$

A 40 GB model on an RTX 5090, with 28 GB in VRAM and 12 GB in DDR5 at 96 GB/s:

$$T \le \left(\frac{28}{1792} + \frac{12}{96}\right)^{-1} = (0.0156 + 0.125)^{-1} \approx 7.1\ \text{tok/s}$$

The 30% of the model in RAM takes 89% of the time.

### Multiple GPUs

Splitting layers across two cards (pipeline split) adds capacity, but one token still passes through the cards in turn. Do not expect double the single-user speed. A 42 GB model on two RTX 3090s has a ceiling near 936 ÷ 42 = 22 tok/s. Tensor parallelism can raise it, at the cost of communication between cards.

### Prefill and time to first token

$$TTFT \approx \frac{N_{prompt}}{T_{prefill}}$$

Illustration: a 6,000-token RAG prompt at a prefill rate of 500 tok/s waits 12 seconds before the first word. A fast decode number hides this completely.

### Estimator

```python
def weights_gb(params_billion, bits_per_weight):
    return params_billion * bits_per_weight / 8

def kv_cache_gb(layers, kv_heads, head_dim, context,
                bytes_per_value=2, users=1):
    return (2 * layers * kv_heads * head_dim * context
            * bytes_per_value * users) / 1e9

def decode_ceiling(parts):
    """parts: [(GB read per token, GB/s of the memory holding it), ...]"""
    return 1 / sum(gb / bw for gb, bw in parts)

def fits(memory_gb, params_billion, bits, kv_gb, overhead_gb=2):
    return weights_gb(params_billion, bits) + kv_gb + overhead_gb <= memory_gb

kv = kv_cache_gb(80, 8, 128, 8192)            # about 2.7 GB
print(fits(48, 70, 4.8, kv))                  # True, with little to spare
print(decode_ceiling([(42, 614)]))            # about 14.6 tok/s (M5 Max)
print(decode_ceiling([(28, 1792), (12, 96)])) # about 7.1 tok/s (split)
```

---

## 5. Quantization

Quantization stores weights in fewer bits. It saves memory and raises decode speed, and can cost quality.

| Format | Approx. bits per weight | 70B weights | Typical use |
| --- | --- | --- | --- |
| FP16 / BF16 | 16 | 140 GB | Reference quality |
| Q8_0 | 8.5 | 74 GB | Near reference |
| Q6_K | 6.6 | 58 GB | High quality |
| Q5_K_M | 5.7 | 50 GB | Good balance |
| Q4_K_M | 4.8 | 42 GB | Common default |
| Q3_K_M | 3.9 | 34 GB | Noticeable loss is likely |

Bit widths are approximate and vary by model.

| Format family | Main engines |
| --- | --- |
| GGUF | llama.cpp and apps built on it |
| AWQ, GPTQ | vLLM, SGLang |
| EXL3 | ExLlamaV3 |
| MLX quantized | MLX-LM |

- The KV cache can also be quantized (for example to 8-bit), separately from the weights.
- Judge a quant on **your** evaluation set. Perplexity alone will not show tool-calling or extraction failures.
- A smaller model at higher precision can beat a larger one at very low precision. Test both.

---

## 6. Hardware architectures

The real split is **discrete versus unified memory**.

```text
DISCRETE (RTX, Radeon)              UNIFIED (Apple, Strix Halo, DGX Spark)

  GPU compute                         CPU + GPU on one package
       |                                        |
  VRAM  8-32 GB (consumer)            One shared pool, up to 512 GB
  ~450-1,800 GB/s                     ~150 GB/s - 1.2 TB/s
       |
  PCIe ~32-64 GB/s
       |
  CPU + system RAM (DDR5 ~96 GB/s)
```

### Comparison

Ceilings are bandwidth ÷ model size for a dense model. They are not benchmarks.

| Hardware | Memory (GB) | Bandwidth (GB/s) | 20 GB model (tok/s) | 40 GB model (tok/s) |
| --- | --- | --- | --- | --- |
| RTX 5090 | 32 | 1,792 | 90 | does not fit |
| RTX PRO 6000 | 96 | 1,792 | 90 | 45 |
| RTX 4090 | 24 | 1,008 | 50 | does not fit |
| RTX 3090 | 24 | 936 | 47 | does not fit |
| Radeon AI PRO R9700 | 32 | 640 | 32 | does not fit |
| Radeon RX 9070 XT | 16 | 640 | does not fit | does not fit |
| Apple M5 Ultra | 96–512 | 1,200 | 60 | 30 |
| Apple M5 Max (40-core GPU) | 48–128 | 614 | 31 | 15 |
| DGX Spark | 128 | 273 | 14 | 7 |
| Ryzen AI Max+ 395 | up to 128 | 256 | 13 | 6 |

### Nvidia discrete (RTX)

- **Stack:** CUDA.
- **Strength:** high bandwidth and the widest engine and fine-tuning support.
- **Weakness:** limited VRAM per card.

### AMD discrete (Radeon)

- **Stack:** ROCm; llama.cpp can also use Vulkan.
- **Reality check:** it is not the "same as RTX". Confirm your engine, quant format and exact card are supported before buying.

### Apple silicon

- **Stack:** Metal, with MLX or llama.cpp.
- **Strength:** large unified memory, high bandwidth on Max and Ultra.
- **Weakness:** CUDA-only libraries do not run. Check long-prompt speed.

### DGX Spark (GB10)

- 20-core Arm CPU, Blackwell GPU, 128 GB unified LPDDR5x at 273 GB/s.
- ConnectX-7 networking for linking units.
- **Buy it for** capacity and a CUDA development box, not for decode speed.
- Listed at $6,950 for 128 GB in December 2026.

### AMD unified (missing from the original notes)

- Ryzen AI Max (Strix Halo) puts CPU and a Radeon GPU on one shared pool.
- Slow decode, but a comparatively cheap route to large memory on x86.

---

## 7. Inference engines and runners

An **engine** executes the model. A **runner** wraps an engine with downloads, an API and a UI.

| Engine | Use it for | Notes |
| --- | --- | --- |
| llama.cpp | One user; most hardware; VRAM + RAM split | GGUF |
| MLX-LM | Apple silicon | Apple only |
| ExLlamaV3 | Fast quantized inference on Nvidia cards | Replaces the archived ExLlamaV2 |
| vLLM | Many concurrent users | Continuous batching, paged KV cache, OpenAI-compatible API |
| SGLang | Agents, structured output, shared prefixes | Alternative to vLLM |
| TensorRT-LLM | Maximum throughput on Nvidia data center GPUs | More setup effort |

| Runner / front end | Built on | Notes |
| --- | --- | --- |
| Ollama | llama.cpp; MLX on Macs | Simple CLI and local API |
| LM Studio | llama.cpp; MLX on Macs | Desktop GUI |
| Jan | llama.cpp; MLX on Macs | Desktop app |
| KoboldCpp | llama.cpp | Single-binary app |
| GPT4All | llama.cpp | Looks dormant; skip for new work |

### Starter commands

```bash
# llama.cpp: OpenAI-compatible server, all layers on the GPU
llama-server -m model.gguf -ngl 99 -c 8192

# vLLM
vllm serve <model-id> --max-model-len 8192

# MLX-LM (Apple silicon)
mlx_lm.generate --model <model-id> --prompt "Explain KV cache" --max-tokens 200

# Ollama, printing timing stats
ollama run <model> --verbose
```

---

## 8. Fine-tuning

Training needs far more memory than inference: gradients, optimizer state and activations come on top of the weights. LoRA trains small adapter matrices and freezes the base:

$$W' = W + \frac{\alpha}{r}BA,\qquad A \in \mathbb{R}^{r \times d_{in}},\ B \in \mathbb{R}^{d_{out} \times r}$$

That is r(d_in + d_out) trainable parameters per layer instead of d_in × d_out. QLoRA adds a 4-bit quantized frozen base.

| Tool | Best for |
| --- | --- |
| Unsloth | Memory-efficient LoRA/QLoRA; good first choice on one GPU |
| Axolotl | Config-file driven runs, including multi-GPU |
| PEFT + TRL | Full control in code |
| LLaMA-Factory | CLI and web UI across many model families |
| MLX-LM | LoRA on Apple silicon |

LM Studio runs models. It is not a training tool.

A minimal QLoRA setup (a sketch, not run here):

```python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)
model = AutoModelForCausalLM.from_pretrained(
    "<model-id>", quantization_config=bnb, device_map="auto"
)
model = prepare_model_for_kbit_training(model)
model = get_peft_model(model, LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules="all-linear", task_type="CAUSAL_LM",
))
model.print_trainable_parameters()
```

---

## 9. Benchmarking

Do not buy or recommend hardware from a formula alone.

**Record separately:**

- Prefill tok/s
- Decode tok/s
- Time to first token
- Peak memory
- Aggregate tok/s and p95 latency at your expected concurrency

**Control:** model, quant, engine version, context length, prompt length, output length and power limit.

```bash
llama-bench -m model.gguf -p 512,4096 -n 128
```

**Diagnose a large gap from the ceiling:**

| Symptom | Check |
| --- | --- |
| Decode far below ceiling | Are layers or KV cache spilling to CPU? |
| Slow first token | Prompt length and prefill rate |
| Speed falls over time | Thermal or power throttling |
| Out of memory under load | KV cache × concurrency |

---

## 10. Choosing hardware

Decide the model, quant, context length and user count **before** looking at hardware.

| If you need | Start with | Trade-off |
| --- | --- | --- |
| Fast single-user chat, up to about 30B | One 24–32 GB RTX card | Hard capacity wall |
| Large MoE models, one user | Mac Studio (M5 Max or Ultra) | No CUDA |
| CUDA development on big models | DGX Spark | Slow decode |
| Cheapest large memory on x86 | Ryzen AI Max | Slow decode, less mature software |
| Many concurrent users | vLLM or SGLang on data center GPUs or RTX PRO 6000 | Cost and operations |

**Challenge your reason for going local.** Good ones: data must not leave the machine, offline use, steady high utilization, or learning the stack. "It will be cheaper" is a claim to calculate:

$$\text{break-even months} = \frac{\text{hardware cost}}{\text{monthly API or cloud spend avoided} - \text{monthly power and upkeep}}$$

One December 2026 guide lists the RTX 5090 at $6,999–$8,999. Check live prices, and rent before you buy.

---

## 11. Self-test

1. Why does a 40 GB model run at 7 tok/s on a 5090 when the card's ceiling looks like 45?
2. What happens to KV cache memory if you double both context and users?
3. Why can an MoE model be fast to decode but still need a large machine?
4. Why does pipeline-splitting across two GPUs not double single-user speed?
5. Which number would you check first for a slow RAG app: prefill or decode?

<details>
<summary>Answers</summary>

1. It does not fit, and time spent reading from system RAM dominates.
2. It grows 4×.
3. Only active experts are read per token, but all must be stored.
4. Each token still passes through the cards one after the other.
5. Prefill, because RAG prompts are long. Measure both.

</details>

---

## 12. Sources

- [NVIDIA DGX Spark specifications](https://www.nvidia.com/en-us/products/workstations/dgx-spark/)
- [DGX Spark price](https://physicalailab.io/en/nvidia-dgx-spark-price-specs-buy/)
- [Apple Mac Studio tech specs](https://support.apple.com/en-us/128107)
- [GPU memory and bandwidth table](https://vdf.ai/blog/best-gpu-for-local-llm/)
- [Strix Halo memory bandwidth](https://www.tomshardware.com/pc-components/cpus/amds-beastly-strix-halo-ryzen-ai-max-debuts-with-radical-new-memory-tech-to-feed-rdna-3-5-graphics-and-zen-5-cpu-cores)
- [RTX 50-series prices](https://www.compute-market.com/blog/best-local-llm-rtx-50-series-2026)
- [ExLlamaV2 archive notice](https://cdn.jsdelivr.net/gh/turboderp-org/exllamav2@master/README.md)
- [What Ollama, LM Studio and Jan run on](https://www.eesel.ai/blog/llama-cpp-alternatives)
- [GPT4All maintenance status](https://ideaproof.io/open-source/project/gpt4all)

Formulas, quantization bit widths, rules of thumb and command examples are general engineering knowledge, not taken from these pages.
