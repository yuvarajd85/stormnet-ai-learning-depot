# Hardware requirements and architectures

*Specs and prices as of 31 December 2026. Sources on the last page. Ceilings here are arithmetic, not benchmarks.*

**One sentence to hold on to:** memory **capacity** decides whether a model runs. Memory **bandwidth** caps how fast it generates. Compute mostly decides how fast it reads your prompt.

```flow
llm-capbw
```

## Two architectures

- **Discrete:** CPU and GPU are separate chips with **separate memory**. Examples: RTX, Radeon.
- **Unified:** CPU and GPU share **one memory pool**. Examples: Apple silicon, DGX Spark, Ryzen AI Max.
- Everything else (PCIe, NVLink-C2C, CUDA, ROCm) is a detail of how these two work.

## 1. Discrete GPU + CPU

```flow
llm-discrete
```

- **Two memory pools**
  - VRAM on the card: fast (about 450 to 1,800 GB/s) but small (8 to 32 GB on consumer cards). Fixed at purchase.
  - System RAM: large and upgradeable but slow (DDR5 dual channel, about 96 GB/s).
- **The PCIe link** is the only road between them.
  - What it is: a serial bus on the motherboard. A GPU normally uses 16 lanes (x16).
  - Standard per-direction rates: PCIe 4.0 x16 is about 32 GB/s, PCIe 5.0 x16 about 64 GB/s.
  - That is roughly 15 to 50 times slower than VRAM itself.
- **When the model fits in VRAM, PCIe is almost idle.** It carries the one-time load, then only tokens and small activations.
- **When it does not fit, you "offload layers"** (llama.cpp `-ngl`; Ollama and LM Studio "offload to CPU").
  - Layers in RAM run on the CPU at RAM speed, or their weights cross PCIe every token.
  - Either way that fraction runs at RAM or PCIe speed, not VRAM speed.

```flow
llm-pcie
```

### Worked example: a 40 GB model on an RTX 5090

- The 5090 has 32 GB, so about 28 GB of weights go to VRAM and 12 GB spill to DDR5.
- **Times add, not bandwidths.**

```text
t_vram = 28 GB / 1792 GB/s = 0.0156 s
t_ram  = 12 GB /   96 GB/s = 0.1250 s
ceiling = 1 / (0.0156 + 0.125) = about 7.1 tok/s
```

- The 30% of weights in RAM take **89%** of the time.
- The model "looks like" it should reach 1792 / 40 = 45 tok/s. It cannot, because it does not fit.

```flow
llm-spill
```

### Multi-GPU on consumer cards

- Consumer cards have no NVLink. Layers are split across cards (pipeline split) and activations hop over PCIe.
- It adds **capacity**, not single-user speed: one token still passes through the cards in turn.
- Example: 42 GB across two RTX 3090s (936 GB/s each) has a ceiling near 936 / 42 = 22 tok/s, not 44.

## 2. Unified memory

- **No VRAM, no PCIe between CPU and GPU.** Both processors address the same physical memory.
- **Why it matters:** the model's size, not raw compute, is usually the binding constraint. A single pool of 128 GB or more lets big models load at all.
- **The trade-off:** bandwidth per pool is usually lower than top discrete VRAM.

### 2a. Apple silicon

```flow
llm-apple
```

- **Memory on the package.** LPDDR5X chips sit next to the SoC with a very wide interface. Short distance plus wide bus gives high bandwidth at low power. The cost: RAM is soldered and cannot be upgraded.
- **One address space.** A buffer the CPU allocates has the same address for the GPU. No copy RAM to PCIe to VRAM: the GPU just gets a pointer.
- **Hardware coherency.** The fabric and shared system cache keep all processors consistent. Software does not manage transfers.
- **Bandwidth grows with tier** because bigger chips have wider memory interfaces.

| Chip (Mac Studio, 2026) | Memory options | Bandwidth |
|---|---|---|
| M5 Max, 32-core GPU | 36 GB | 460 GB/s |
| M5 Max, 40-core GPU | 48, 64, 128 GB | 614 GB/s |
| M5 Ultra | 96, 256, 512 GB | 1.2 TB/s |

- **Not all memory is GPU memory.** macOS keeps some for the system and limits how much the GPU can wire down by default. The limit is a software policy and can be raised, but check the current setting for your macOS version.
- **Software:** Metal, with MLX or llama.cpp on top. CUDA-only libraries do not run.

### 2b. NVIDIA DGX Spark (GB10) and NVLink-C2C

```flow
llm-spark
```

- **What it is:** a 20-core Arm CPU (10 Cortex-X925 + 10 Cortex-A725) and a Blackwell GPU in one package, sharing 128 GB of LPDDR5x at 273 GB/s.
- **NVLink-C2C** ("chip-to-chip") is NVIDIA's on-package link between the CPU and GPU dies.
  - **Coherent:** each side can cache and access the other's memory, so there are no explicit copies.
  - **Not the same as NVLink:** classic NVLink links GPUs to each other across cards. C2C links dies inside one package.
  - **How fast:** NVIDIA's Grace Hopper documentation gives 900 GB/s total bidirectional bandwidth, about **7x** a PCIe 5.0 x16 link. I did not find a published figure for the GB10 in the Spark, so do not assume the same number.
