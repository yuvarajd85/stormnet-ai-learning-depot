# Sizing math

Four questions: does it **fit**, how **fast** can decode go, what happens when memory is **split**, and how long until the **first token**.

## 1. Memory fit

```text
M_total = M_weights + M_KV + M_overhead
```

**Weights**

```text
M_weights (GB) = params (billions) x bits_per_weight / 8
```

- `bits_per_weight` is the *average*, including scales. Q4_K_M is about 4.8, not 4.0.
- **"40B" means 40 billion parameters, not 40 GB.** At FP16 it is about 80 GB; at 4-bit about 20 to 24 GB.

**KV cache**

```text
M_KV = 2 x L x n_kv x d_head x C x s x B
```

| Symbol | Meaning |
|---|---|
| 2 | one tensor for keys, one for values |
| L | layers |
| n_kv | key/value heads (fewer than query heads with GQA) |
| d_head | head dimension |
| C | context length in tokens |
| s | bytes per value (2 for FP16) |
| B | concurrent sequences |

**Overhead:** allow 1 to 3 GB for activations, buffers and the runtime (rule of thumb). A display attached to the GPU also takes some.

## 2. Decode speed ceiling

```text
tok/s <= bandwidth / bytes read per token
```

- **Dense:** bytes read is about the weight file.
- **MoE:** only active experts.
- **Long context:** add the KV bytes read.
- **It is a ceiling.** Plan on roughly 60 to 80% of it (rule of thumb).

## 3. Split across VRAM and system RAM

Times add, not bandwidths:

```text
tok/s <= 1 / ( M_vram / BW_vram + M_ram / BW_ram )
```

- The slow part dominates.
- Splitting layers across GPUs adds capacity but not single-user speed.

## 4. Time to first token

```text
TTFT ~= N_prompt / prefill_tok_s
```

- A 6,000-token RAG prompt at 500 tok/s prefill waits **12 s** before the first word.
- A fast decode number hides this completely. Measure both.

## 5. Break-even for "local is cheaper"

```text
break-even months = hardware cost / (monthly API spend avoided - monthly power and upkeep)
```

## The estimator (runnable)

```python
def weights_gb(params_billion, bits_per_weight):
    return params_billion * bits_per_weight / 8

def kv_cache_gb(layers, kv_heads, head_dim, context, bytes_per_value=2, users=1):
    return 2 * layers * kv_heads * head_dim * context * bytes_per_value * users / 1e9

def decode_ceiling(parts):
    """parts: [(GB read per token, GB/s of the memory holding it), ...]"""
    return 1 / sum(gb / bw for gb, bw in parts)

def fits(memory_gb, params_billion, bits, kv_gb, overhead_gb=2):
    return weights_gb(params_billion, bits) + kv_gb + overhead_gb <= memory_gb

def ttft_s(prompt_tokens, prefill_tok_s):
    return prompt_tokens / prefill_tok_s

kv8 = kv_cache_gb(32, 8, 128, 8192)
kv70 = kv_cache_gb(80, 8, 128, 8192)
print(f"8B  KV 8K x1 : {kv8:.2f} GB")
print(f"8B  KV 32K x1: {kv_cache_gb(32, 8, 128, 32768):.2f} GB")
print(f"8B  KV 8K x16: {kv_cache_gb(32, 8, 128, 8192, users=16):.1f} GB")
print(f"70B KV 8K x1 : {kv70:.2f} GB")
print(f"70B Q4_K_M weights: {weights_gb(70, 4.8):.0f} GB")
print("70B fits 48 GB :", fits(48, 70, 4.8, kv70))
print("70B fits 64 GB :", fits(64, 70, 4.8, kv70))
print(f"M5 Max 42 GB model : {decode_ceiling([(42, 614)]):.1f} tok/s")
print(f"5090 28 GB VRAM + 12 GB DDR5: {decode_ceiling([(28, 1792), (12, 96)]):.1f} tok/s")
print(f"RAM share of weights: {12/40:.0%}, of decode time: {(12/96)/((28/1792)+(12/96)):.0%}")
print(f"2x3090 pipeline, 42 GB: {decode_ceiling([(42, 936)]):.1f} tok/s")
print(f"TTFT 6000 tok @ 500 tok/s: {ttft_s(6000, 500):.0f} s")
```

