# Inference engines and runners

- An **engine** executes the model.
- A **runner** wraps an engine with downloads, an API and a UI.
- Both sit on a **GPU software stack** (CUDA, ROCm, Vulkan, Metal) that talks to the hardware.

```flow
llm-stack
```

## The GPU software stacks

### CUDA (NVIDIA)

- **What it is:** NVIDIA's platform for programming its GPUs: a compiler, math libraries (cuBLAS and others) and a runtime.
- **Why it dominates:** the widest engine and fine-tuning support. TensorRT-LLM and FlashAttention are CUDA-only.
- **Where it runs:** RTX cards, DGX Spark, data center GPUs.
- **Not on:** Apple silicon, Radeon, Strix Halo.
- **Check:** your driver and CUDA toolkit versions match what the engine build expects.

### ROCm and HIP (AMD)

- **What it is:** AMD's GPU compute stack. **HIP** is the CUDA-like programming layer.
- **HIP is not a drop-in CUDA:** AMD's HIPIFY tools translate source, but ports usually need manual work.
- **Reality check:** "Radeon" does not mean "same as RTX". Support depends on the exact card, the OS and the engine. Ollama's ROCm list on Windows, for example, covered only some cards when checked.
- **Linux first:** ROCm support is strongest on Linux.
- **Vulkan is the easy fallback:** llama.cpp's Vulkan backend works across vendors with little setup, and on Strix Halo it can be a good first try.

### Vulkan

- **What it is:** a cross-vendor graphics and compute API from Khronos.
- **Use it for:** AMD and Intel GPUs when ROCm is awkward. Check decode and prefill speed against ROCm on your model.

### Metal and MLX (Apple)

- **Metal** is Apple's GPU API and the only GPU path on Apple silicon.
- **MLX** is Apple's open-source **array framework** (like NumPy plus autodiff) built on Metal. It keeps arrays in unified memory, so CPU and GPU work without copies. It is software, not a hardware architecture.
- **MLX-LM** is the package that runs and fine-tunes LLMs on MLX.
- **llama.cpp on a Mac** uses Metal by default.

## Engines: when to use each

| Engine | Use it for | Notes |
|---|---|---|
| llama.cpp | One user, most hardware, VRAM + RAM split | GGUF. Backends: CUDA, HIP, Vulkan, Metal, SYCL and more |
| MLX-LM | Apple silicon | Apple only; also LoRA |
| ExLlamaV3 | Fast quantized inference on Nvidia (and AMD on Linux) | **ExLlamaV2 is archived**; use V3 |
| vLLM | Many concurrent users | Continuous batching, paged KV cache, OpenAI-compatible API |
| SGLang | Agents, structured output, shared prefixes | Alternative to vLLM |
| TensorRT-LLM | Maximum throughput on Nvidia data center GPUs | CUDA only; more setup effort |

```flow
llm-runner
```

## Runners and front ends

| Runner | Built on | Notes |
|---|---|---|
| Ollama | llama.cpp; MLX on Macs for supported models | Simple CLI and local API |
| LM Studio | llama.cpp; MLX on Macs | Desktop GUI; free, closed source |
| Jan | llama.cpp | Open-source desktop app. Update it: security advisories were published in Oct 2026 |
| KoboldCpp | llama.cpp | Single-binary app |
| llamafile | llama.cpp | "Download and run" single file |
| GPT4All | llama.cpp fork | **Unmaintained**: last release Feb 2025, and its backend lags upstream, so newer models fail. Skip for new work |

- **Division of labor that works:**
  - LM Studio to try and chat with models visually.
  - Ollama as the background API your code calls.
  - llama.cpp directly when you need a flag or a model the wrappers have not caught up with.
  - Unsloth when you want to fine-tune, then export and serve it back.
- **Unsloth is no longer fine-tuning only:** its newer desktop app also runs models.

## Starter commands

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

- `-ngl 99` means "offload as many layers as possible to the GPU". Lower it when the model does not fit.
- `-c 8192` sets the context length, which sets KV cache size.
