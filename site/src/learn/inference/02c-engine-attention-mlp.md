# Building an engine: projections, attention, feed-forward, first token

The second half of one decoder layer, then the whole stack, then a prediction. It continues [Building an engine: load, embed, normalize, rotate](#/learn/inference/02b-engine-walkthrough) and ends with the model's first next-token guess. The same model, Llama 3.2 1B Instruct, and the same caveat apply: CUDA snippets are from the author's notes and were not compiled here; the arithmetic was run (see the end).

- **Where we are:** embedding gather produced `[T, 2048]` hidden vectors, and layer 0's input RMSNorm produced `normalized_gpu`, also `[T, 2048]`.
- **What this page adds:** Q/K/V projections with cuBLAS, attention scores, the causal mask, softmax, value mixing, the output projection and residual, the SwiGLU feed-forward network, 16 layers, the LM head, and argmax.
- **Next page:** [decode, the KV cache, batching and paging](#/learn/inference/02d-engine-decode-batching).

```flow
llm-layer
```

*The layer this page finishes. Steps 2, 4, 5, 7 and 8 are new here.*

## Milestone 5: Q, K and V projections

```flow
llm-qkv
```

### What the three projections make

```text
normalized hidden states X [T, 2048]
  |- learned Wq -> queries Q [T, 2048] -> 32 heads x 64
  |- learned Wk -> keys    K [T,  512] ->  8 heads x 64
  `- learned Wv -> values  V [T,  512] ->  8 heads x 64
```

- **Weights versus activations:** `Wq`, `Wk`, `Wv` are fixed learned matrices (`weights.w_q[layer]` and so on). Q, K and V are **activations**, new for every prompt.
- **Names are roles,** not literal meanings:
  - **Query:** what a token is looking for.
  - **Key:** what it can be matched on.
  - **Value:** the information mixed into the output after scoring.
- **Not literal:** a Q coordinate is not an English question. The projections are learned numerical transformations.
- **Why not compare raw embeddings?** A dot product of raw embeddings measures one kind of similarity. Separate Q and K projections let the model learn **how to ask** and **how to be found**.
- **Directional:** the score for query `i` looking at key `j` need not equal the score for query `j` looking at key `i`. The causal mask makes that direction matter.
- **No bias:** these linear layers have `bias=False`, and the helper adds none.

### What a projection is

For one normalized vector `x` of 2,048 values, each output coordinate is a dot product with **one row** of the weight matrix:

```text
q[o] = sum over h = 0..2047 of x[h] * Wq[o, h]        (same form for k and v)
```

For all `T` tokens, row-major:

```text
Q = X x Wq^T     X [T, 2048]   Wq [2048, 2048]   Q [T, 2048]
K = X x Wk^T     X [T, 2048]   Wk [ 512, 2048]   K [T,  512]
V = X x Wv^T     X [T, 2048]   Wv [ 512, 2048]   V [T,  512]
```

- **Each token row is independent** at this stage. No token looks at another yet.
- **Toy example:** `x = [2, 1]`. A query matrix with rows `[1, 0]` and `[0, 2]` gives `q = [2, 2]`. A key matrix with rows `[1, 1]` and `[1, -1]` gives `k = [3, 1]` for the **same token**. Different matrices choose different learned combinations of the input features.

### Why 32 query heads but 8 K and V heads

```text
Q token row: [Q head 0 | Q head 1 | ... | Q head 31]     2048 = 32 x 64
K token row: [K head 0 | ... | K head 7]                   512 =  8 x 64
V token row: [V head 0 | ... | V head 7]                   512 =  8 x 64
```

```flow
llm-gqa
```

- **Grouped-query attention (GQA):** four neighboring query heads share one K head and one V head. `kv_head = query_head / 4`.
- **The projection only makes differently sized buffers.** It does not copy a K or V head four times.
- **Benefit:** fewer K/V values to store, which matters as soon as the KV cache exists.

### The host side: buffers and three calls

```cpp
q_bytes  = token_count * HIDDEN_SIZE * sizeof(__nv_bfloat16);   // HIDDEN_SIZE = 2048
kv_bytes = token_count * KV_DIM      * sizeof(__nv_bfloat16);   // KV_DIM = 512
cudaMalloc(&q_gpu, q_bytes);
cudaMalloc(&k_gpu, kv_bytes);
cudaMalloc(&v_gpu, kv_bytes);

projectBf16RowMajor(handle, normalized_gpu, weights.w_q[0], q_gpu, T, 2048, 2048);
projectBf16RowMajor(handle, normalized_gpu, weights.w_k[0], k_gpu, T, 2048,  512);
projectBf16RowMajor(handle, normalized_gpu, weights.w_v[0], v_gpu, T, 2048,  512);
```

- **With `T = 3`:** Q holds 3 x 2048 BF16 values, K and V hold 3 x 512 each.
- **No CPU round trip:** input, weights and outputs are all in VRAM.
- **Check every returned status.** The real code does.

### Why cuBLAS

- **Each output needs a sum over 2,048 inputs,** across `T` tokens and hundreds or thousands of columns. That is a large matrix multiplication, not a one-thread-per-value job.
- **`cublasGemmEx`** computes `C = alpha * op(A) * op(B) + beta * C`. Here `alpha = 1`, `beta = 0`.
- **Precision:** BF16 inputs, `CUBLAS_COMPUTE_32F` accumulation, BF16 output. The result is rounded when stored, so the pipeline is not FP32 end to end.

### The row-major versus column-major puzzle

- **Your buffers are row-major:** a token's features sit side by side.
- **Classic cuBLAS assumes column-major.** You avoid physically transposing big buffers by noticing that the same bytes, read column-major, are the transpose.

```flow
llm-cublas
```

```text
want          Y [T, O] = X [T, H] x W^T           H = 2048, O = 2048 (Q) or 512 (K, V)
same bytes    flat Y  = column-major Y^T [O, T]
so compute    Y^T = W x X^T        cuBLAS gets W as A (OP_T) and X as B (OP_N)
call          (m, n, k) = (O, T, 2048)   lda = 2048   ldb = 2048   ldc = O
```

- **Leading dimension** is the distance in **elements** between adjacent columns in cuBLAS's view. It is not a byte count.
- **The flags describe cuBLAS's view,** which is why reading them without the storage layout feels backward.
- **The script at the end** checks this equivalence on a small matrix.

### RoPE, then on to attention

- `launchRope` runs on `q_gpu` (width 2048) and `k_gpu` (width 512), both with head size 64. **`v_gpu` is untouched.** RoPE changes Q and K **in place**.
- **Keep straight:**

```text
Wq / Wk / Wv = fixed learned weight matrices
Q / K / V    = prompt-dependent activations made by matrix multiplication
Q, K         = rotated by RoPE before token-to-token scores
V            = mixed later with attention probabilities, never rotated
```

## Milestone 6: finishing self-attention

```flow
llm-attn
```

```text
Q and K -> scaled token-to-token scores
        -> causal mask -> stable softmax -> attention probabilities
probabilities and V -> one weighted value mixture per query head
32 head outputs -> concatenate -> learned output projection
old hidden state + attention update -> new hidden state
```

- **This completes the attention sublayer,** not the whole layer. The post-attention norm, MLP and second residual come next.
- **Why attention:** a token pulls in information from **itself and earlier tokens** (never later ones). "I just clean windows" versus "I just downloaded Windows": surrounding words change what a token refers to.
- **Learned, not hand-written:** a head may learn a useful relation, but nobody designates a "Windows meaning head".

### The math for one query head

For query head `h`, `g = h / 4` is its K/V head:

```text
S[i,j]    = dot(rotated_Q_h[i], rotated_K_g[j]) / sqrt(64) + mask[i,j]
mask[i,j] = 0 if j <= i, else -infinity
P[i,j]    = exp(S[i,j] - row_max) / sum over k of exp(S[i,k] - row_max)
head_out[i] = sum over j of P[i,j] * V_g[j]
```

- **Order:** dot product, scale by `1/8`, **then** mask. Never add a finite mask value before scaling, and never let a future entry into the row max.
- **Negative scores are fine.** Softmax is used because attention needs non-negative weights that sum to 1 **across the allowed keys of each query row**, not because negatives are meaningless.
- **Why scale by `1/sqrt(64)`:** a sum of 64 products grows with width. Without scaling, softmax becomes too sharp and concentrates on one key.
- **Output:** each head gives `[T, 64]`. Thirty-two of them placed side by side give `[T, 2048]`.

### A worked three-token example

Pretend these scores are already scaled. Rows are queries, columns are keys:

```text
before masking               after masking
        k0  k1  k2                   k0   k1   k2
q0       1   4   3           q0       1  -inf -inf
q1       2   1   5           q1       2    1  -inf
q2       0   1   2           q2       0    1    2
```

Stable softmax per row:

```text
q0 -> [1.000, 0.000, 0.000]
q1 -> [0.731, 0.269, 0.000]
q2 -> [0.090, 0.245, 0.665]
```

- **Query 1:** subtract the row max 2, exponentiate `[0, -1, -inf]` to `[1, 0.3679, 0]`, divide by 1.3679.
- **The mask is permission to see;** the probability is **how much it contributes** among the allowed tokens.
- **Mix values:** with `V0 = [10, 0]`, `V1 = [0, 20]`, `V2 = [5, 5]`, query 1 gets `0.731 * V0 + 0.269 * V1 + 0 * V2 = [7.31, 5.38]`.
- **Teaching numbers,** not model output. Real heads have 64 values, 32 query heads and BF16 rounding.

### Shapes and buffers

| Buffer | Shape | Contents |
|---|---|---|
| `q_gpu` | `[T, 32, 64]` = `[T, 2048]` | Rotated queries |
| `k_gpu` | `[T, 8, 64]` = `[T, 512]` | Rotated keys |
| `v_gpu` | `[T, 8, 64]` = `[T, 512]` | Unrotated values |
| `attention_scores_gpu` | `[32, T, T]` | Scores, then masked scores, then probabilities, **in one allocation** |
| `attention_output_gpu` | `[T, 2048]` | 32 head outputs, concatenated by where each is written |
| `output_projection_gpu` | `[T, 2048]` | After `Wo`, ready for the residual |

- **Every Q head has its own score matrix.** Sharing K/V shrinks K/V data; it does not force four query heads to look at the same token.
- **Score memory is `32 x T x T`:** at `T = 2048`, BF16 scores take `32 x 2048^2 x 2 = 268,435,456` bytes, or 256 MiB. This simple prefill path materializes them. Optimized attention can avoid that.

### Step 1: scaled Q.K scores with cuBLAS

- **Per query head `h`:** point at `q + h * 64` and K head `h / 4` (`k + (h / 4) * 64`). That selects the **head offset** but not the token stride, which stays 2048 for Q and 512 for K.
- **`alpha = 1 / sqrt(HEAD_DIM)`** applies the `/ 8`. `beta = 0`.
- **Flags:** `CUBLAS_OP_T` for K, `CUBLAS_OP_N` for Q. `lda = KV_DIM`, `ldb = HIDDEN_SIZE` keep the full token strides. `ldc = T` makes each head's `[T, T]` block contiguous.
- **Precision:** FP32 accumulation, BF16 stored.

### Step 2: the causal mask

```cpp
key_token   = score_index % token_count;
query_token = (score_index / token_count) % token_count;
// when key_token > query_token, write -infinity
```

- **One thread per score element,** indexing `[head, query, key]`.
- **The diagonal stays valid,** so every row has at least one finite entry and softmax is always defined.
- **Not symmetric:** position 2 can use position 0, but not the other way round. RoPE encodes position; the mask enforces one-way information flow.

### Step 3: stable softmax, one row per block

- **One block per `(query head, query row)`,** 256 threads. Thread `t` visits keys `t`, `t + 256`, and so on, so rows longer than 256 work.
- **Two reductions in shared memory:** the row **max**, then the sum of `exp(score - max)`.
- **Then** each thread writes `exp(score - max) / sum` back into the same buffer.
- **Why subtract the max:** the result is unchanged, because the same constant leaves every ratio alone, and large scores cannot overflow `exp`.
- **Precision:** FP32 reductions, BF16 probabilities. A stored row can sum to approximately, not exactly, 1. `exp(-inf) = 0`, so future positions get zero probability.
- **Order matters:** mask before softmax. Reversed, it would be wrong.

### Step 4: mix V with the probabilities

```text
head_output [T, 64] = P [T, T] x V_(h/4) [T, 64]
```

- **Per head, another cuBLAS call.** Future positions contribute nothing because their probabilities are zero.
- **Values are never rotated.** Q and K choose what to take; V is what is taken.
- **Strides:** V token stride 512, probability rows stride `T`, destination token stride 2048.
- **No concatenate kernel:** pointing `output_head` at `attention_output_gpu + h * 64` writes each head beside its neighbors:

```text
token i output row = [head 0: 64 values | head 1: 64 values | ... | head 31: 64 values]
```

### Step 5: output projection and residual

```text
attention_update = attention_output x Wo^T      [T, 2048]
activations_gpu += output_projection_gpu        (residualAddKernel, in place)
```

- **`Wo` is learned,** mixes features across heads, and outputs the incoming width so the two can be added.
- **The residual kernel:** one thread per hidden value, BF16 to float, add, round to BF16.
- **Which old vector?** This is a **pre-norm** layer. RMSNorm made `normalized_gpu` for Q/K/V, but the skip path is the **original layer input** in `activations_gpu`. Adding to the normalized copy would compute something else.
- **The `delta-x` picture:** the attention path computes an update, and the residual adds it to what was already there.

### The order in `prefill`

```text
embedding gather        -> activations_gpu
RMSNorm                 -> normalized_gpu
Wq, Wk, Wv              -> q_gpu, k_gpu, v_gpu
RoPE                    -> rotates q_gpu and k_gpu in place
scores (cuBLAS)         -> attention_scores_gpu
causal mask             -> future scores = -inf
stable softmax          -> same buffer holds probabilities
mix V (cuBLAS)          -> attention_output_gpu
Wo                      -> output_projection_gpu
residual add            -> activations_gpu updated
```

## Milestone 7: feed-forward network and the first token

```flow
llm-mlp
```

### Where it fits

```text
a    = h + Attention(RMSNorm(h))           after the attention residual
x    = RMSNorm(a)                          second, post-attention norm
gate = x x W_gate^T                        2048 -> 8192
up   = x x W_up^T                          2048 -> 8192
m    = SiLU(gate) * up                     elementwise, still 8192
down = m x W_down^T                        8192 -> 2048
next = a + down                            second residual
```

- **Every token position** runs this sequence, then the next layer repeats it with **different weights**. Layers 0 to 15 each have their own.

### Why a feed-forward network

- **Attention is a round of information exchange** between allowed positions. The FFN is the next round: each position applies learned processing to **its own** updated vector. It does no new mixing between positions.
- **Its input still carries context,** because attention already put earlier-token information into each hidden vector.
- **One matrix multiply over all rows** is just a fast way to apply the same weights to each row independently.
- **Weights are read, not adjusted.** A different token gives different gate and up values with the same fixed weights.

### Building up from one perceptron

- **A perceptron:** weighted sum of inputs plus a bias, then a decision. Toy: `score = 1.5 * x0 + 0.25 * x1 - 1`. With `x = [1, 2]` the score is 1, so "urgent". The `-1` is a **bias** shifting the boundary.
- **A matrix multiplication** computes thousands of different weighted sums of the same input at once. That is a **linear projection**. These Llama projections produce features, not booleans, and have **no bias**.
- **Why nonlinearity:** two linear layers in a row collapse into one. SiLU and the product of two branches let the MLP express what a single projection cannot.
- **Gate and up are parallel:** both read the same normalized `x`. Neither feeds the other.

### Shapes

| Item | Shape | Purpose |
|---|---|---|
| `activations_gpu` after attention residual | `[T, 2048]` | Kept for the second skip connection |
| `normalized_gpu` | `[T, 2048]` | Post-attention norm output, read by both branches |
| `W_gate`, `W_up` | `[8192, 2048]` each | Two learned views of the same input |
| `gate_gpu`, `up_gpu` | `[T, 8192]` each | One value per token and intermediate feature |
| `gate_gpu` after SwiGLU | `[T, 8192]` | `SiLU(gate) * up`, written over the gate values |
| `W_down` | `[2048, 8192]` | Mixes back to hidden width |
| `output_projection_gpu` | `[T, 2048]` | MLP update for the residual |

- **"Up" means more features,** not copying or padding. **"Down"** mixes 8,192 values back to 2,048 with learned weights; it does not discard positions.
- **The outer shape is unchanged,** which is why the result can enter the next layer.

### SiLU and the gate

```text
sigmoid(g) = 1 / (1 + e^(-g))
SiLU(g)    = g * sigmoid(g)
output[j]  = SiLU(gate[j]) * up[j]
```

```text
gate             = [ 2,      -2,       0]
up               = [ 3,       4,       5]
SiLU(gate)       = [ 1.7616, -0.2384,  0]
SiLU(gate) * up  = [ 5.2848, -0.9536,  0]
```

- **`sigmoid` is between 0 and 1. `SiLU` need not be:** it can be negative or above 1. So "gate" is an analogy, not a binary switch.
- **`*` here is elementwise,** not a dot product. The result stays 8,192 values.
- **SiLU is smooth,** which helped training. Inference only evaluates it.

### The code

**Locating each layer's weights** (once, at load):

```cpp
weights.mlp_gate_proj[layer] = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.gate_proj.weight"));
weights.mlp_up_proj[layer]   = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.up_proj.weight"));
weights.mlp_down_proj[layer] = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.down_proj.weight"));
```

**Normalize, then both branches** (scratch `gate_gpu` and `up_gpu` are allocated before the layer loop and reused):

```cpp
launchRmsNorm(activations_gpu, normalized_gpu, weights.post_attn_layernorms[layer], token_count);
projectBf16RowMajor(cublas_handle, normalized_gpu, weights.mlp_gate_proj[layer],
                    gate_gpu, token_count, HIDDEN_SIZE, INTERMEDIATE_SIZE);
projectBf16RowMajor(cublas_handle, normalized_gpu, weights.mlp_up_proj[layer],
                    up_gpu, token_count, HIDDEN_SIZE, INTERMEDIATE_SIZE);
```

- **Which buffer survives:** `activations_gpu` keeps the hidden state for the second residual. `normalized_gpu` is a separate output.
- **Same helper as Q/K/V:** its last three arguments are token count, input width, output width.

**SwiGLU kernel, one thread per value:**

```cpp
const size_t index = static_cast<size_t>(blockIdx.x) * blockDim.x + threadIdx.x;
if (index >= value_count) return;
const float g = __bfloat162float(gate[index]);
const float u = __bfloat162float(up[index]);
gate[index] = __float2bfloat16((g / (1.0f + expf(-g))) * u);
```

- **In place:** after this, `gate_gpu` holds `SiLU(gate) * up`. `up_gpu` is read only.
- **256 threads per block,** enough blocks to cover `T x 8192`. No thread needs another's values.

**Down projection and the second residual:**

```cpp
launchSwiGlu(gate_gpu, up_gpu, token_count, INTERMEDIATE_SIZE);
projectBf16RowMajor(cublas_handle, gate_gpu, weights.mlp_down_proj[layer],
                    output_projection_gpu, token_count, INTERMEDIATE_SIZE, HIDDEN_SIZE);
launchResidualAdd(activations_gpu, output_projection_gpu, token_count, HIDDEN_SIZE);
```

- **`output_projection_gpu` is reused:** it held the attention projection, already added to `activations_gpu`, so it is free for the MLP output.
- **The residual adds to the hidden state from before the second norm,** not to that norm's output.

### Repeat for all 16 layers

```cpp
for (int layer = 0; layer < N_LAYERS; ++layer) {
    // input norm -> Q/K/V -> RoPE -> causal GQA -> output projection
    // attention residual -> post-attention norm -> gate/up -> SwiGLU
    // down projection -> MLP residual
}
```

- **Same sequence of operations, different weights:** `weights.w_q[layer]`, `post_attn_layernorms[layer]`, `mlp_gate_proj[layer]` and so on select that layer's tensors.
- **Scratch buffers are reused** because only the finished `activations_gpu` passes to the next layer. Its shape stays `[T, 2048]`; its contents change each layer.
- **Nothing is chosen between layers.**

### From the final hidden vector to scores

```flow
llm-logits
```

```cpp
const __nv_bfloat16 *last_hidden =
    activations_gpu + static_cast<size_t>(token_count - 1) * HIDDEN_SIZE;
launchRmsNorm(last_hidden, normalized_gpu, weights.norm, 1);
```

- **Only the last prompt row predicts the first response token.** Causal attention already let it see the whole prompt. Passing `1` to the norm skips the other rows, so the engine does not compute vocabulary scores for every prompt position.
- **The LM head** is `[128256, 2048]`: one 2,048-weight row per vocabulary token. Its dot product with the normalized last row gives **128,256 logits**:

```text
logit[token_id] = sum over feature = 0..2047 of normalized_last_hidden[feature] * LM_head[token_id, feature]
```

- **Weight tying:** the loader uses `lm_head.weight` if the file has it, otherwise it points `weights.lm_head` at `weights.embed_tokens`. The same table then scores outputs and embeds inputs. Do not assume every checkpoint stores a separate head. This matches the config's `tie_word_embeddings: true` noted on the previous page.

```cpp
cublasGemmEx(cublas_handle, CUBLAS_OP_T, CUBLAS_OP_N,
             VOCAB_SIZE, 1, HIDDEN_SIZE,
             &alpha, weights.lm_head, CUDA_R_16BF, HIDDEN_SIZE,
             normalized_gpu, CUDA_R_16BF, HIDDEN_SIZE,
             &beta, logits_gpu, CUDA_R_32F, VOCAB_SIZE,
             CUBLAS_COMPUTE_32F, CUBLAS_GEMM_DEFAULT);
```

- **BF16 in, FP32 out.** Logits are stored as FP32.
- **Logits are scores, not probabilities.** A logit of 5 is not "50%". Higher ranks ahead of lower for this one prediction.

### Argmax returns an ID, not a score

```text
token ID:   0     1     2     3     4
logit:     0.4  -1.1   3.7   2.0  -0.3          argmax -> 2 (the index, not 3.7)
```

- **`argmaxKernel`:** one block of 256 threads. Each scans indices `thread`, `thread + 256`, ... (501 entries each for 128,256 logits) keeping its best value and ID.
- **Then a shared-memory reduction** halves the candidate count each round:

```cpp
for (int stride = THREADS / 2; stride > 0; stride >>= 1) {
    if (thread < stride) {
        const float other_value = best_values[thread + stride];
        const int   other_index = best_indices[thread + stride];
        if (other_value > best_values[thread] ||
            (other_value == best_values[thread] && other_index < best_indices[thread])) {
            best_values[thread]  = other_value;
            best_indices[thread] = other_index;
        }
    }
    __syncthreads();
}
```

- **Exact ties pick the smaller ID,** so argmax is deterministic. Near-ties are not resolved, and small numerical differences can flip them.
- **Thread 0 writes the winning ID,** a single integer copied back to the CPU, then `tokenizer.decode({id})` gives text. One token can be a word, part of one, punctuation or a byte piece.
- **No vocabulary softmax is needed.** Exponentiating and dividing by one positive sum preserves the order of finite logits, so the largest logit is also the most probable token. Attention's softmax has a different job: weights for mixing values.
- **This is greedy selection.** The video ends after **one** predicted token. Looping comes next.

## Keep these distinctions straight

- **`Wo` is a weight matrix.** Its output plus the residual is what enters the second norm.
- **The FFN adds no cross-token mixing.** Its input already contains context from attention.
- **Gate and up read the same normalized vector.** SiLU is applied to gate, then the two are multiplied.
- **Residuals add to the hidden state before the norm,** in both sublayers.
- **A layer preserves width 2,048;** all 16 have their own weights.
- **The LM head makes logits; argmax picks the ID; the tokenizer makes text.**

## Check the arithmetic (runnable)

This script reproduces the numbers on this page: the projection toy, the row-major versus column-major equivalence, the attention example, SwiGLU, and argmax behavior. It needs Python and NumPy, and does not test CUDA code.

```python
import math
import numpy as np

# ---- projection example (one token) and the row-major / column-major trick
x = np.array([2.0, 1.0])
print("q =", np.array([[1, 0], [0, 2]]) @ x, "| k =", np.array([[1, 1], [1, -1]]) @ x)

T, H, O = 3, 4, 2                       # small stand-ins for T, 2048, O
X = np.arange(T * H, dtype=np.float32).reshape(T, H)
W = np.arange(O * H, dtype=np.float32).reshape(O, H) / 10
want = X @ W.T                          # Y [T, O] = X * W^T, row-major
# cuBLAS sees the same flat bytes as column-major matrices:
A = np.frombuffer(W.tobytes(), dtype=np.float32).reshape((H, O), order="F")   # W read col-major is [H, O] = W^T
Bm = np.frombuffer(X.tobytes(), dtype=np.float32).reshape((H, T), order="F")  # X read col-major is [H, T] = X^T
C = A.T @ Bm                            # OP_T on A, OP_N on B: W [O,H] x X^T [H,T] = Y^T [O,T]
flat = np.asfortranarray(C).tobytes(order="F")
print("cuBLAS column-major result equals row-major X*W^T:", np.array_equal(np.frombuffer(flat, dtype=np.float32).reshape(T, O), want))

# ---- GQA head mapping and buffer sizes
print("kv head for query heads 0,3,4,31:", [h // 4 for h in (0, 3, 4, 31)])
print("score bytes at T=2048:", 32 * 2048 ** 2 * 2, "=", 32 * 2048 ** 2 * 2 // 2 ** 20, "MiB")

# ---- attention worked example
S = np.array([[1, 4, 3], [2, 1, 5], [0, 1, 2]], dtype=float)
mask = np.triu(np.ones((3, 3), dtype=bool), k=1)
S = np.where(mask, -np.inf, S)
P = np.exp(S - S.max(axis=1, keepdims=True))
P /= P.sum(axis=1, keepdims=True)
print("softmax rows:\n", np.round(P, 3))
V = np.array([[10, 0], [0, 20], [5, 5]], dtype=float)
print("query 1 mixed value:", np.round(P[1] @ V, 2))

# ---- SwiGLU
g = np.array([2.0, -2.0, 0.0]); u = np.array([3.0, 4.0, 5.0])
silu = g / (1 + np.exp(-g))
print("SiLU(gate):", np.round(silu, 4), "| SiLU(gate)*up:", np.round(silu * u, 4))
perc = 1.5 * 1 + 0.25 * 2 - 1.0
print("perceptron score:", perc)

# ---- argmax, softmax preserves order, tie rule
logits = np.array([0.4, -1.1, 3.7, 2.0, -0.3])
sm = np.exp(logits - logits.max()); sm /= sm.sum()
print("argmax:", int(logits.argmax()), "| same after softmax:", int(sm.argmax()))
best = (-math.inf, 10 ** 9)
for i, v in enumerate([1.0, 3.0, 3.0]):
    if v > best[0] or (v == best[0] and i < best[1]):
        best = (v, i)
print("tie picks smaller ID:", best[1], "| entries per thread for vocab 128256 / 256 threads:", 128256 / 256)
```

```text
q = [2. 2.] | k = [3. 1.]
cuBLAS column-major result equals row-major X*W^T: True
kv head for query heads 0,3,4,31: [0, 0, 1, 7]
score bytes at T=2048: 268435456 = 256 MiB
softmax rows:
 [[1.    0.    0.   ]
 [0.731 0.269 0.   ]
 [0.09  0.245 0.665]]
query 1 mixed value: [7.31 5.38]
SiLU(gate): [ 1.7616 -0.2384  0.    ] | SiLU(gate)*up: [ 5.2848 -0.9536  0.    ]
perceptron score: 1.0
argmax: 2 | same after softmax: 2
tie picks smaller ID: 1 | entries per thread for vocab 128256 / 256 threads: 501.0
```

- **Row-major trick:** `True` means reading the same flat bytes as column-major and computing `W x X^T` gives exactly `X x W^T`.
- **Attention:** the masked softmax rows and the mixed value `[7.31, 5.38]` match the text.
- **SwiGLU:** `[5.2848, -0.9536, 0]` matches.