Output (run with Python 3):

```text
8B  KV 8K x1 : 1.07 GB
8B  KV 32K x1: 4.29 GB
8B  KV 8K x16: 17.2 GB
70B KV 8K x1 : 2.68 GB
70B Q4_K_M weights: 42 GB
70B fits 48 GB : True
70B fits 64 GB : True
M5 Max 42 GB model : 14.6 tok/s
5090 28 GB VRAM + 12 GB DDR5: 7.1 tok/s
RAM share of weights: 30%, of decode time: 89%
2x3090 pipeline, 42 GB: 22.3 tok/s
TTFT 6000 tok @ 500 tok/s: 12 s
```

## Worked results

| Model | Context | Users | FP16 KV cache |
|---|---|---|---|
| Llama 3.1 8B (32 layers, 8 KV heads, 128) | 8K | 1 | 1.07 GB |
| Llama 3.1 8B | 32K | 1 | 4.29 GB |
| Llama 3.1 8B | 8K | 16 | 17.2 GB |
| Llama 3.3 70B (80 layers, 8 KV heads, 128) | 8K | 1 | 2.68 GB |

- **The trap:** the third row. Concurrency can cost more memory than the model.
- **Q4_K_M, 8K, 1 user:** an 8B model totals about 7.4 GB (4.8 + 1.1 + about 1.5), which barely fits an 8 GB card. A 70B model totals about 47 GB (42 + 2.7 + about 2), which fits 64 GB or more of unified memory or a 96 GB card, and is very tight on 2 x 24 GB.
- **Estimate labels:** overhead and the 60 to 80% factor are rules of thumb, not measurements.

## Ceilings and cost across the 128 GB class

```python
hw = [("RTX 5090", 32, 1792), ("RTX PRO 6000", 96, 1792), ("RTX 4090", 24, 1008),
 ("RTX 3090", 24, 936), ("Radeon AI PRO R9700", 32, 640), ("Radeon RX 9070 XT", 16, 640),
 ("Apple M5 Ultra", 512, 1200), ("Apple M5 Max (40-core GPU)", 128, 614),
 ("DGX Spark", 128, 273), ("Ryzen AI Max+ 395", 128, 256)]
print(f"{'hardware':28}{'mem GB':>7}{'BW GB/s':>9}{'20 GB':>8}{'40 GB':>8}")
for n, m, bw in hw:
    c = lambda g: f"{bw/g:.0f}" if g <= m else "no fit"
    print(f"{n:28}{m:>7}{bw:>9}{c(20):>8}{c(40):>8}")

print()
for n, bw, price in [("Apple M5 Max", 614, None), ("DGX Spark", 273, 6950), ("Ryzen AI Halo", 256, 4000)]:
    t = bw / 40
    print(f"{n:16} {t:5.1f} tok/s  ", f"${price/t:,.0f} per tok/s" if price else "price: check apple.com")
```

```text
hardware                     mem GB  BW GB/s   20 GB   40 GB
RTX 5090                         32     1792      90  no fit
RTX PRO 6000                     96     1792      90      45
RTX 4090                         24     1008      50  no fit
RTX 3090                         24      936      47  no fit
Radeon AI PRO R9700              32      640      32  no fit
Radeon RX 9070 XT                16      640  no fit  no fit
Apple M5 Ultra                  512     1200      60      30
Apple M5 Max (40-core GPU)      128      614      31      15
DGX Spark                       128      273      14       7
Ryzen AI Max+ 395               128      256      13       6

Apple M5 Max      15.3 tok/s   price: check apple.com
DGX Spark          6.8 tok/s   $1,018 per tok/s
Ryzen AI Halo      6.4 tok/s   $625 per tok/s
```

- **Read it carefully:** a 100 GB model does not fit a 96 GB GPU cap at all, and on a Spark it fits but at about 2.7 tok/s ceiling. The "128 GB" label matters less than the **fit line**.
- **Cost per tok/s uses ceilings, not measurements, and only prices I could verify.**
