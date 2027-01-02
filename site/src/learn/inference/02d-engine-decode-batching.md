# Building an engine: decode, the KV cache, batching and paging

From one predicted token to a full response, then to many requests sharing one model. It continues [projections, attention, feed-forward, first token](#/learn/inference/02c-engine-attention-mlp). Same model and same caveats: CUDA snippets come from the author's notes and were not compiled here; the arithmetic was run.

- **Versions matter.** The video-era code (one request, contiguous cache) and the current code (shared page pool, batching, direct paged attention) are described separately. The token timeline is the same in both.
- **Two ideas to hold:** a processed token is not the same as a predicted token, and batching shares **model computation** while every row keeps its own request identity, positions and history.

## Milestone 8: prefill, decode and the KV cache

### Two phases of one generation

- **Prefill:** process all prompt tokens at once, with one row per token. Causal attention still stops a position from using a later one.
- **Decode:** repeatedly process the **latest generated token** to predict another. For one sequence there is one new input token per iteration, and it still goes through every layer.
- **Two meanings of "decode":** `Tokenizer::decode` turns IDs into text. The inference `decode` function runs a transformer forward pass. Different things.

```text
Prompt:                      [A, B, C]
Prefill processes:            [A, B, C]      -> predicts D
First decode processes:               D      -> predicts E
Second decode processes:                E    -> predicts F
```

| Completed operation | Tokens processed and cached | Latest predicted ID | Next input position |
|---|---|---|---|
| Prefill | A, B, C | D | 3 |
| Decode D | A, B, C, D | E | 4 |
| Decode E | A, B, C, D, E | F | 5 |

- **Predicting `D` only selects an integer.** `D` still needs its own embedding and forward pass before it can predict `E`.
- **Positions are zero-based.** Cache length counts processed tokens, so it is also the position of the next token to process. The latest predicted ID is one step ahead of the cache.

```flow
llm-decode-loop
```

### Why earlier positions can be reused

Without a cache you would rerun the whole growing prefix:

```text
forward(A, B, C)       -> D
forward(A, B, C, D)    -> E
forward(A, B, C, D, E) -> F
```

- **That repeats** embeddings, norms, projections, attention and MLP for `A`, `B`, `C` each time.
- **Causality says it is unnecessary.** Before `D` is appended, `A` attends to A, `B` to A and B, `C` to A, B and C. After appending `D` those sets do not change. Only `D` needs a new attention calculation, over A, B, C, D.
- **Layer 0:** earlier positions have the same embeddings, the same fixed weights, the same absolute positions and the same allowed prefix. RMSNorm and the MLP work per position. So their outputs do not change.
- **Layer 1** receives those unchanged outputs, so the same argument repeats through all 16 layers.
- **The condition:** same model, same prefix, same positions, same computation. It does **not** let you reuse a word's cached state in a different prompt, because hidden states and later-layer K/V depend on earlier context.

### What the cache contains

```flow
llm-kvrows
```

| Item | Stored? | Why |
|---|---|---|
| Rotated K vectors | Yes | Future queries compare against these |
| V projection outputs | Yes | Future attention mixes these |
| Earlier Q vectors | No | A future position computes its own query |
| Scores or probabilities | No | A different query gives different scores |
| `Wk`, `Wv` | Model weights, separate from the cache | They produce the sequence-dependent vectors |
| Every intermediate hidden state | No | Decode attention only needs earlier K/V from each layer |

- **K is stored after RoPE,** V without RoPE. Reading an old key never rotates it again.
- **One cache per layer.** Layer 5 has different weights and inputs from layer 0.
- **Shape after `A, B, C`, per layer:** K and V each `[3, 512]`, eight 64-value heads per row. Query heads use them by `kv_head = query_head / 4`. Eight heads are stored, not 32 copies.

### Shapes: prefill versus one decode step

`T` = prompt length, `L` = tokens already cached. One sequence; in batched decode the leading `1` becomes the number of active sequences.

| Tensor or operation | Prefill | One decode step |
|---|---|---|
| Hidden state | `[T, 2048]` | `[1, 2048]` |
| Q | `[T, 2048]` = `[T, 32, 64]` | `[1, 2048]` |
| New K and new V | `[T, 512]` = `[T, 8, 64]` each | `[1, 512]` each |
| Valid K or V per layer after writing | `[T, 512]` | `[L + 1, 512]` |
| Scores for one query head | `[T, T]` | `[1, L + 1]` |
| Attention output | `[T, 2048]` | `[1, 2048]` |
| MLP gate and up | `[T, 8192]` each | `[1, 8192]` each |
| Logits used | `[1, 128256]` | `[1, 128256]` |

- **Prefill needs every row through all layers** (later tokens attend to earlier K/V), but only the last row goes to the LM head.
- **One head with `L = 3`:**

```text
q_D x K_cached^T / sqrt(64)     [1, 64] x [64, 4] -> [1, 4] scores
softmax(scores) x V_cached      [1, 4] x [4, 64] -> [1, 64] head output
```

- **No future column to mask** in one-token decode. But read **only the valid prefix**: an allocated slot is not automatically valid context.

### One decode step

1. Embed `D` to `[1, 2048]`.
2. Assign absolute position `3`.
3. In layer 0: normalize and project the new row into Q, K, V.
4. Rotate Q and K with RoPE at position 3.
5. Write the new K/V into this layer's cache at slot 3.
6. Attend over positions 0..3, **including `D` itself**.
7. Output projection, residual, second norm, SwiGLU MLP, residual.
8. Repeat 3 to 7 for layers 1 to 15, each with its own weights and cache.
9. Final norm, LM head, largest logit.
10. After the **whole pass succeeds**, cache length 3 becomes 4.

- **The position stays 3 through all 16 layers.** Incrementing length inside the layer loop would write different layers into different slots.
- **If argmax says `E`:** the cache holds A, B, C, D. `E` has no cached K/V yet and becomes the next input.

### RoPE needs the sequence position

- **Row index and position differ.** The decode buffer has one row, index 0; its sequence position is the cache length, 3.
- **Current `decode`:** `position_ids_cpu[row] = cache->length;`, so one sequence with 3 cached tokens uploads `[3]`.

```cpp
launchRope(q_gpu, position_ids_gpu, cos_table_gpu, sin_table_gpu, token_count, HIDDEN_SIZE, HEAD_DIM);
launchRope(k_gpu, position_ids_gpu, cos_table_gpu, sin_table_gpu, token_count, KV_DIM,     HEAD_DIM);
```

- **Old keys already carry their positions.** Setting every decode token to position 0, or rotating old keys again, would corrupt the comparison.

### The video-era code: a contiguous cache

```cpp
struct KVCache {
    __nv_bfloat16 *keys   = nullptr;
    __nv_bfloat16 *values = nullptr;
    int capacity = 0;
    int length   = 0;
};

const size_t layer_offset = static_cast<size_t>(layer) * cache.capacity * KV_DIM;
__nv_bfloat16 *layer_keys = cache.keys + layer_offset;
__nv_bfloat16 *new_key    = layer_keys + static_cast<size_t>(position) * KV_DIM;
```

- **Layout:** `[16, capacity, 512]` each for K and V, allocated up front. `capacity` is reserved space. `length` says how much is valid.
- **Offsets are in BF16 elements, not bytes.**
- **Prefill** projects prompt K/V into temporaries, rotates K, and copies the rows into each layer's cache. Length becomes `T`.
- **Decode** projects the new K/V **directly into the cache row**, rotates the key in place, then runs scores, softmax and mix with `query_count = 1` and `key_count = L + 1`.
- **Rectangular attention:** one query row against many keys. Scores are `[32, 1, L + 1]`. No causal-mask launch is needed.
- **That version** allocated and freed scratch and a cuBLAS handle in each forward call. Scratch is temporary; the K/V allocation survives until the request finishes.

### Memory cost of reuse

```text
bytes_per_token = 2 x layers x KV_heads x head_dim x bytes
                = 2 x 16 x 8 x 64 x 2 = 32,768 bytes = 32 KiB
```

- **2,048 tokens:** 64 MiB. With 32 KV heads it would be 256 MiB.
- **Excludes** weights, scratch, logits, attention scratch and block tables. The dense prefill score buffer alone is 256 MiB at capacity 2,048.
- **KV memory is the price of not recomputing.** See [Sizing math](#/learn/inference/03-sizing) for the general formula.

### Counting predictions and stopping

- **The first prediction comes from prefill** and counts toward the budget. A budget of 1 needs no decode pass.

```text
prompt tokens processed:       T
generated tokens fed back:     B - 1
maximum cached prefix:         T + B - 1
output tokens returned:        B
```

- **The last prediction is never processed** because nothing more is asked of it. For `A, B, C` with budget 2: prefill predicts `D`, decode processes `D` and predicts `E`, output is `D, E`, and the cache holds four positions, not five.
- **Budget clamp in the CLI:** `request.token_budget = min(max_new_tokens, MAX_SEQUENCE_LENGTH - prompt_length)`. `prompt_length` includes the chat-format tokens, not just your words. The 2,048-token context holds prompt and response together.
- **Stopping:** `accept_token` stops on the tokenizer's EOT or EOS, or `END_OF_MESSAGE_TOKEN_ID` (128008, EOM). A stop ID is **not** added to the visible output and not processed again. The video-era loop checked EOT and EOS; EOM came later.
- **Decode text from the whole ID vector,** so a character split across tokens joins into valid UTF-8.

### The current code: the same cache in pages

```flow
llm-pages
```

- **A physical page** holds K and V for **16 positions in one layer**: `[16 x 512 K][16 x 512 V]` = 32 KiB.
- **A block table** per sequence maps `[layer][logical_page]` to a physical page in a shared pool:

```text
logical_page   = p / 16
offset_in_page = p % 16
physical_page  = cache.block_table.layers[layer][logical_page]
```

- **Position 15** fits page 0. **Position 16** needs every layer's next page. Physical pages need not be adjacent.
- **`KVPageAllocator::reserve`** counts all missing pages across all layers **before** changing any table, so a failure never leaves a half-updated table. Prefill reserves prompt pages; decode reserves through `length + 1`.
- **`appendKvCache`** copies rows into mapped pages, handling partial pages and page crossings, so one helper serves a whole prompt and a single decode row. It does not increment `length`; the successful outer pass does.
- **`freeKvCache`** returns pages to the allocator. Bytes are not cleared: a new owner writes each row before reading it.
- **`gatherKvCache`** remains as a helper for a dense prefix but is **not** in the decode path. Prefill still uses dense score, mask, softmax and mix.

### Direct paged attention and online softmax

```flow
llm-online
```

- **`pagedAttentionKernel`:** one block per active row and query head, 64 threads for the 64 head features. It maps the head to its KV head, walks only the valid positions, and scores in FP32.
- **Combined softmax and value mixing with running quantities:**

```text
m_new       = max(m, s)
correction  = exp(m - m_new)
weight      = exp(s - m_new)
denominator = denominator * correction + weight
numerator   = numerator   * correction + weight * v
m           = m_new
final       = numerator / denominator
```

- **A bigger score** rescales earlier partial sums to the new maximum, so the result equals stable two-pass softmax with no `[1, L + 1]` probability buffer.
- **Precision:** K/V in BF16, running values in FP32, final output BF16. Results can differ slightly from the older BF16 score-buffer path because rounding points differ.
- **Paging changes where K/V live. Online softmax changes how attention is evaluated.** Neither changes which earlier positions a token may use.

### Page memory

- **A page is one layer, 16 positions: 32 KiB.** The earlier 32 KiB per token spans all 16 layers. A 16-token span over all layers is 16 pages, or 512 KiB.
- **A partly used last page** still occupies a full page.
- **Pool:** 128 MiB by default, set with `--kv-cache-mib N`. More requests do not enlarge it. `KVCache::capacity == 2048` is a per-sequence logical limit, not an immediate 64 MiB claim.
- **Admission credits** reserve the maximum prefix a request may process. Pages are assigned as the prefix grows (next milestone).

### Follow the code by responsibility

| Location or symbol | What to inspect |
|---|---|
| `main` | Parse settings, chat-format prompts, clamp budgets, allocate RoPE tables |
| `KVCache`, `KVCachePool`, `KVBlockTable` | Sequence length and mapping versus shared physical storage |
| `KVPageAllocator::reserve`, `release` | Assign missing pages, return them on completion |
| `prefill` | Reset a cache, process prompt rows, append each layer's K/V, pick the first ID |
| `decode` | One row per active sequence, absolute positions, block tables |
| `appendKvCache` | Logical position to page offset, copy K/V rows |
| `generateRequests`, `accept_token` | Admit, feed predictions back, stop, release |
| `InferenceBuffers` | Reused scratch and one cuBLAS handle |
| `ropeKernel`, `launchRope` | Explicit position IDs for new Q/K |
| `pagedAttentionKernel` | Per-sequence pages, online softmax |
| `argmaxKernel` | One ID per logit row, smaller ID on exact ties |

- **`launchPagedAttention`** is forward-declared near the top of `main.cpp`, not in the header. Its absence from the header does not mean it is unused.
- **Scratch reuse:** `projection_gpu` holds Q, then the attention output projection, then the MLP down projection. `normalized_gpu` holds the norm output, then attention output. Safe because earlier contents were already consumed. These are separate from the K/V pages, which must survive.

### Checks that make a cache bug visible

Run on a supported NVIDIA CUDA machine with model and tokenizer files installed as the project README describes:

```bash
cmake -S . -B build
cmake --build build -j
./build/tokenizer-test models/llama-3.2-1b-instruct/tokenizer.model
./build/samir-vllm --stats "Explain the KV cache in two sentences." 1
./build/samir-vllm --stats "Explain the KV cache in two sentences." 32
```

- **A plausible response is a smoke check, not a numerical test.** No GPU validation is claimed here.
- **Budget 1** exercises prefill and stopping with no decode: `max_decode_batch` should be 0. After any workload, `final_free_pages` should equal `pool_pages`.
- **For numerical validation,** add a temporary harness around the forward functions (their optional `logits_cpu` output copies FP32 logits to the host). **Teacher-force** the same next IDs into each path; comparing free-running generations is harder to diagnose because one different argmax changes every later prefix.

| Check | What it exposes |
|---|---|
| Prefill `P`, decode `x`, compare with a fresh prefill of `P + x` | Cached attention should equal recomputing the causal prefix |
| Compare with an independent model on identical IDs and positions | Errors shared by this engine's prefill and decode, such as a common RoPE bug |
| Inspect K/V after prefill and after one decode | Earlier rows unchanged; the new row at the old length in every layer |
| Cached lengths 15, 16, 17, 31, 32, 33 | Page allocation, offset and final-page-length errors |
| Budget 1, then 2; force a stop prediction | Prefill's prediction counts; the stop ID is not reprocessed |
| Different prompt lengths together, then reuse a finished slot | Position, row mapping and stale-context errors |

- **Compare intermediates as well as logits,** starting with Q/K/V, RoPE, attention output and each layer's residual output. Use tolerances that reflect BF16 storage; record maximum and relative error and near-tied top logits.
- **The reference must match** checkpoint, chat formatting, RoPE settings and input IDs. Raw-prompt tokens in one and an Instruct dialog in the other are different inputs.

### Invariants to keep beside the implementation

- **Before a decode token:** `0 < length < capacity`, and its absolute position is `length`.
- **It reads `length + 1` valid positions** in every layer, including itself.
- **Every layer writes the same sequence position** with its own weights and page mapping.
- **Cached K is rotated, cached V is not, old entries are never rotated again.**
- **Scratch row order, position IDs and block-table row order describe the same sequences.**
- **Length advances after a full successful pass,** not per layer and not just because an ID was predicted.
- **A finished request returns its pages** before its slot is reused.

## Milestone 9: static and continuous batching

### Which version

- **Original batching commit:** two sequence slots (`BATCH_SIZE = 2`), a contiguous K/V allocation per slot, packed decode rows, shared scratch, static and continuous modes.
- **Current repository:** the same ideas, extended.

| Original batching implementation | Current repository |
|---|---|
| Fixed two-slot scheduler | Runtime slot count from the workload and pool |
| Full contiguous cache per slot | One fixed shared pool of physical pages |
| Per-request dense decode attention | Direct paged decode attention with online softmax |
| Slot availability controls admission | Slots and completion-budget credits control admission |

- **Paging sections describe later additions,** not the original batching milestone.
- **This is a code model, not a benchmark.** No throughput claim is made about this engine.

### Why batch decode at all

- **After prefill,** a request contributes one token per decode pass. Multiplying one hidden vector by a large matrix underuses the GPU while others wait.
- **Batching puts several independent token rows through the same operations.** One read of the weights serves all rows, and launch overhead is shared.
- **Three measures, kept separate:**
  - **Time to first token:** queue wait, prompt processing, first prediction.
  - **Time between tokens:** the gap between one user's successive predictions.
  - **Throughput:** requests or tokens per unit time.
- **Illustration with made-up numbers:** a 10 ms step producing one token is 100 tokens/s. A 12 ms step producing two is about 167 tokens/s. Total throughput rose, but each continuing request now waits 12 ms between predictions.
- **Dependencies remain:** predicting `E` after `D` still needs `D`'s forward pass. The parallelism comes from doing useful work for **other** requests at the same time.

### Batch size versus sequence length

- **Prefill:** `token_count = T` means T positions of **one** prompt, connected by the causal mask.
- **Decode:** `token_count = B` means one current token from each of **B independent requests**, with different prompt and cache lengths.

```text
Request A processed [A, B, C], request B processed [J, K, L, M, N]. Latest predictions D and O.

Decode row 0: token D, request A, cache length 3
Decode row 1: token O, request B, cache length 5

token_ids    = [D, O]
position_ids = [3, 5]
```

- **The activation matrix is `[2, 2048]`:** two requests, not two adjacent positions. Never run a two-row causal attention that lets `O` read `D`.

| Quantity | Value |
|---|---|
| Layers | 16 |
| Hidden width | 2048 |
| MLP width | 8192 |
| Query / KV heads | 32 / 8, head width 64 |
| Vocabulary | 128,256 |
| Context limit | 2,048 positions |

| Tensor (B active requests) | Shape |
|---|---|
| Hidden and normalized hidden | `[B, 2048]` |
| Q | `[B, 2048]` = `[B, 32, 64]` |
| New K and new V | `[B, 512]` each |
| Attention output and its projection | `[B, 2048]` |
| Gate and up | `[B, 8192]` each |
| MLP down | `[B, 2048]` |
| Final logits | `[B, 128256]` FP32 |
| Greedy predictions | `[B]` IDs |

- **`projectBf16RowMajor` multiplies every row by the same weights,** with no GPU transpose of the input.
- **RMSNorm reduces within a row, SwiGLU acts per element, residual adds matching rows.** None of these mixes different requests.

### One batched decode step

1. Validate each cache and record positions `[3, 5]` from its length.
2. Ensure pages exist for prefixes of length `[4, 6]` in every layer.
3. Upload block tables in the **same packed order** as `[D, O]`.
4. Gather both embeddings into `[2, 2048]`.
5. Run all 16 layers.
6. Final RMSNorm, LM head, one argmax per row.
7. Return predictions and increment each cache length once.

- **Per layer:** Q/K/V projections run over both rows together. RoPE rotates `D` at position 3 and `O` at position 5, in every layer.
- **Appended K/V go to the owning sequence's pages.** Attention includes the new token:

```text
D's query reads request A positions 0..3: A, B, C, D
O's query reads request B positions 0..5: J, K, L, M, N, O
```

- **If argmax returns `[E, P]`,** the caches hold D and O; E and P are only predicted. Lengths become `[4, 6]`, and the next decode consumes `[E, P]` at positions `[4, 6]`.

### Request, slot, and packed row are different things

```flow
llm-rows
```

| Name | Identifies | Representation |
|---|---|---|
| Request index | One input job and its output | Index into `requests` |
| Sequence slot | Active ownership and cache metadata | Index into `caches` and `slot_requests` |
| Packed batch row | One row in **this** decode call | Index into `active_tokens`, `active_caches` |

```text
A finished; only B remains:
slot_requests = [-1, B]      active_slots = [1]
active_tokens = [B's latest prediction]      active_caches = [&caches[1]]
packed row 0 -> slot 1 -> request B
```

- **Map by `active_slots[row]` then `slot_requests[slot]`.** Treating output row 0 as slot 0 sends the token to the wrong owner.
- **If C later takes slot 0,** the next packed order may be `[C, B]`. B's history did not move; its temporary row number did.
- **One order everywhere:** token IDs, positions, cache pointers, GPU block tables, logits and returned IDs. `decode` rejects duplicate cache pointers in a batch and requires all caches to share one pool.

### Buffer reuse is about lifetime

- **`InferenceBuffers`** owns reusable GPU scratch and one cuBLAS handle. Reuse means computing fresh results into the same storage, not reusing another request's hidden values.
- **Capacities:** `prefill_capacity` (largest encoded prompt), `batch_capacity` (runtime max simultaneous requests), `token_capacity` (the larger, for row buffers).
- **Sizing:** sort required page budgets and count the largest group of smallest budgets that fits. This only sizes scratch; the queue stays FIFO.
- **Growing capacities** frees the old buffer set first. Updating the recorded capacity without reallocating would let kernels write past the old allocation.

| Storage | Earlier contents | Safe later use |
|---|---|---|
| `normalized_gpu` | Input RMSNorm output | Attention output, after Q/K/V read it |
| `projection_gpu` | Q | Attention output projection, after attention read Q |
| `projection_gpu` | Attention output projection | MLP down projection, after the first residual read it |
| `gate_gpu` | Gate projection | SwiGLU result, after consuming the gate values |

- **The rule:** overwrite a value only after its last reader has finished. The residual's base hidden state must survive until its update is added, and the normalized input must survive both gate and up.
- **Ordered execution today:** CUDA and cuBLAS calls run in order, and decode synchronizes after each layer. Adding independent streams would need explicit dependencies first.
- **The KV pool has a different lifetime:** it keeps history across steps, while scratch is overwritten each operation.
- **Only dense prefill** allocates `[32, T_capacity, T_capacity]` BF16 score scratch. Paged decode needs neither that nor room to gather a whole history.

### Completion and the first-token accounting trap

- **`prefill` already predicts the first token.** `accept_token` handles predictions from both prefill and decode, so they obey the same stop and budget rules.
- **Stop checks:** tokenizer EOT, EOS and `<|eom_id|>` (128008). A stop token completes the request and is **not** appended. Other predictions are appended, then the budget is checked.

| Work completed | Prediction | Visible tokens | Processed cache length |
|---|---|---|---|
| Prefill A, B, C | D | D | 3 |
| Decode D | E | D, E | 4 |
| Decode E | F | D, E, F | 5 |

- **Budget 3 ends after F is predicted.** Processing F would only help if another token were wanted.
- **`maximum_cached_tokens = P + G - 1`.** For `G = 1` prefill can finish the request with no decode. For an immediate stop prediction the response can have zero visible tokens.
- **`P` is the encoded Instruct prompt,** headers and special tokens included, not the word count. `P < 2048` is required and `G = min(requested, 2048 - P)`. Do not "allow one more token" because the last prediction is uncached.
- **On completion:** print the decoded response, release pages through `freeKvCache`, return credits, mark the slot `-1`. The CLI prints finished responses; it does not stream tokens.

### Static versus continuous scheduling

```flow
llm-sched
```

*Both policies use the same batched decode. They differ in **when waiting requests are admitted**.*

Assume A and B are admitted. A needs two more decode steps, B needs six, C waits, and there are enough page credits for C once A ends.

**Static batching:** admit a group, wait for the whole group to finish.

```text
Decode round   1  2  3  4  5  6
Slot 0         A  A  -  -  -  -
Slot 1         B  B  B  B  B  B
C waiting      C  C  C  C  C  C     -> after round 6: prefill C, start the next group
```

- **Finished requests leave the packed batch.** No fake rows run for them, but the freed slot sits idle until the group drains, so the batch shrinks and useful GPU work falls.

**Continuous batching:** check admissions between decode iterations.

```text
Decode A+B -> Decode A+B -> A completes
                               |
                            Prefill C   (B waits)
                               |
Decode C+B -> Decode C+B -> Decode C+B -> ...
```

- **Membership changes over time.** With different response lengths this keeps capacity busy.
- **Each admission still costs one serial prefill.** A long prefill delays B's next token, and several admissions run several prefills before the next decode. The code does not overlap prefill with decode, chunk prefills, or serve asynchronously.

```text
If continuous mode OR every current slot is empty:
    Admit FIFO requests while there are free slots and enough page credits.
    Prefill each admitted prompt; handle its first prediction.
Pack only active slots into token IDs, cache pointers and row mappings.
If nobody is active and the queue is empty: finish.
Otherwise run one batched decode step.
Map output rows back to requests and handle completions.
Repeat.
```

- **In continuous mode** a request that finishes during prefill frees its slot at once. Static mode tries one admission per slot, then waits for the group.

### The shared pool and page arithmetic

- **Original two-slot cache:** `2 x 512 x 2 bytes = 2048` bytes per token per layer; `x 16 = 32 KiB` per token; a full 2,048-token sequence is 64 MiB; two slots are 128 MiB. Short requests used a fraction of that.
- **Current pool:** one shared 128 MiB allocation by default. More input requests do not multiply it.

```text
K half: [16, 512] BF16 = 16,384 bytes     V half: same     page = 32,768 bytes = 32 KiB
128 MiB / 32 KiB = 4,096 physical pages
2,048 / 16 = 128 logical pages per sequence per layer
16 layers x 128 = 2,048 pages for one full-context cache
```

- **`KVBlockTable`:** `[16, 128]` page IDs per sequence, `-1` when unassigned. Layer 0 might map logical pages 0, 1, 2 to physical 5, 1, 7. Position 33 is logical page 2, offset 1, so physical page 7 at token offset 1. Layer 1 has its own mapping.
- **This is an application-managed mapping,** inspired by virtual memory. It is not OS page faulting and does not spill to CPU RAM. The pool is one contiguous GPU allocation.

### Admission credits prevent pool exhaustion

```flow
llm-credits
```

- **Lazy assignment alone is not enough.** Several growing requests could each hit a page boundary later with no pages left.
- **So each admitted request commits credits for its whole budget:**

```text
cached_budget   = P + G - 1
pages_per_layer = ceil(cached_budget / 16)
required_pages  = pages_per_layer x 16
admit if        required_pages <= pool_page_count - committed_pages
```

- **Example, `P = 40`, `G = 25`:** the largest prefix is 64 tokens, so 4 pages per layer, 64 pages, 2 MiB of credits. Prefill assigns only 3 per layer (48 pages, 1.5 MiB). At position 48 a new page per layer is taken **from credits already committed**.
- **Credits and assigned pages differ.** Unused credits were never physical pages, and an early finish releases both.
- **FIFO:** a large head request is not skipped for smaller ones behind it, which can leave capacity temporarily unused. A request whose whole budget exceeds the pool is rejected at the start, with a message suggesting a smaller budget or bigger pool.
- **Result:** active requests always have room to finish, with no preemption, CPU swapping or recomputation. **Cost:** conservative concurrency, because a large allowance holds credits even if the model stops early.

### Direct paged attention: threads, heads and addresses

- **Grid `[B, 32]`, 64 threads per block.** `blockIdx.x` is the packed row, `blockIdx.y` the query head, `threadIdx.x` one of the 64 head components.
- **GQA:** query heads 8, 9, 10, 11 all read KV head 2, with distinct queries and outputs.
- **Valid history** is `position_ids[row] + 1`, including the token just appended. The last page is read only up to the valid count.
- **Element offsets** in the BF16 pool for physical page `p`, token offset `t`, KV head `h`, component `d`:

```text
page_start  = p * (2 * 16 * 512)
key_index   = page_start + t * 512 + h * 64 + d
value_index = key_index + (16 * 512)
```

- **Each thread multiplies its Q component by the matching K component.** Warp shuffles reduce each 32-thread half; shared memory joins them into the 64-component dot product. Dividing by 8 applies the scale.
- **Example with scores `[1, 2, 1]` and values `[10, 20, 40]`:**

| Position | Running max | Correction | New weight | Denominator | Weighted sum |
|---|---|---|---|---|---|
| First | 1 | 0 | 1 | 1 | 10 |
| Second | 2 | 0.367879 | 1 | 1.367879 | 23.678794 |
| Third | 2 | 1 | 0.367879 | 1.735759 | 38.393972 |

- **Result `38.393972 / 1.735759 = 22.1194`,** the same as normalizing `[exp(-1), 1, exp(-1)]` together. Real attention runs this for all 64 components.
- **Crossing a page boundary** changes the K/V address, not the math. The kernel keeps `m`, `l` and `a` and follows the next logical page. Normalizing each page separately and averaging would generally be wrong, because pages carry different total softmax mass.
- **Limits:** it still visits every valid cached position per head, and the two-warp block with a serial position loop is a teaching kernel, not a tuned production one.

### Running the scheduler and reading its statistics

```bash
# Continuous batching is the default; each request gets up to 64 new tokens.
./build/samir-vllm --continuous --stats "Say hello." 64 "Explain GQA." "What is RoPE?"

# Admit a new group only after the previous group has drained.
./build/samir-vllm --static --stats "Say hello." 64 "Explain GQA." "What is RoPE?"

# Same workload, smaller shared pool.
./build/samir-vllm --kv-cache-mib 8 --stats "Say hello." 64 "Explain GQA." "What is RoPE?"
```

- **Flags come first.** The first positional argument is a prompt, the second is the output budget, the rest are more prompts. One budget applies to every request, before context clamping. Use `--` before a prompt that begins with `--`.

| `--stats` field | Meaning |
|---|---|
| `pool_bytes` | Bytes in the shared KV pool |
| `pool_pages` | Physical 32 KiB pages in it |
| `peak_active` | Most simultaneously admitted requests, including during prefill |
| `max_decode_batch` | Largest number of rows passed to decode |
| `peak_pages` | Most physically assigned pages observed |
| `admission_waits` | Failed FIFO-head attempts because credits did not fit |
| `final_free_pages` | Pages returned at the end |

- **`peak_active` can exceed `max_decode_batch`:** a request may finish on its prefill prediction and never enter decode.
- **`admission_waits` counts attempts,** not elapsed time or distinct blocked jobs.
- **`final_free_pages` should equal `pool_pages`.** The engine checks that all pages and credits returned. The pool figure excludes weights, scratch and tables.

### Correctness and performance checks

- **Plausible text is not proof** that packed rows use the right cache. Compare intermediate tensors and logits with an independent implementation on the same checkpoint and encoded IDs.
- **Exercise:** different prompt lengths, a request finishing while another continues, replacing a low-numbered slot, appends across positions 15/16 and 31/32, a budget of 1, an immediate stop, early page release, FIFO waits, and a budget larger than the whole pool.
- **For paged attention,** gather only the valid K/V prefix and compare a dense FP32-softmax result to the paged result within a justified tolerance. Match the GQA mapping, RoPE positions, scale and inclusion of the current token. `gatherKvCache` is kept as that reference helper.
- **BF16 projections can round differently at different batch sizes.** Near-tied logits can flip greedy argmax and make generations diverge. The smallest-ID rule only settles **exact** ties, so it does not make results batch-invariant. Inspect numerical error and the top-logit gap.
- **Measure separately:** queue delay, prompt time, inter-token gaps, total throughput. A bigger decode batch can raise total tokens/second while serial prefill delays a continuing user's next token.

### Reading the code with a purpose

1. `Request`, `KVCache`, `KVBlockTable`, `InferenceBuffers`: ownership.
2. `main`: chat formatting and budget clamping.
3. Start of `generateRequests`: credits and runtime sizing.
4. `accept_token`: completion and page release.
5. The admission loop, then `active_slots`, then returned-row mapping.
6. `decode`: packed rows, positions, uploaded tables.
7. `appendKvCache` and `KVPageAllocator::reserve`: physical storage changes.
8. `pagedAttentionKernel`: direct page traversal.

```text
The scheduler decides which requests may run.
The page allocator supplies their storage.
Attention follows each row's mappings to read that request's context.
Batching shares model computation; every row keeps its own identity, positions and history.
```

## Check the arithmetic (runnable)

This script reproduces the cache and batching numbers: KV bytes per token, page and pool sizes, the page mapping of position 33, the admission credits example, the online softmax table, and the generation accounting. It needs only Python.

```python
import math

# ---- KV cache sizing and pages
layers, kv_heads, hd, b = 16, 8, 64, 2
per_token = 2 * layers * kv_heads * hd * b
print("KV bytes per token:", per_token, "=", per_token // 1024, "KiB | 2048 tokens:", per_token * 2048 // 2 ** 20, "MiB | with 32 KV heads:", per_token * 4 * 2048 // 2 ** 20, "MiB")
page = 2 * 16 * 512 * 2
pool = 128 * 2 ** 20
print("page bytes:", page, "| pool pages:", pool // page, "| logical pages per layer:", 2048 // 16, "| full-context pages:", 16 * (2048 // 16))
print("16-token span over 16 layers:", 16 * page // 1024, "KiB")
print("position 33 -> logical page", 33 // 16, "offset", 33 % 16)

# ---- admission credits: P=40, G=25
P_, G_ = 40, 25
cached = P_ + G_ - 1
per_layer = -(-cached // 16)
print("max cached tokens:", cached, "| pages/layer:", per_layer, "| credits:", per_layer * 16, "pages =", per_layer * 16 * page / 2 ** 20, "MiB",
      "| prefill assigns:", -(-P_ // 16) * 16, "pages =", -(-P_ // 16) * 16 * page / 2 ** 20, "MiB")

# ---- online softmax versus two-pass
scores, values = [1.0, 2.0, 1.0], [10.0, 20.0, 40.0]
m, l, a = -math.inf, 0.0, 0.0
print("step: m, correction, weight, l, a")
for s, v in zip(scores, values):
    m_new = max(m, s)
    corr = 0.0 if m == -math.inf else math.exp(m - m_new)
    w = math.exp(s - m_new)
    l = l * corr + w
    a = a * corr + w * v
    m = m_new
    print(f"  {m:.0f}, {corr:.6f}, {w:.6f}, {l:.6f}, {a:.6f}")
two_pass = sum(math.exp(s - max(scores)) * v for s, v in zip(scores, values)) / sum(math.exp(s - max(scores)) for s in scores)
print("online:", round(a / l, 4), "| two-pass:", round(two_pass, 4))

# ---- generation accounting
T_, B_ = 3, 2
print("prompt 3, budget 2: processed prefix", T_ + B_ - 1, "| decode passes", B_ - 1)
# ---- batching examples
print("decode rows: tokens [D, O], positions [3, 5], lengths after [4, 6]")
print("throughput illustration:", round(1000 / 10), "tok/s vs", round(2 * 1000 / 12), "tok/s; per-user gap 10 ms vs 12 ms")
```

```text
KV bytes per token: 32768 = 32 KiB | 2048 tokens: 64 MiB | with 32 KV heads: 256 MiB
page bytes: 32768 | pool pages: 4096 | logical pages per layer: 128 | full-context pages: 2048
16-token span over 16 layers: 512 KiB
position 33 -> logical page 2 offset 1
max cached tokens: 64 | pages/layer: 4 | credits: 64 pages = 2.0 MiB | prefill assigns: 48 pages = 1.5 MiB
step: m, correction, weight, l, a
  1, 0.000000, 1.000000, 1.000000, 10.000000
  2, 0.367879, 1.000000, 1.367879, 23.678794
  2, 1.000000, 0.367879, 1.735759, 38.393972
online: 22.1194 | two-pass: 22.1194
prompt 3, budget 2: processed prefix 4 | decode passes 1
decode rows: tokens [D, O], positions [3, 5], lengths after [4, 6]
throughput illustration: 100 tok/s vs 167 tok/s; per-user gap 10 ms vs 12 ms
```

- **Online versus two-pass:** both give 22.1194.
- **Credits:** 64 pages (2 MiB) committed, 48 pages (1.5 MiB) assigned at prefill.
- **Pool:** 4,096 pages of 32 KiB in 128 MiB.
