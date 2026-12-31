# Fine-tuning tools: LoRA and QLoRA

- **Training needs far more memory than inference.** On top of the weights come gradients, optimizer state and activations.
- **LoRA** trains small adapter matrices and **freezes the base model**.
- **QLoRA** does the same with a **4-bit quantized frozen base**, so a bigger model fits one GPU.

## The LoRA math

```text
W' = W + (alpha / r) * B * A
A: r x d_in      B: d_out x r      r is the rank (e.g. 16)
```

- **Trainable parameters per layer:** `r x (d_in + d_out)` instead of `d_in x d_out`.
- **Example:** for a 4096 x 4096 layer with r = 16, that is `16 x 8192 = 131,072` instead of `16,777,216`, under 1%.
- **At inference** the adapter can be merged back into `W`, so there is no extra cost.

## Hyperparameters in detail

Example configuration used below:

| Group | Setting | Value |
|---|---|---|
| Training | Epochs | 0 |
| | Batch size | 2 |
| | Learning rate | 0.0005 |
| | Optimizer | AdamW |
| | Max steps | 30 |
| | Context | 32768 |
| | Warmup steps | 3 |
| LoRA | Rank | 16 |
| | Alpha | 16 |
| | Dropout | 0 |
| | Variant | lora |

- Field meanings follow Hugging Face Trainer, TRL and PEFT, which most LoRA tools wrap.
- **Two settings are not in your list:** gradient accumulation and the learning-rate scheduler. I assume accumulation 1 and a linear schedule. Check your tool.

```flow
llm-hparams
```

*Click a node. Read left to right: data into a batch, a gradient for the adapter only, then the optimizer updates it, until the step limit.*

### One training step, in plain terms

- Take a **batch** of examples, each cut to the **context** length.
- Run them forward, compute the loss, run backward.
- Only the **LoRA adapter** receives gradients. The base model stays frozen.
- **AdamW** turns the gradient into an update, scaled by the **learning rate**.
- Repeat until **max steps** (or the last epoch).

### How long it runs: epochs and max steps

- **Epoch:** one full pass over your dataset.
- **Max steps:** a hard cap on optimizer updates.
- **Epochs 0 with max steps 30:** the run is governed by steps. In Hugging Face Trainer a positive `max_steps` overrides `num_train_epochs`, so 0 simply means "not used".
- **What 30 steps means here:** `2 sequences x 30 steps = 60` sequences seen (with accumulation 1).
- **Effect on outcome**
  - Too few steps: the model barely moves. Loss stays near its starting value and the behavior does not change.
  - Too many steps or epochs: **overfitting**. Training loss keeps falling, but the model memorizes the examples and gets worse on new inputs.
  - Small datasets: 1 to 3 epochs is the usual range. More epochs of the same few examples rarely helps.
- **Verdict for this config:** 30 steps is a **smoke test**. It proves the pipeline works end to end. It is too short to teach a new skill.
- **Rule:** set epochs for a real run, set max steps for a quick test. Do not set both and expect both to apply.

### Batch size

- **What:** sequences processed together in one forward and backward pass, per device.
- **Effective batch** = `batch size x gradient accumulation x number of GPUs`. Accumulation runs several small batches and sums their gradients before one update.
- **Effect on outcome**
  - Larger effective batch: less noisy gradients, steadier loss, but fewer updates per epoch.
  - Smaller: noisier, more updates, can generalize fine but can also be unstable at high learning rates.
- **Effect on memory:** activations scale with batch size x context. Batch 2 at 32,768 context is up to **65,536 tokens per step**.
- **Practical move:** if you hit out-of-memory, lower the batch size and raise accumulation. The effective batch stays the same.
- **Link to learning rate:** when you raise the effective batch, you can often raise the learning rate a little. When you lower it, lower the rate.

### Learning rate

