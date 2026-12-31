# Quantization

Quantization stores weights in fewer bits. It **saves memory** and **raises decode speed** (fewer bytes to read per token), and it can cost quality.

```flow
llm-quant
```

## Memory savings

| Format | Approx. bits per weight | 70B weights | Typical use |
|---|---|---|---|
| FP16 / BF16 | 16 | 140 GB | Reference quality |
| Q8_0 | 8.5 | 74 GB | Near reference |
| Q6_K | 6.6 | 58 GB | High quality |
| Q5_K_M | 5.7 | 50 GB | Good balance |
| Q4_K_M | 4.8 | 42 GB | Common default |
| Q3_K_M | 3.9 | 34 GB | Noticeable loss is likely |

- Bit widths are approximate and vary by model.
- The "70B weights" column is `70 x bits / 8`.

## File formats and the engines that read them

| Format family | Main engines |
|---|---|
| GGUF | llama.cpp and apps built on it |
| AWQ, GPTQ | vLLM, SGLang |
| EXL3 | ExLlamaV3 (EXL2 files do not work in V3) |
| MLX quantized | MLX-LM |

- Neither GGUF nor MLX engines read the other's quantized files.

## Quality trade-offs

- **Judge a quant on your own evaluation set.** Perplexity alone will not show tool-calling or extraction failures.
- **A smaller model at higher precision can beat a larger one at very low precision.** Test both.
- **Q4 is the usual starting point;** go up if quality drops on your task, down only if memory forces it.
- **KV cache quantization** is separate. It cuts cache memory at some quality risk, which matters most for long context and many users.

## Example: pick a quant for a 24 GB card

- Goal: a 32B model, 8K context, one user.
- Weights at Q4_K_M: `32 x 4.8 / 8 = 19.2 GB`.
- Add KV (about 2 GB) and overhead (about 2 GB): about 23 GB. It barely fits.
- Q5_K_M would be `32 x 5.7 / 8 = 22.8 GB` and would not fit.
- Result: Q4_K_M, or shorten context, or move to a 32 GB card.
