# Sources and corrections

*Checked 31 December 2026. Prices move; confirm before buying.*

## Specs and prices used

| Claim | Source |
|---|---|
| Mac Studio M5 Max: 614 GB/s (40-core GPU), 460 GB/s (32-core); up to 128 GB. M5 Ultra: 1.2 TB/s, up to 512 GB | [Apple Support, Mac Studio tech specs](https://support.apple.com/en-us/128107) |
| DGX Spark: GB10, 20-core Arm, 128 GB LPDDR5x 273 GB/s, NVLink-C2C, ConnectX-7 | [NVIDIA DGX Spark page](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and [partner spec listing](https://scan.co.uk/products/nvidia-dgx-spark-personal-ai-supercomputer-gb10-blackwell-superchip-4tb-ssd-128gb-lpddr5x-connectx7) |
| Unsloth on Mac trains with MLX; Studio needs Apple Silicon (M1+) and macOS 14+; bitsandbytes 4-bit to MLX conversion exists in newer unsloth-zoo (older versions error); LoftQ and PiSSA unsupported on Apple Silicon per the Studio screen in the notes | [Unsloth: fine-tune on a Mac](https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/fine-tune-on-mac), [Unsloth requirements](https://docs.unsloth.ai/get-started/installing-+-updating/hardware-requirements), [unsloth-zoo commit 797b791](https://github.com/unslothai/unsloth-zoo/commit/797b791fc92a68a062be0e4d5b16452e1a619137) (as of 2 Jan 2027) |
| Part 0 to 9 notes of a C++/CUDA Llama 3.2 1B engine (concepts, SafeTensors loading, embedding gather, RMSNorm, RoPE, Q/K/V, attention, SwiGLU MLP, KV cache, paging, batching); Llama 3.2 1B config: 16 layers, hidden 2048, 32/8 heads, head dim 64, MLP 8192, vocab 128256, rope theta 500000 with llama3 scaling (factor 32), tied embeddings, bfloat16 | Video series: [AI inference as simply as possible](https://youtu.be/ef0mOukUE6U), [loading weights](https://youtu.be/39_gWVbYgB4), [embedding gather](https://youtu.be/0V1lVIzGyqs), [RMSNorm](https://youtu.be/my8VrOUVWo0), [RoPE](https://youtu.be/4gL0hd9UEAY), [Q/K/V with cuBLAS](https://youtu.be/8_HJH7pbw78), [self-attention](https://youtu.be/tTULacSPXkc), [feed-forward and SwiGLU](https://youtu.be/HjllfB1IPrE), [decode and KV cache](https://youtu.be/yFwPpH1Hb14), [static and continuous batching](https://youtu.be/ei3M0Ex0qHA) (links as given in the author's notes; not opened here). Config read from [unsloth/Llama-3.2-1B-Instruct config.json](https://huggingface.co/unsloth/Llama-3.2-1B-Instruct/blob/main/config.json) (as of 2 Jan 2027) |
| DGX Spark price $6,950, up from $3,999 at launch | [DigiAlps price tracker, 25 Dec 2026](https://digialps.com/dgx-spark-price-which-models-fit) citing NVIDIA US Marketplace |
| NVLink-C2C: 900 GB/s, 7x PCIe 5.0 x16 (Grace Hopper) | [NVIDIA Technical Blog: Grace Hopper architecture](https://developer.nvidia.com/blog?p=57192) |
| RTX 5090: 32 GB GDDR7, 1,792 GB/s, $1,999 MSRP | [RunPod RTX 5090 guide](https://runpod.io/articles/guides/nvidia-rtx-5090) |
| RTX 5090 street price $6,999.99 | [MaxMyBuild price page](https://maxmybuild.com/graphics-cards/geforce-rtx-5090) |
| Ryzen AI Max+ 395: 128 GB LPDDR5x-8000, 256 GB/s, $4,000 developer box | [AMD product page](https://amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html) and [TechPowerUp review](https://techpowerup.com/review/amd-ryzen-ai-max-395-strix-halo-mini-pc/single-page.html) |
| Strix Halo GPU memory limits (96 GB Windows, ~112 GB Linux) | [XERJ sizing guide](https://xerj.org/science/strix-halo-ryzen-ai-max-395-llm-vram-calculator) (third party) |
| Radeon AI PRO R9700: 32 GB, 640 GB/s, 300 W | [BestLLMFor guide](https://bestllmfor.com/guide/radeon-ai-pro-r9700-32-go-ia-locale) |
| ExLlamaV2 archived; development moved to ExLlamaV3 | [ExLlamaV2 repository](https://github.com/turboderp/exllamav2) |
| GPT4All last release Feb 2025; maintenance mode | [GPT4All releases](https://github.com/nomic-ai/gpt4all/releases/latest) and [status review](https://bestfreewebresources.com/gpt4all-2026-still-maintained) |
| llama.cpp backends (CUDA, HIP, Vulkan, Metal, SYCL) | [llama.cpp build docs](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md) |
| MLX, Ollama and LM Studio on Apple silicon | [MLX vs llama.cpp guide](https://acta.ai/blogs/mlx-vs-llama-cpp-apple-silicon) (third party) |
| CUDA, ROCm, Vulkan, Metal support overview | [Stack comparison, 2026](https://myaihardware.com/deep-dive/cuda-vs-rocm-vs-sycl-vs-metal-vs-vulkan-2026) (third party) |

- **Rules of thumb, not from these pages:** overhead of 1 to 3 GB, real decode at 60 to 85% of ceiling, quantization bit widths, the formulas and the command examples.
- **PCIe rates** (about 32 GB/s for 4.0 x16, about 64 GB/s for 5.0 x16 per direction) are standard link rates, not measurements.

## Corrections to the original notes

| Original | Problem | Corrected |
|---|---|---|
| 40 GB model: RTX 4090 25 tok/s, RTX 5090 44 tok/s | It does not fit in 24 GB or 32 GB | With overflow in system RAM a 5090 tops out near 7 tok/s |
| "40B model" read as 40 GB | 40B counts parameters, not bytes | About 80 GB at FP16, 20 to 24 GB at 4-bit |
| Bandwidth / weights = token speed | A ceiling for single-user decode only | Plan on roughly 60 to 85% (rule of thumb) |
| RTX is nearly 50x faster than Apple | Far too high | A 5090 is about 2.9x an M5 Max and 1.5x an M5 Ultra by bandwidth |
| Apple is "a little slower" | Depends on the chip | M5 Ultra (1.2 TB/s) has more bandwidth than an RTX 4090 (1,008 GB/s) |
| DGX Spark listed under Intel + Nvidia | Its CPU is Arm | 20-core Arm CPU + Blackwell GPU |
| DGX Spark "NVLink" | NVLink-C2C is the on-package CPU-GPU link; classic NVLink is GPU to GPU | Two Sparks connect over ConnectX-7 |
| NVLink-C2C "5x PCIe 5" (chat) | NVIDIA's figure is 7x, for Grace Hopper | 900 GB/s, about 7x PCIe 5.0 x16; no published GB10 figure found |
| VRAM + RAM "share" weights | Layers are split | The slow part dominates |
| MLX "architecture" | MLX is software | Apple's array framework on Metal |
| M5 Max memory "48 to 128 GB" | Base M5 Max has 36 GB | 36, 48, 64 or 128 GB |
| M5 Max Mac Studio 128 GB price $5,399 (chat) | Not verified; sources conflict | Check apple.com |
| Strix Halo box $3,649 (chat) | Not verified | AMD's own box is $4,000 |
| GPT4All "looks dormant" | More specific facts exist | Unmaintained since Feb 2025; its llama.cpp fork lags |
| Unsloth is fine-tuning only (chat) | Outdated | The current app also runs models |
| Strix Halo GPU cap "about 96 GB" | OS dependent | 96 GB Windows; about 112 GB Linux (third party) |