- **What:** how big a step the optimizer takes along the gradient. **The single most sensitive setting.**
- **Your value:** `0.0005 = 5e-4`.
- **Typical LoRA range:** roughly 1e-4 to 3e-4. LoRA tolerates higher rates than full fine-tuning (often 1e-5 or lower), because only small adapters change. 5e-4 is on the **aggressive** side.
- **Effect on outcome**
  - Too low: loss falls slowly, the model barely changes in the steps you have. With only 30 steps this is the main risk, which is why a higher rate is defensible here.
  - Too high: loss spikes or goes to NaN, output turns to gibberish, or the model **forgets** what it knew (catastrophic forgetting).
- **Interaction with alpha/rank:** the update strength is the learning rate times the LoRA scale (below). Raising either raises the effective step.
- **How to tune:** change it by factors of about 2 to 3, one at a time, and watch the loss curve.

### Warmup steps

- **What:** the learning rate climbs from near 0 to its peak over the first N steps, instead of starting at full size.
- **Why:** at step 1 the optimizer's running statistics are empty and the adapter is freshly initialized. A full-size first step can be erratic.
- **Your value:** 3 of 30 steps, **10%** of the run. A common choice is 3 to 10%.
- **Effect on outcome**
  - No warmup with a high rate: early instability, sometimes a loss spike that never fully recovers.
  - Too long: wastes steps at low rate. Painful when the run is only 30 steps.
- **Schedule shape (assumed linear, to zero):**

| Step | Learning rate |
|---|---|
| 1 | 1.67e-04 |
| 2 | 3.33e-04 |
| 3 | 5.00e-04 (peak) |
| 4 | 4.81e-04 |
| 10 | 3.70e-04 |
| 20 | 1.85e-04 |
| 29 | 1.85e-05 |
| 30 | 0 |

### Optimizer: AdamW

- **What:** Adam keeps a running average of each weight's gradient (momentum) and of its square (scale), so each weight gets its own effective step size. **AdamW** applies weight decay separately from that update, which regularizes properly.
- **Why it is the default:** robust, and it works with little tuning on transformers.
- **Cost:** two extra values per trainable parameter. For this config that is about 0.34 GB of fp32 optimizer state (computed below), small because only the adapter is trained.
- **Effect on outcome**
  - Momentum smooths noisy gradients; the per-weight scaling means different layers train at sensible rates.
  - Related settings (usually left at defaults): betas, epsilon and **weight decay** (a pull toward smaller weights, useful against overfitting).
- **Variants you will see:** 8-bit AdamW and paged AdamW store the optimizer state in fewer bits or page it to CPU memory. They cut memory with a small quality risk. They matter more for full fine-tuning than for LoRA.

### Context length (max sequence length)

- **What:** the longest sequence per training example, in tokens. Longer examples are truncated.
- **Your value:** 32,768.
- **Effect on outcome**
  - **Truncation:** if your examples are shorter than the limit, nothing is cut. If longer, the tail is lost, and the model never learns the endings.
  - **What the model learns:** training at a long context can help long-document tasks, but only if your data is actually long. Padding short examples to 32,768 teaches nothing and wastes compute.
- **Effect on memory and speed**
  - Activation memory grows with `batch x context`. With memory-efficient attention it grows roughly linearly with context; without it, quadratically.
  - **This is usually the biggest memory lever.** The model weights stay the same, but 32,768 tokens x batch 2 can exhaust a consumer GPU.
- **Practical move:** set it to about the 95th percentile length of your examples, not the model's maximum. Raise it only when you need long-context behavior.

### LoRA rank (r)

- **What:** the inner dimension of the two adapter matrices `A (r x d_in)` and `B (d_out x r)`. **It sets adapter capacity.**
- **Your value:** 16.
- **Trainable parameters** scale linearly with r. Llama 3.1 8B, all linear layers:

| Rank | Trainable parameters |
|---|---|
| 8 | 20,971,520 |
| 16 | 41,943,040 (0.52% of 8.03B) |
| 64 | 167,772,160 |