- **Clustering is separate.** Two Sparks connect over ConnectX-7 (200 Gb/s) networking, not NVLink.
- **Strengths:** capacity, CUDA and the full NVIDIA stack, a dev box that matches data center software.
- **Weakness:** 273 GB/s caps decode. A 40 GB model has a ceiling near 6.8 tok/s.
- **Price (NVIDIA US marketplace, 25 Dec 2026):** $6,950 for 128 GB / 4 TB. It launched at $3,999 and rose twice because of memory costs. A 64 GB model also exists.

### 2c. AMD Ryzen AI Max+ 395 (Strix Halo)

```flow
llm-strix
```

- 16 Zen 5 cores, a Radeon 8060S GPU (40 CUs) and an NPU on one package, sharing up to 128 GB of LPDDR5X-8000 on a 256-bit bus.
- **Bandwidth:** about 256 GB/s theoretical. This is derived from the interface; measured is lower.
- **GPU share of memory depends on the OS:** Windows allows up to 96 GB; a third-party guide reports about 112 GB on Linux with kernel parameters.
- **Software:** ROCm or Vulkan. No CUDA.
- **Price:** AMD's own Ryzen AI Halo developer box is $4,000 (TechPowerUp review). Other mini PCs use the same chip.
- **Why buy it:** the cheapest route to 128 GB on x86. Decode is slow, like the Spark.

## 3. Bandwidth ladder

```flow
llm-ladder
```

- Read it top to bottom: every step down is where a token gets slower.
- A spilled layer drops from VRAM speed to RAM speed, and PCIe is the narrowest part of the road.

## 4. Capacity versus bandwidth

- **Capacity** answers: *will it load?*
- **Bandwidth** answers: *how fast will it generate?*
- The two are in tension. The biggest pools have lower bandwidth than the fastest small ones.

Ceilings are `bandwidth / model size` for a dense model at batch 1. They are **not benchmarks**; real decode is often 60 to 85% of the ceiling.

| Hardware | Memory (GB) | Bandwidth (GB/s) | 20 GB model | 40 GB model |
|---|---|---|---|---|
| RTX 5090 | 32 | 1,792 | 90 | does not fit |
| RTX PRO 6000 | 96 | 1,792 | 90 | 45 |
| RTX 4090 | 24 | 1,008 | 50 | does not fit |
| RTX 3090 | 24 | 936 | 47 | does not fit |
| Radeon AI PRO R9700 | 32 | 640 | 32 | does not fit |
| Radeon RX 9070 XT | 16 | 640 | does not fit | does not fit |
| Apple M5 Ultra | 96 to 512 | 1,200 | 60 | 30 |
| Apple M5 Max (40-core GPU) | 48 to 128 | 614 | 31 | 15 |
| DGX Spark | 128 | 273 | 14 | 7 |
| Ryzen AI Max+ 395 | up to 128 | 256 | 13 | 6 |

The table is produced by `compare.py` in the sizing page and the numbers match.

## 5. The 128 GB comparison

- A "128 GB" label hides how different these four routes are.
- Discrete cards reach 128 GB only by **pooling**: layers split across cards over PCIe. That is not one coherent pool, and cross-card traffic taxes every token.

| | Apple Mac Studio M5 Max | DGX Spark | Ryzen AI Max+ 395 | 4x RTX 5090 (pooled) |
|---|---|---|---|---|
| Memory | 128 GB unified | 128 GB unified | 128 GB unified | 4 x 32 GB GDDR7 |
| Bandwidth | 614 GB/s | 273 GB/s | ~256 GB/s | 1,792 GB/s per card |
| CPU-GPU link | on-die fabric | NVLink-C2C | on-package | PCIe per card |
| Software | Metal, MLX | CUDA | ROCm, Vulkan | CUDA |
| Verified price | check apple.com | $6,950 | $4,000 (AMD box) | 4 x ~$7,000 GPUs alone |

- **RTX 5090 street price:** $6,999.99 at Newegg on the date checked, against a $1,999 launch MSRP. A memory shortage inflated 2026 GPU prices.
- **RTX PRO 6000 (96 GB):** about $17,000 on trackers (lowest seen $16,999).
- **Mac Studio M5 Max 128 GB:** I could not verify the exact US price. Sources conflict, so check Apple.

## 6. Reading the table

- **Cheapest 128 GB box:** Strix Halo.
- **Fastest decode at 128 GB:** Apple (614 GB/s, more than 2x Spark or Strix Halo).
- **Fastest if it fits in one card:** RTX, by far, but only 32 GB per card.
- **Best software ecosystem:** NVIDIA (CUDA), then Apple for inference, then AMD.

**Try it:** `Sizing math` has the script. Change the bandwidth and model size and compare against your own `llama-bench` run.
