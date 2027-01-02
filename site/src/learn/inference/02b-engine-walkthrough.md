# Building an engine: load, embed, normalize, rotate

A worked path through the first four steps of a small inference engine written in C++ and CUDA. It targets **one model**, Llama 3.2 1B Instruct, so shapes are fixed and the code stays readable. It is a teaching engine, not a vLLM replacement.

- **Read it as a map.** Each section is one milestone: load the weights, gather embeddings, normalize, rotate Q and K.
- **Concepts first** are on [Inference fundamentals](#/learn/inference/02-fundamentals).
- **CUDA snippets** below come from the author's notes. They were not compiled here; the arithmetic around them was, in the script at the end.
- **Later milestones** continue on [projections, attention, feed-forward](#/learn/inference/02c-engine-attention-mlp) and [decode, KV cache, batching](#/learn/inference/02d-engine-decode-batching).

```flow
llm-layer
```

*The decoder layer every milestone is heading toward. Steps 1 (RMSNorm) and 3 (RoPE) are written here.*

## Milestone 1: load the weights

### The model in numbers

| Setting | Value |
|---|---|
| Hidden size | 2048 |
| Layers | 16 |
| Query heads / KV heads | 32 / 8, head size 64 |
| MLP width | 8192 |
| Vocabulary | 128,256 |
| RMSNorm epsilon | 1e-5 |
| RoPE theta | 500,000 |
| Stored dtype | BF16 |
| Tied embeddings | **true**, per the model's `config.json` |

- **Tied embeddings matter for a loader.** When `tie_word_embeddings` is true, the output layer (`lm_head`) reuses the embedding table. The printed architecture still shows an `lm_head` linear layer, but the file may hold **no separate `lm_head.weight`**. Print the header and check before you look for one. *(Config values read from a public mirror of the model's `config.json`; confirm against the file you download.)*
- **The architecture tells you** the operations, shapes and types. **It does not tell you** the order of operations, or the dtype. For the dtype, read the model card or config: BF16.

### What a BF16 number is

| Format | Sign | Exponent | Fraction | Max magnitude |
|---|---|---|---|---|
| FP32 | 1 | 8 | 23 | about 3.4 x 10^38 |
| BF16 | 1 | 8 | 7 | about 3.4 x 10^38 |

- **Same exponent width** means the same range. BF16 has fewer fraction bits, so it represents fewer distinct values and rounds more coarsely.
- **Half the memory** of FP32 for weights.
- **Engines often compute in FP32** for reductions and arithmetic, then round the stored result back to BF16. The kernels below do exactly that.

### The SafeTensors file

```flow
llm-safetensors
```

- **Header size:** 8 bytes, an unsigned 64-bit little-endian integer.
- **JSON header:** one key per tensor name. Each value has:
  - `dtype`: the stored data type
  - `shape`: the dimensions
  - `data_offsets`: `[start, end)` of that tensor's bytes, relative to the start of the data section
- **Tensor data:** the raw bytes, back to back.
- **Tensor names** are worth printing once. Each of the 16 layers has **9 tensors**: `q_proj`, `k_proj`, `v_proj`, `o_proj`, `gate_proj`, `up_proj`, `down_proj` and two RMSNorm weights.

### The loading steps

```flow
llm-load
```

| Step | Detail |
|---|---|
| **Open** | `std::ifstream` with `ios::binary`, so no byte is translated. Text mode can rewrite line endings and corrupt offsets |
| **Header size** | `.read(&size, 8)` into a `uint64_t` |
| **JSON text** | `.read` that many bytes into a `std::string` pre-sized with `\0`. The file pointer is already at the header start |
| **Parse** | `json::parse`. Loop the header with a structured binding. Take `data_offsets[0]` into an `unordered_map<string, uint64_t>` and track the **max end offset** |
| **Tensor data** | One `.read` of `max_offset` bytes into a `vector<char>` |
| **To the GPU** | `cudaMalloc` one block, then `cudaMemcpy` host to device |
| **Pointers** | `base + offset` for each tensor, stored in a struct |

- **Why read the header at all:** you cannot keep reading the file during inference (far too slow). You need sizes and offsets to copy everything once, and names to find tensors later.
- **Why the max offset:** the header size is known, but the size of the raw weights is not until you have seen every tensor's end.
- **Pass the weights struct by reference** into the loader, because the rest of the program needs it.

### Hashmap versus struct

| Approach | Cost in the hot loop | Verdict |
|---|---|---|
| Hashmap of name to pointer | Build a string, hash it, look it up, **for every tensor in every layer in every step** | Fine for loading, slow for inference |
| Struct with typed pointers and 16-element arrays | One array index | Do the work once at load time |

- **Why a struct is safe here:** the engine targets one architecture, and the header was printed to learn the names.
- **Trade-off:** this loader does not infer a generic architecture from a checkpoint.

### Host memory and device memory

- **Host:** DRAM next to the CPU, plus small, fast on-chip cache.
- **Device:** VRAM on the GPU, plus small, fast on-chip memory.
- **The GPU cannot read host DRAM directly** in this model of the program, so data is copied: CPU DRAM to GPU VRAM.
- **On the CPU** you compute the element count and multiply by the element size to get bytes.
- **On the GPU** you `cudaMalloc` space and `cudaMemcpy` into it. The pattern mirrors `malloc` and `memcpy` in C.

```flow
llm-hostdev
```

## Milestone 2: embedding gather

- **Goal:** turn token IDs into the activation vectors the layers need.
- **Token IDs are labels, not magnitudes.** ID 9906 is not "close to" 9907 in any useful sense. Use the ID as an **address** into the embedding table.
- **The table:** `[128256, 2048]` BF16. One row per token. The values were learned in training, so inference just **selects rows**.

```text
token IDs = [2, 0]

embedding table              activations after the gather
row 0: [0.1 0.2 0.3 0.4]     row 0: [0.9 1.0 1.1 1.2]   <- table row 2
row 1: [0.5 0.6 0.7 0.8]     row 1: [0.1 0.2 0.3 0.4]   <- table row 0
row 2: [0.9 1.0 1.1 1.2]
```

- **No multiplication.** That is why it is called a lookup or **gather**.
- **Shapes:** IDs `[T]`, table `[128256, 2048]`, activations `[T, 2048]`.
- **Where the table lives:** it was copied to the GPU once at startup. `weights.embed_tokens = base + offsets["model.embed_tokens.weight"]`. Never copy it per prompt.

### Host setup (prefill)

```cpp
int *token_id_gpu = nullptr;
cudaMalloc(&token_id_gpu, token_ids.size() * sizeof(int));
cudaMemcpy(token_id_gpu, token_ids.data(),
           token_ids.size() * sizeof(int), cudaMemcpyHostToDevice);

__nv_bfloat16 *activations_gpu;
cudaMalloc(&activations_gpu, token_ids.size() * 2048 * sizeof(__nv_bfloat16));

launchEmbeddingGather(token_id_gpu, weights.embed_tokens,
                      activations_gpu, token_count);
```

- **Cheap copy:** a prompt's IDs are a few integers. The weights are gigabytes.
- **Weights versus activations:** the table holds fixed learned weights. The activation buffer holds prompt-dependent working values and changes every prompt.
- **Current engine:** later versions keep shared scratch buffers instead of allocating per call. The kernel is the same.

### What a kernel is

- A normal C++ function runs on the CPU as one instruction stream.
- A **CUDA kernel** is launched once and run by **many threads** at the same time, each on a small independent piece of work.
- **Embedding gather is an ideal first kernel:** every output value is independent. One thread per output value, no coordination. This is called *embarrassingly parallel*.

```flow
llm-gather
```

### The kernel

```cpp
__global__ void embeddingGatherKernel(const __nv_bfloat16 *embed_tokens,
                                      __nv_bfloat16 *activations_gpu,
                                      const int *token_id_gpu,
                                      int token_count)
{
    const int index = blockIdx.x * blockDim.x + threadIdx.x;   // unique per thread
    const int total_values = token_count * 2048;
    if (index >= total_values) return;                         // extra threads exit

    int token_position = index / 2048;                         // row in the prompt
    const int hidden_index = index % 2048;                     // column
    const int token_id = token_id_gpu[token_position];         // which table row
    activations_gpu[index] = embed_tokens[token_id * 2048 + hidden_index];
}
```

| Piece | Meaning |
|---|---|
| `__global__` | Launched from the host, runs on the GPU |
| `threadIdx.x`, `blockIdx.x`, `blockDim.x` | Position in the block, position of the block in the grid, threads per block |
| `index` | The flattened position this thread owns |
| bounds check | The launcher rounds blocks up, so the last block can contain threads with nothing to do. Without the check they would read or write past the buffer |
| `token_position` versus `token_id` | Position is where the token sits in the prompt. ID is which vocabulary row to fetch |

- **Flatten and unflatten:** memory is flat. Division gives the row, modulo gives the column. Index 4099 is position 2, column 3.
- **Hard-coded 2048:** right for this model. A general engine reads it from the config.

### The launcher

```cpp
const int threads_per_block = 256;
const int blocks = (total_values + threads_per_block - 1) / threads_per_block;
embeddingGatherKernel<<<blocks, threads_per_block>>>(embed_tokens, activations_gpu,
                                                     token_id_gpu, token_count);
```

- **Ceiling division:** 2,050 values need 9 blocks, launching 2,304 threads, 254 of them idle. The bounds check covers them.
- **256 is a normal starting block size,** not a magic one. Tune later. Correctness and a clear mapping first.
- **Launches are asynchronous.** `cudaGetLastError()` reports whether the launch was accepted. A later `cudaDeviceSynchronize()` waits and can surface an execution error.
- **Why a separate launcher:** `main` can say "run the gather" without the CUDA details, launch geometry stays beside its kernel, and streams or tuning can change later.

### Why it runs well

- **Almost no math:** one BF16 read and one BF16 write per value. It is a memory-movement kernel.
- **Coalesced access:** adjacent threads read adjacent values of one row. Because 256 divides 2048, a block stays inside one row. The hardware combines those reads into few memory transactions.
- **What it does not do:** the same token gets the same raw row wherever it appears. Context comes later, from attention.

## Milestone 3: RMSNorm

- **Where:** first operation inside each layer (and again before the MLP, and once at the end). It runs **independently for each token's vector**, so input and output are both `[T, 2048]`.
- **It does not** look up IDs or copy the table.

### The formula

```text
mean_square = (x[0]^2 + x[1]^2 + ... + x[D-1]^2) / D
inverse_rms = 1 / sqrt(mean_square + eps)
y[j]        = x[j] * inverse_rms * g[j]          D = 2048, eps = 1e-5
```

- **What becomes 1:** the vector's **root mean square**, before the learned scale. Individual values can still be above 1. It does not subtract the mean.
- **`g`:** one learned weight per column, the same for every token in this layer. Each layer has its own `input_layernorm` and `post_attention_layernorm` weights, plus a final norm.
- **`eps`:** prevents division by zero.
- **Example** with `x = [1, 2, 3, 4, 5]` and `g` all 1: mean square 11, RMS 3.3166, output about `[0.302, 0.603, 0.905, 1.206, 1.508]`.
- **Direction:** dividing by one scalar keeps direction. A different learned `g[j]` per column can change it. Read RMSNorm from the formula, not from an analogy.

| | LayerNorm | RMSNorm |
|---|---|---|
| Subtracts the mean | yes | no |
| Needs | sum and sum of squares | **sum of squares** |
| Learned scale | yes | yes |

- **Why normalize:** deep stacks of layers benefit from each projection seeing a controlled input scale. Implement it because Llama expects it.

### The parallelism problem

- Every output needs the sum of **all 2048 squares** for its token, so threads must cooperate. Embedding gather needed no cooperation.
- **Mapping:** one **block per token**, 1,024 threads per block, each thread handling **two** values.

```cpp
rmsNormKernel<<<token_count, 1024>>>(input, output, norm_weights);
```

```flow
llm-rmsnorm
```

### The kernel, step by step

```cpp
const int tid  = threadIdx.x;
const int base = blockIdx.x * 2048;
const float x0 = __bfloat162float(input[base + tid]);
const float x1 = __bfloat162float(input[base + tid + 1024]);

__shared__ float partial[1024];
partial[tid] = x0 * x0 + x1 * x1;
__syncthreads();

for (int i = blockDim.x / 2; i > 0; i >>= 1) {
    if (tid < i) partial[tid] += partial[tid + i];
    __syncthreads();
}

if (tid == 0) partial[0] = rsqrtf(partial[0] / 2048.0f + 1.0e-5f);
__syncthreads();

const float inverse_rms = partial[0];
output[base + tid]        = __float2bfloat16(x0 * inverse_rms * __bfloat162float(norm_weights[tid]));
output[base + tid + 1024] = __float2bfloat16(x1 * inverse_rms * __bfloat162float(norm_weights[tid + 1024]));
```

| Step | What it does |
|---|---|
| Two loads | Thread `tid` reads columns `tid` and `tid + 1024` of its token |
| `__shared__` | Memory visible to every thread in the block |
| FP32 partials | Convert BF16 to FP32 so the sum loses less precision |
| `__syncthreads()` | Block-wide **barrier**: all threads finish writing before anyone reads a neighbor. Threads continue afterward; it is not a join |
| Tree reduction | Halve the number of live sums each round: 512, 256, ... 1. **Ten rounds**, not 1,023 serial additions |
| Barrier in every round | Otherwise thread 0 could read `partial[256]` before it was updated |
| Thread 0 | Compute `rsqrtf` (1 / sqrt) once for the token |
| All threads | Multiply by `inverse_rms` and the learned weight, write BF16 |

- **Tree reduction picture:** with eight numbers: four pair-adds, then two, then one. Three rounds instead of seven serial steps.
- **Errors:** `launchRmsNorm` returns `cudaGetLastError()`, which catches launch problems. Execution errors appear at a later synchronize.
- **Assumption:** 1,024 threads per block is the usual hardware maximum. Check your device.

## Milestone 4: RoPE (rotary position embedding)

- **Problem:** an embedding row is the same wherever a token occurs, but order matters. Attention needs position information.
- **Idea:** **rotate** the query and key vectors by an angle that depends on position.
- **Which vectors:** the **Q and K activations** produced by the projections, not the learned weights. **V is not rotated.**

```text
hidden states -> RMSNorm -> Q, K, V projections
              -> rotate Q and K with RoPE (V untouched)
              -> Q.K scores -> causal mask -> softmax -> weights x V
```

### The two-number picture

Position `p` gives a pair `(x0, x1)` the angle `p * omega`. Ordinary 2D rotation:

```text
x0' = x0 * cos(p*omega) - x1 * sin(p*omega)
x1' = x0 * sin(p*omega) + x1 * cos(p*omega)
```

- **Position 0** has angle 0, so nothing changes. Positions are **zero-based**.
- **Each pair has its own frequency** `omega`.

### Why the dot product sees relative distance

```text
(R(m*w) q) . (R(n*w) k) = q^T R(m*w)^T R(n*w) k = q^T R((n - m)*w) k
```

- `R(a)^T = R(-a)`, so the score depends on the **offset** `n - m`, even though each vector was rotated by its **absolute** position.
- **Worked numbers:** `q = (2, 1)` at position 2, `k = (3, 4)` at position 5, `omega = 0.1`. Rotated: `q' = (1.7615, 1.3774)`, `k' = (0.7150, 4.9486)`, dot 8.0758. Shift both positions by the same amount and the dot is unchanged (the script below checks this).
- **That 8.0758 is one pair's contribution.** A full head sums all 32 pairs, divides by `sqrt(64)`, applies the causal mask, then softmax.
- **RoPE does not replace the causal mask.** Note the example compares a query at 2 with a key at 5, which a causal model would mask as the future.

### A real head: 32 pairs, half split

```text
head = [q0 q1 ... q31 | q32 q33 ... q63]
pairs: (q0,q32) (q1,q33) ... (q31,q63)
```

- **Not adjacent pairs.** Llama's layout pairs index `i` with `i + 32`. The kernel uses `second_index = first_index + head_size / 2`.
- **Results go back to the same two slots.** Tiny check: head `[2, 5, 3, 7]` at position 3 with frequencies 0.1 and 0.01 becomes `[1.024, 4.788, 3.457, 7.147]`.

```flow
llm-rope
```

### The real frequencies

```text
omega_i = 1 / (theta ^ (2i / head_size))        theta = 500000, head_size = 64, i = 0..31
angle(position, i) = position * omega_i
wavelength = 2*pi / omega                        (in token positions)
```

- **Pair 0** has omega 1 and turns fast. **Pair 31** is about 3 x 10^-6 and barely turns.
- **Large frequency, short wavelength.** The 0.1 and 0.01 in the examples are for learning the math, not this model's values.

### Llama 3 frequency scaling

```flow
llm-ropescale
```

| Original wavelength | Scaled frequency | Pairs here |
|---|---|---|
| under 2048 | unchanged | 0 to 14 |
| 2048 to 8192 | blend: `(1 - s) * omega/32 + s * omega`, `s = (8192/wavelength - 1) / 3` | 15 to 17 |
| over 8192 | `omega / 32` | 18 to 31 |

- **Values join smoothly** at both boundaries (`s = 1` at 2048, `s = 0` at 8192).
- **It is model configuration,** not part of RoPE in general. The config's values: factor 32, low factor 1, high factor 4, original context 8192.
- **Table size:** this engine builds tables for 2,048 positions. A long-context formula does not by itself make it support long prompts.

### Precomputed tables

- **Why:** the same position and pair are reused across heads and layers. Compute `cos` and `sin` once on the CPU.
- **Shape:** `[max_positions, 32]`, FP32, copied to the GPU once.
- **Caller's job:** position IDs must be in range. The launcher checks pointers and shapes, not every position ID.

### The kernel, from one thread's view

- **One thread owns one pair,** writes two BF16 values in place, and never needs a barrier.
- **`projection_size` is not `head_size`:** it is a token's whole Q or K width. Q is 32 x 64 = 2048 (1,024 pairs per token). K is 8 x 64 = 512 (256 pairs).

```cpp
const int work_index = blockIdx.x * blockDim.x + threadIdx.x;
const int pairs_per_head  = head_size / 2;
const int pairs_per_token = projection_size / 2;
if (work_index >= token_count * pairs_per_token) return;

const int token_index   = work_index / pairs_per_token;
const int pair_in_token = work_index % pairs_per_token;
const int head_index    = pair_in_token / pairs_per_head;
const int pair_index    = pair_in_token % pairs_per_head;

const int first_index  = token_index * projection_size + head_index * head_size + pair_index;
const int second_index = first_index + pairs_per_head;

const int position    = position_ids[token_index];
const int table_index = position * pairs_per_head + pair_index;
const float c = cos_table[table_index], s = sin_table[table_index];

const float x0 = __bfloat162float(input[first_index]);
const float x1 = __bfloat162float(input[second_index]);
input[first_index]  = __float2bfloat16(x0 * c - x1 * s);
input[second_index] = __float2bfloat16(x0 * s + x1 * c);
```

- **Example:** `work_index = 33` on Q is token 0, head 1, pair 1, rotating columns 65 and 97.
- **FP32 in the middle,** BF16 at the ends, as in RMSNorm.
- **Apply it to the Q and K projection outputs,** never to the normalized hidden states.
- **Decode:** the same kernel runs with each sequence's **absolute** position in the cache.

## Check the arithmetic (runnable)

This script reproduces the numbers above: a SafeTensors header round trip, parameter counts, the gather's index math, the RMSNorm tree reduction, the RoPE examples, and the frequency regimes. It needs only Python. It does not test CUDA code.

```python
import math
import struct

# ---- SafeTensors header: build a tiny file in memory and parse it the way the loader does
import json
header = {"a": {"dtype": "BF16", "shape": [2, 3], "data_offsets": [0, 12]},
          "b": {"dtype": "BF16", "shape": [4], "data_offsets": [12, 20]}}
raw = json.dumps(header).encode()
blob = struct.pack("<Q", len(raw)) + raw + bytes(20)
(hsize,) = struct.unpack("<Q", blob[:8])
parsed = json.loads(blob[8:8 + hsize])
offsets = {k: v["data_offsets"][0] for k, v in parsed.items()}
max_offset = max(v["data_offsets"][1] for v in parsed.values())
print("header bytes:", hsize, "| start offsets:", offsets, "| tensor data bytes:", max_offset)
print("tensor data begins at byte", 8 + hsize, "and the file is", len(blob), "bytes")

# ---- Llama 3.2 1B shapes
D, L, HEADS, KV, HD, FFN, V = 2048, 16, 32, 8, 64, 8192, 128256
per_layer = D * D + D * (KV * HD) * 2 + D * D + 3 * D * FFN + 2 * D
total = V * D + L * per_layer + D
print(f"tensors per layer: 9 | params per layer: {per_layer:,} | total (tied head): {total:,}")
print(f"bf16 size: {total * 2 / 1e9:.2f} GB | untied head would add {V * D:,} params")
print("Q heads per KV head:", HEADS // KV, "| attention scale 1/sqrt(64) =", 1 / math.sqrt(HD))

# ---- embedding gather: flat thread index -> (position, column) -> table row
tokens = [9906, 0, 128255]
T = len(tokens)
for index in (0, 2047, 2048, 4099):
    pos, col = divmod(index, D)
    print(f"index {index:>5}: position {pos}, hidden {col}, reads table[{tokens[pos]}*{D}+{col}] = flat {tokens[pos] * D + col}")
total_values = T * D
threads_per_block = 256
blocks = (2050 + threads_per_block - 1) // threads_per_block
print("ceil-div example: blocks", blocks, "threads", blocks * threads_per_block, "extra", blocks * threads_per_block - 2050)

# ---- RMSNorm: direct formula vs the kernel's 1024-thread tree reduction
x = [1, 2, 3, 4, 5]
ms = sum(v * v for v in x) / len(x)
print("rms example:", [round(v / math.sqrt(ms), 3) for v in x], "| sqrt(mean square) =", round(math.sqrt(ms), 4))

import random
random.seed(0)
vec = [random.uniform(-3, 3) for _ in range(D)]
partial = [vec[t] ** 2 + vec[t + 1024] ** 2 for t in range(1024)]
i, rounds = 512, 0
while i > 0:
    for t in range(i):
        partial[t] += partial[t + i]
    i //= 2
    rounds += 1
direct = sum(v * v for v in vec)
print("tree reduction rounds:", rounds, "| matches direct sum:", math.isclose(partial[0], direct, rel_tol=1e-12))
inv = 1 / math.sqrt(direct / D + 1e-5)
print("rms after scaling (weights = 1):", round(math.sqrt(sum((v * inv) ** 2 for v in vec) / D), 6))

# ---- RoPE: worked examples
def rot(a, b, ang):
    return a * math.cos(ang) - b * math.sin(ang), a * math.sin(ang) + b * math.cos(ang)

q = rot(2, 1, 2 * 0.1)
k = rot(3, 4, 5 * 0.1)
print("q' =", tuple(round(v, 4) for v in q), "k' =", tuple(round(v, 4) for v in k), "dot =", round(q[0] * k[0] + q[1] * k[1], 4))
# relative-position property: shifting both positions leaves the dot product unchanged
def dot_at(m, n, w=0.1):
    a, b = rot(2, 1, m * w), rot(3, 4, n * w)
    return a[0] * b[0] + a[1] * b[1]
print("dot(2,5) =", round(dot_at(2, 5), 6), "| dot(7,10) =", round(dot_at(7, 10), 6), "(same offset 3)")

p0 = rot(2, 3, 3 * 0.1)
p1 = rot(5, 7, 3 * 0.01)
print("half-split head [2,5,3,7] at position 3 ->", [round(v, 3) for v in (p0[0], p1[0], p0[1], p1[1])])

# ---- RoPE: which thread owns which pair (Q projection = 2048 wide)
proj, head_size = 2048, 64
pairs_per_head, pairs_per_token = head_size // 2, proj // 2
work = 33
tok, pit = divmod(work, pairs_per_token)
head, pair = divmod(pit, pairs_per_head)
base = tok * proj + head * head_size
print(f"work_index {work}: token {tok}, head {head}, pair {pair} -> columns {base + pair} and {base + pair + pairs_per_head}")
print("pairs per token: Q", proj // 2, "K", 512 // 2)

# ---- RoPE frequencies with Llama 3 scaling
theta, factor, low, high, orig = 500000.0, 32.0, 1.0, 4.0, 8192
low_wl, high_wl = orig / low, orig / high
regimes = {"unchanged": [], "blended": [], "divided by 32": []}
scaled = []
for i in range(32):
    w = 1 / theta ** (2 * i / head_size)
    wl = 2 * math.pi / w
    if wl < high_wl:
        w2, r = w, "unchanged"
    elif wl > low_wl:
        w2, r = w / factor, "divided by 32"
    else:
        s = (orig / wl - low) / (high - low)
        w2, r = (1 - s) * w / factor + s * w, "blended"
    regimes[r].append(i)
    scaled.append(w2)
print("pair 0: omega", 1.0, "| pair 31: omega", f"{1 / theta ** (62 / 64):.3e}")
for r, idx in regimes.items():
    print(f"  {r:<14} pairs {idx[0]}..{idx[-1]} ({len(idx)})" if idx else f"  {r}: none")
print("angle at position 2047 for pair 0 and pair 31:", f"{2047 * scaled[0]:.1f}", f"{2047 * scaled[31]:.4f}")
```

```text
header bytes: 130 | start offsets: {'a': 0, 'b': 12} | tensor data bytes: 20
tensor data begins at byte 138 and the file is 158 bytes
tensors per layer: 9 | params per layer: 60,821,504 | total (tied head): 1,235,814,400
bf16 size: 2.47 GB | untied head would add 262,668,288 params
Q heads per KV head: 4 | attention scale 1/sqrt(64) = 0.125
index     0: position 0, hidden 0, reads table[9906*2048+0] = flat 20287488
index  2047: position 0, hidden 2047, reads table[9906*2048+2047] = flat 20289535
index  2048: position 1, hidden 0, reads table[0*2048+0] = flat 0
index  4099: position 2, hidden 3, reads table[128255*2048+3] = flat 262666243
ceil-div example: blocks 9 threads 2304 extra 254
rms example: [0.302, 0.603, 0.905, 1.206, 1.508] | sqrt(mean square) = 3.3166
tree reduction rounds: 10 | matches direct sum: True
rms after scaling (weights = 1): 0.999998
q' = (1.7615, 1.3774) k' = (0.715, 4.9486) dot = 8.0758
dot(2,5) = 8.075764 | dot(7,10) = 8.075764 (same offset 3)
half-split head [2,5,3,7] at position 3 -> [1.024, 4.788, 3.457, 7.147]
work_index 33: token 0, head 1, pair 1 -> columns 65 and 97
pairs per token: Q 1024 K 256
pair 0: omega 1.0 | pair 31: omega 3.014e-06
  unchanged      pairs 0..14 (15)
  blended        pairs 15..17 (3)
  divided by 32  pairs 18..31 (14)
angle at position 2047 for pair 0 and pair 31: 2047.0 0.0002
```

- **Parameters:** 1,235,814,400 with tied embeddings, about 2.47 GB in BF16. An untied head would add 262,668,288.
- **Tree reduction:** 10 rounds, equal to the direct sum.
- **RoPE:** the dot product is the same at positions (2, 5) and (7, 10).
- **Frequency regimes:** 15, 3 and 14 pairs.

## Recap

```text
Tokenizer creates IDs.
IDs are addresses. Embedding gather selects one learned 2048-value row per ID.
RMSNorm: one block per token, shared-memory tree reduction, inverse RMS times a learned scale.
RoPE: one thread per pair, half-split pairs, cos/sin tables, applied to Q and K only.
Weights load once to the GPU; only small inputs cross the link per request.
```

- **Next:** [projections, attention, feed-forward and the first token](#/learn/inference/02c-engine-attention-mlp), then [decode, the KV cache, batching and paging](#/learn/inference/02d-engine-decode-batching).
- **Sizing and memory:** [Sizing math](#/learn/inference/03-sizing).