- **Effect on outcome**
  - Low rank (4 to 8): small file, low memory, enough for **style, format, tone, simple tasks**.
  - Higher rank (32 to 128+): more capacity for **new knowledge or hard behaviors**, at more memory and more overfitting risk on small data.
  - **Diminishing returns:** beyond a point, extra rank rarely helps, and data quality matters more.
- **Rule of thumb:** start at 16. Raise it only if the model underfits (loss plateaus high) on clean data.

### LoRA alpha

- **What:** a scaling constant. The adapter's contribution is multiplied by `alpha / r`.
- **Your value:** alpha 16, rank 16, so the scale is **1.0**.
- **Effect on outcome**
  - Higher `alpha / r`: the adapter's update counts for more. It behaves like a higher learning rate for the adapter.
  - Lower: gentler, more conservative influence.
- **Why alpha is set relative to rank:** if you double r and leave alpha, the scale halves. Keeping `alpha = r` (scale 1) or `alpha = 2r` (scale 2) are the two common conventions.
- **Interaction:** do not tune alpha and learning rate blindly together, because they trade off. Change one.
- **Variant note:** rsLoRA changes the scale to `alpha / sqrt(r)`, which stabilizes higher ranks.

### LoRA dropout

- **What:** randomly zeroes a fraction of the adapter's inputs during training, as regularization.
- **Your value:** 0, so it is off.
- **Effect on outcome**
  - 0: fastest and simplest. Fine for short runs and large, varied data.
  - 0.05 to 0.1: helps when you see **overfitting** (training loss falls while validation loss rises), especially with small datasets and many epochs.
  - Too high: slows learning and adds noise, hurting a short run.
- **Verdict for this config:** 0 is sensible for a 30-step run. There is nothing to overfit yet.

### Variant: lora

- **What:** how the adapter is built and how the base weights are stored.
- **`lora`:** the base model is kept in 16-bit (bf16/fp16); only the adapter trains. Best quality per step, most memory.
- **`qlora`:** the base is quantized to 4-bit and frozen, the adapter trains in higher precision. Needs much less memory; small quality cost.
- **Others you may meet:** rsLoRA (scale `alpha / sqrt(r)`) and DoRA (splits the weight into magnitude and direction) change the adapter math for more stable or higher-quality results at some cost.
- **Choosing**
  - It fits in memory: use `lora`.
  - It does not: use `qlora`, which is what lets a 70B model train on one big GPU.

### Settings not in your list

- **Target modules:** which layers get adapters. "All linear" (attention and MLP) usually beats attention-only for quality.
- **Gradient accumulation:** see batch size.
- **Scheduler:** linear and cosine are common. The shape matters less than the peak rate and warmup.
- **Weight decay, max gradient norm (clipping):** stability knobs. Clipping at 1.0 is a common safety net against loss spikes.
- **Seed:** fix it so two runs are comparable.

### Symptom to knob

| What you see | Likely cause | First change |
|---|---|---|
| Loss does not move | rate too low, or too few steps | raise learning rate, or steps |
| Loss spikes or NaN | rate too high, no warmup | halve the rate, add warmup, clip gradients |
| Output gibberish or forgets skills | rate or alpha too high, too many steps | lower the rate or alpha, fewer steps |
| Training loss low, validation loss rising | overfitting | fewer epochs, add dropout 0.05, more data, lower rank |
| Plateaus high on clean data | underfitting | raise rank, more steps, check data |
| Out of memory | context and batch | lower context, lower batch and raise accumulation, use `qlora` |

### The arithmetic (runnable)

```python
batch, grad_accum = 2, 1          # grad_accum is not in the form; 1 is an assumption
max_steps, warmup, peak_lr = 30, 3, 5e-4
context, r, alpha = 32768, 16, 16

effective_batch = batch * grad_accum
print("effective batch (sequences/step):", effective_batch)
print("sequences seen in the whole run :", effective_batch * max_steps)
print("max tokens per step             :", effective_batch * context)
print(f"warmup share of the run         : {warmup / max_steps:.0%}")
print("LoRA scale alpha/r              :", alpha / r)

def lr_at(step):
    """linear warmup, then linear decay to 0 (assumed scheduler)"""
    if step <= warmup:
        return peak_lr * step / warmup
    return peak_lr * (max_steps - step) / (max_steps - warmup)

print("step: lr")
for s in (1, 2, 3, 4, 10, 20, 29, 30):
    print(f"{s:>4}: {lr_at(s):.2e}")

# trainable LoRA parameters, Llama-3.1-8B shapes (hidden 4096, kv 1024, ffn 14336, 32 layers)
mods = {"q": (4096, 4096), "k": (4096, 1024), "v": (4096, 1024), "o": (4096, 4096),
        "gate": (4096, 14336), "up": (4096, 14336), "down": (14336, 4096)}
per_layer = sum(r * (i + o) for i, o in mods.values())
total = per_layer * 32
print(f"trainable params, all-linear r={r}: {total:,} ({total / 8.03e9:.2%} of 8.03B)")
for rr in (8, 16, 64):
    print(f"  r={rr:>2}: {sum(rr * (i + o) for i, o in mods.values()) * 32:,}")
print(f"AdamW fp32 states (2 x 4 B per trainable param): {total * 8 / 1e9:.2f} GB")
```

```text
effective batch (sequences/step): 2
sequences seen in the whole run : 60
max tokens per step             : 65536
warmup share of the run         : 10%
LoRA scale alpha/r              : 1.0
step: lr
   1: 1.67e-04
   2: 3.33e-04
   3: 5.00e-04
   4: 4.81e-04
  10: 3.70e-04
  20: 1.85e-04
  29: 1.85e-05
  30: 0.00e+00
trainable params, all-linear r=16: 41,943,040 (0.52% of 8.03B)
  r= 8: 20,971,520
  r=16: 41,943,040
  r=64: 167,772,160
AdamW fp32 states (2 x 4 B per trainable param): 0.34 GB
```

- **Labels:** the ranges quoted above (1e-4 to 3e-4, rank 8 to 64, dropout 0.05 to 0.1) are common practice, not guarantees. Your data and model change the right answer.

### Reading this exact configuration

- **What it is:** a quick **smoke test**: 60 sequences, 30 steps, scale 1, no regularization.
- **Strengths:** cheap, fast, proves the data pipeline and export path.
- **Risks**
  - Learning rate 5e-4 is high for LoRA. With so few steps it may be fine, but watch for loss spikes.
  - Context 32,768 likely costs far more memory than short examples need.
- **For a real run**
  - Set epochs (1 to 3), or a few hundred steps and up.
  - Set context to about your longest typical example.
  - Lower the learning rate to about 2e-4, and raise accumulation for an effective batch of 8 to 32.
  - Hold out a validation set and watch its loss.

## Tools

| Tool | Best for |
|---|---|
| Unsloth | Memory-efficient LoRA/QLoRA; a good first choice on one GPU |
| Axolotl | Config-file driven runs, including multi-GPU |
| PEFT + TRL | Full control in code |
| LLaMA-Factory | CLI and web UI across many model families |
| MLX-LM | LoRA on Apple silicon |

- **LM Studio runs models. It is not a training tool.**
- **Hardware fit:** training is CUDA-first. Apple silicon trains through MLX; AMD training support varies by stack and card.

## The loop

```flow
llm-tuneloop
```

- **Train** adapters, **merge and export** to GGUF, **serve** through Ollama, LM Studio or llama.cpp.

## A minimal QLoRA setup

This is a sketch, not run here. It needs a CUDA GPU and the `transformers`, `peft` and `bitsandbytes` packages.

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

- `nf4` is a 4-bit data type designed for normally distributed weights.
- `bnb_4bit_use_double_quant` also quantizes the quantization constants, saving a little more memory.
- `lora_alpha / r` is the scale on the adapter update (here 2).
