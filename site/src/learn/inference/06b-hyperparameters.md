# Hyperparameters and the config calculator

Every setting on the Train screen, what it does inside the training loop, and how it changes the result. Use the calculator first, then read the group you need.

- **Calculated:** step counts, trainable parameters, warmup and checkpoint schedules.
- **Estimated:** memory. Good to within tens of percent until you calibrate it with one measured run.
- **Rules of thumb:** learning rate, rank, dropout, epochs. Starting points, not optima. Only scored runs on your data can tune them.

## Config calculator

```flow
llm-hp-calc
```

```calc
calculator
```

- **How to use it:** enter your numbers, run the 200-step smoke test from the matrix, then enter the measured speed and peak memory. Every memory and time number is then specific to your machine.
- **What it assumes:** all seven linear layers get adapters, AdamW with a linear schedule, gradient checkpointing on, alpha equal to rank, and one machine.
- **Defaults** reproduce the 12,000-row run on an Apple M4 Pro with 48 GB used as the worked example below.

## The map

```flow
llm-hp-map
```

*Six groups. Decide run length and batch first, because they fix the cost. Tune optimization and adapter with the loss curve. Set evaluation before you start, so you can read the result.*

| Group | Settings | Question it answers |
|---|---|---|
| Run length | max steps, epochs | How many updates? |
| Batch | batch size, grad accumulation, context | How many tokens per update, and what memory does that take? |
| Optimization | learning rate, scheduler, warmup, optimizer, weight decay | How far, and how smoothly, does each update move? |
| Adapter | rank, alpha, dropout, target modules, variant | How much can the adapter learn? |
| Memory | precision, gradient checkpointing | What has to fit? |
| Evaluation | save steps, checkpoints to keep, eval steps, early stopping, seed | How do I find out if it worked? |

### One training step

- Take a **batch** of rows, cut to the **context** length.
- Forward pass, loss, backward pass. Only the **adapter** gets gradients. The base stays frozen.
- **AdamW** turns the gradient into an update, sized by the **learning rate** from the **scheduler**.
- Repeat until **max steps**. Every N steps, **save** a checkpoint and **evaluate**.

```flow
llm-hparams
```

*Click a node. The same loop, labeled with the values of the 30-step smoke test example near the end of this page.*

## 1. Run length: max steps and epochs

- **Epoch:** one full pass over the dataset. **Step:** one optimizer update.
- **Relation:** `steps per epoch = rows / effective batch`. 12,000 rows at effective batch 8 is 1,500 steps per epoch.
- **Precedence:** in Hugging Face Trainer a positive `max_steps` overrides epochs. A UI that shows "Epochs 0" means epochs are unused.
- **Too few:** loss barely moves and behavior does not change. Common in smoke tests.
- **Too many:** the model memorizes. Training loss keeps falling while held-out answers stop improving or get worse.
- **Dataset size guide** *(rule of thumb)*

| Rows | Usual epochs | Why |
|---|---|---|
| Under 1,000 | 3 | Few examples, so several passes are needed |
| 1,000 to 5,000 | 3 | Same |
| 5,000 to 20,000 | 2 | Enough variety; repeats start to memorize |
| Over 20,000 | 1 (or part of one) | One pass is already plenty |
| Templated or synthetic | at most 2 | Rows look alike, so every pass repeats the same pattern |

- **First run:** cap at about 3,000 steps. On 105,000 rows that is 23% of one epoch, often enough to see whether the setup works.
- **Failure signature:** validation loss turns up while training loss still falls.

## 2. Batch: batch size, gradient accumulation and context

```flow
llm-hp-batch
```

### Batch size (per device)

- **What:** rows processed together in one forward and backward pass.
- **Memory:** activations and logits scale with `batch x context`. This is the knob you lower first on out-of-memory.
- **Raise it:** smoother gradient, better hardware use, more memory.
- **Lower it:** less memory, noisier gradient.

### Gradient accumulation steps

- **What:** run N micro-batches, add their gradients, then do one optimizer step.
- **Effective batch** = `batch size x accumulation x devices`.
- **Why it exists:** it buys a large batch at the memory cost of a small one. The price is time: N forward and backward passes per update.
- **Out of memory?** Halve the batch, double the accumulation. The effective batch, and the learning dynamics, stay put.
- **Effective batch guide** *(rule of thumb):* 4 to 8 for small data, 8 to 32 for larger runs. Going bigger often lets you raise the learning rate modestly.
- **Caveat:** with variable-length rows, averaging the loss per micro-batch differs slightly from one large batch. Current trainers correct for it, but check your version when comparing runs across tools.

### Context length (max sequence length)

- **What:** the longest sequence per row, in tokens. Longer rows are truncated, so the end of a long answer may never be learned.
- **Set it to** the next size up from your longest row, not the model maximum. Rows of 300 tokens fit in 512.
- **Memory:** activations grow with context, and the logits tensor grows with `context x vocabulary`. Llama 3.1 has a 128,256-token vocabulary, so long context is expensive even with small batches.
- **Waste:** padding short rows to a long context spends compute and memory on nothing. **Packing** (joining short rows to fill the window) removes that.
- **Raise it only when** your rows are actually long, or the task needs long-context behavior.

## 3. Optimization

### Learning rate

- **What:** how large a step each update takes. The most sensitive setting.
- **Typical for LoRA** *(common practice)*: 1e-4 to 3e-4. Larger than full fine-tuning (about 1e-5), because only small adapters move. Use the lower end for models of 30B and up.
- **Too low:** slow progress, the result looks like the base model.
- **Too high:** loss spikes or NaN, garbled output, forgetting of base skills.
- **Interactions:** the real adapter step scales with learning rate x `alpha / r`. Effective batch, warmup and steps all interact. Change one at a time, by a factor of about 2.

### Learning-rate scheduler and warmup

```flow
llm-hp-schedule
```

- **Warmup steps:** the rate ramps linearly from about 0 to the peak. The optimizer's running averages are empty at step 1 and the adapter is fresh, so a full-size first step can be erratic. **5% of steps** is a common choice (3 to 10%).
- **Linear:** decays to 0 at the last step. **Cosine:** decays slowly, then fast. **Constant:** never decays; simple, but final updates stay noisy.
- **Why decay helps:** large steps early find the region; small steps late settle into it. A run stopped early at a high rate ends on a noisy point.
- **Failure signatures:** spike in the first steps means too little warmup or too high a peak. Loss that plateaus high and never improves after decay means the peak was too low.

### Optimizer: AdamW

```flow
llm-hp-optim
```

- **What it keeps:** per trainable weight, a running average of the gradient (momentum, **m**) and of its square (**v**). Each weight gets its own step size.
- **Cost:** two extra fp32 values per weight, so 8 bytes each. With LoRA that is small: 42M weights is 0.34 GB.
- **Variants:** 8-bit and paged AdamW cut optimizer memory. They matter for full fine-tuning; for LoRA the saving is small.
- **Betas and epsilon:** leave at defaults.

### Weight decay

- **What:** each step also shrinks the weights by `learning rate x decay`. In AdamW it is applied separately from the gradient.
- **Typical:** 0.01 for LoRA *(common practice)*; 0.1 is also seen. Because it is multiplied by the learning rate, it fades as the rate decays.
- **Effect:** a mild regularizer against overfitting. It will not rescue a run that is memorizing.
- **Raise it:** only with clear overfitting, after fewer epochs and dropout.

## 4. The adapter

```flow
llm-hp-lora
```

*The output is the frozen path plus a scaled, trained side path. Dropout acts on the side-path input during training.*

### Rank (r)

- **What:** the width of the bottleneck between `A` and `B`. It sets capacity.
- **Weights added** scale linearly with r. Llama 3.1 8B, all linear layers: 8 is 21.0M, 16 is 41.9M (0.52%), 64 is 167.8M.
- **Low (4 to 8):** enough for tone, format, simple tasks.
- **High (32 to 128):** room for new knowledge or harder behavior, at more memory and more overfitting risk.
- **Diminishing returns:** if clean data does not improve at rank 32, data quality is the limit.
- **Start at 16.** Raise it only if loss plateaus high on good data.

### Alpha

- **What:** the adapter output is multiplied by `alpha / r`.
- **Conventions:** alpha = r (scale 1), or alpha = 2r (scale 2).
- **Effect:** a higher scale acts like a higher adapter learning rate. Change alpha or the learning rate, not both at once.
- **If you double r and keep alpha,** the scale halves. Keep alpha tied to r.

### Dropout

- **What:** randomly zeroes part of the adapter input during training only.
- **0:** fastest and simplest. Good for short runs and large varied data.
- **0.05 to 0.1:** useful with small or templated data and several epochs, where overfitting is likely.
- **Too high:** slows learning and adds noise.

### Target modules

- **Attention:** `q_proj`, `k_proj`, `v_proj`, `o_proj`. **MLP:** `gate_proj`, `up_proj`, `down_proj`.
- **All linear (all seven)** usually gives the best quality. The QLoRA paper found adapters on all linear layers were needed to match full fine-tuning.
- **Cost:** for Llama 3.1 8B the MLP layers hold about two thirds of the adapter weights (55,296 of 81,920 per unit of rank per layer).
- **Attention only:** about a third of the parameters. Use it when memory is tight and the task is stylistic.

### Variant

```flow
llm-hp-variants
```

| Variant | What changes | When to consider it |
|---|---|---|
| **LoRA** | Base in 16-bit, adapter trained | Default when memory fits |
| **QLoRA** | Base in 4-bit (NF4), adapter trained in higher precision | 16-bit does not fit |
| **rsLoRA** | Scale becomes `alpha / sqrt(r)` | Rank 64 and above, where `alpha / r` shrinks updates too much |
| **DoRA** | Splits the weight into magnitude and direction, adapts direction with LoRA | Quality matters more than speed and memory |
| **LoftQ** | Initializes the adapter to offset quantization error | QLoRA with a visible quality gap |
| **PiSSA** | Initializes the adapter from the weight's top singular components | Faster-convergence experiments |

- **Start with plain LoRA or QLoRA.** Each extra variant adds a variable and slows runs. Try one only when a baseline gives you a specific reason.
- **Availability:** the Unsloth Studio screen in your notes lists LoftQ and PiSSA as not supported on Apple Silicon.

## 5. Memory: precision and gradient checkpointing

```flow
llm-hp-memory
```

- **Precision of the base:** 4-bit weights are about 0.56 bytes per parameter with quantization constants, 8-bit about 1.06, 16-bit 2. For 8B that is about 4.5, 8.5 and 16 GB.
- **What 4-bit costs:** slightly lower precision, mostly recovered by the adapter. A 16-bit comparison run tells you whether it matters for your task.
- **Gradient checkpointing:** do not store every layer's activations; recompute them in the backward pass. It cuts activation memory sharply for roughly one extra forward pass of compute (about a third more). Leave it on unless you have spare memory.
- **Apple Silicon:** load an MLX build or a full-precision model. Unsloth's Mac docs describe MLX training, and a newer `unsloth-zoo` commit converts bitsandbytes 4-bit weights to MLX at load time. Older versions raise an error, so check yours. See [Sources](#/learn/inference/90-sources).
- **Usable memory** is less than the headline number, most of all on unified-memory machines, where the OS and the GPU share it.

## 6. Evaluation: saves, evals, early stopping, seed

```flow
llm-hp-eval
```

### Save steps, and limit and keep checkpoints

- **Save steps:** write a checkpoint every N steps. It holds the adapter, optimizer and scheduler state so you can resume.
- **Why many:** the best model is often before the end. Checkpoints let you roll back.
- **Limit checkpoints / checkpoints to keep:** delete older ones. Each is up to 0.50 GB here with optimizer state (0.17 GB for weights alone), so 12 is about 6 GB.
- **Guide:** about 10 to 12 checkpoints per run.

### Eval steps and the validation set

- **What:** every N steps, run the held-out rows forward only and record the loss.
- **Set it equal to save steps,** so every score has a checkpoint.
- **Cost:** forward only is about a third of a training pass. 500 rows every 250 steps adds about 8% time; the full 3,000-row split would add about 50%. Use a 500-row sample.
- **Caveat:** if validation rows are templated like training rows, their loss keeps falling after real answers stop improving.

### Early stopping patience

- **What:** stop after N evaluations in a row with no improvement. Patience 3 at eval steps 250 stops after 750 steps without gain.
- **Use it as a safety net,** not the decision. Choose the checkpoint by scoring real answers.
- **Check your backend:** early stopping needs evaluation enabled and a best-model metric. Confirm that it runs in your tool with the 200-step test.

### Seed

- **What:** fixes data order, adapter initialization and dropout masks.
- **Why:** so two runs differ only in what you changed.
- **Limit:** different hardware and kernels are not bit-identical. If two runs are close, repeat with a second seed before you believe the difference.
- **Value:** the number does not matter; the consistency does. 3407 is a common default.

## Choosing values by scale

| Situation | Steps | Context | Rank / alpha | Dropout | Learning rate | Effective batch |
|---|---|---|---|---|---|---|
| Under 1,000 rows | 3 epochs | longest row, next size up | 8 / 8 | 0.05 | 2e-4 | 4 |
| 1,000 to 5,000 rows | 3 epochs | same | 16 / 16 | 0.05 | 2e-4 | 8 |
| 5,000 to 50,000 rows, varied | 1 to 2 epochs | same | 16 / 16 | 0 | 2e-4 | 8 |
| Over 50,000 rows, varied | first run 3,000 steps | same | 32 / 32 | 0 | 2e-4 | 8 to 16 |
| Any size, templated | at most 2 epochs | same | 16 / 16 | 0.05 | 2e-4 | 8 |
| Base 30B and larger | as above | same | as above | as above | 1e-4 | 8 |

| Hardware | What to set |
|---|---|
| Mac, 24 GB | 3B to 8B at 4-bit; batch 2 to 4 with accumulation; context at your longest row |
| Mac, 48 GB | 8B at 4-bit or 16-bit; batch 8; MLX build |
| NVIDIA 24 GB | 8B at 4-bit QLoRA; batch 4 to 8 at short context |
| NVIDIA 80 GB | 8B at 16-bit LoRA; 70B at 4-bit QLoRA with batch 1 and accumulation |

*Rules of thumb from common practice, and what the calculator uses. They are starting points.*

## Worked example: 12,000 rows on an M4 Pro, 48 GB

- **Setup:** Llama 3.1 8B Instruct, 4-bit, rows up to 300 tokens (average 130), templated Q&A.
- **Result:** the calculator's defaults.

| Setting | Value | Why |
|---|---|---|
| Max steps | 3,000 | 2 epochs at effective batch 8 (templated data, so capped at 2) |
| Context | 512 | Next size above the 300-token longest row |
| Learning rate | 2e-4 | Standard LoRA start |
| Rank / alpha | 16 / 16 | Scale 1. Do not change alpha without a test |
| Dropout | 0.05 | Templated rows overfit easily |
| Target modules | all seven | Best quality per rank |
| Batch / accumulation | 8 / 1 | Rows are short. If memory spikes, use 4 / 2 |
| Optimizer, scheduler | AdamW, linear | |
| Warmup | 150 | 5% of steps |
| Weight decay | 0.01 | |
| Save and eval steps | 250 | 12 checkpoints, 12 evaluations |
| Checkpoints to keep | 12 | |
| Early stopping patience | 3 | Stops after 750 steps without gain |
| Seed | 3407 | Use the same in every run |

**The numbers behind it** (run it; output below):

```python
# Worked example: 12,000 templated rows, Llama 3.1 8B, 4-bit, Apple M4 Pro 48 GB
rows, longest, avg = 12_000, 300, 130
batch, accum = 8, 1
eff = batch * accum
steps, warmup, peak_lr = 3_000, 150, 2e-4
L, h, kv, ffn, vocab, params_b = 32, 4096, 1024, 14336, 128256, 8.03
rank = 16

ctx = 1 << (longest - 1).bit_length()          # next power of two >= longest
print("context:", ctx)
print("epochs equivalent:", steps * eff / rows)
print("tokens per step (avg rows):", eff * avg, "| padded to context:", eff * ctx)
print("warmup share:", f"{warmup / steps:.1%}")

def lr_at(s):
    if s <= warmup:
        return peak_lr * s / warmup
    return peak_lr * (steps - s) / (steps - warmup)

print("lr at steps 1, 150, 1500, 2999:", " ".join(f"{lr_at(s):.2e}" for s in (1, 150, 1500, 2999)))

# trainable LoRA weights: q,k,v,o,gate,up,down
per_rank = L * (9 * h + 2 * kv + 3 * ffn)
train = per_rank * rank
print(f"trainable weights: {train:,} ({train / (params_b * 1e9):.2%} of base)")

# memory estimate (GB): weights + adapter state + activations (checkpointed) + logits + 1 GB overhead
GB = 1e9
tokens = batch * ctx
weights = params_b * GB * 4.5 / 8
adapter = train * 16
acts = tokens * h * 2 * L + tokens * (10 * h + 3 * ffn) * 2
logits = tokens * vocab * 4
parts = {"weights (4-bit)": weights, "adapter+grads+Adam": adapter, "activations": acts, "logits": logits, "overhead": 1 * GB}
for k, v in parts.items():
    print(f"  {k:<20}{v / GB:6.2f} GB")
print(f"  {'peak estimate':<20}{sum(parts.values()) / GB:6.2f} GB")

# evaluation cost: forward only is about 1/3 of forward+backward
save = 250
train_tokens_between = save * eff * avg
for eval_rows in (500, 3000):
    cost = eval_rows * avg / 3
    print(f"eval {eval_rows:>4} rows every {save} steps: {cost / train_tokens_between:.1%} extra time")

print("checkpoints:", steps // save, "| early stop after", 3 * save, "steps without gain")
print(f"checkpoint size with optimizer state: {train * 12 / GB:.2f} GB; weights only: {train * 4 / GB:.2f} GB")
```

```text
context: 512
epochs equivalent: 2.0
tokens per step (avg rows): 1040 | padded to context: 4096
warmup share: 5.0%
lr at steps 1, 150, 1500, 2999: 1.33e-06 2.00e-04 1.05e-04 7.02e-08
trainable weights: 41,943,040 (0.52% of base)
  weights (4-bit)       4.52 GB
  adapter+grads+Adam    0.67 GB
  activations           1.76 GB
  logits                2.10 GB
  overhead              1.00 GB
  peak estimate        10.05 GB
eval  500 rows every 250 steps: 8.3% extra time
eval 3000 rows every 250 steps: 50.0% extra time
checkpoints: 12 | early stop after 750 steps without gain
checkpoint size with optimizer state: 0.50 GB; weights only: 0.17 GB
```

### Experiment matrix

Change one thing at a time. Run A, B, C and E first; D only if facts are wrong; F only if E beats B; G last.

| Run | Data | Steps | LR | Rank / alpha | Precision | Question |
|---|---|---|---|---|---|---|
| A: smoke | 12K | 200 | 2e-4 | 16 / 16 | 4-bit | Does it run, and how fast? |
| B: baseline | 12K | 3,000 | 2e-4 | 16 / 16 | 4-bit | Reference point |
| C: lower LR | 12K | 3,000 | 1e-4 | 16 / 16 | 4-bit | Is B memorizing phrasing? |
| D: more capacity | 12K | 3,000 | 1e-4 | 32 / 32 | 4-bit | Does rank limit recall? |
| E: more data | 105K | 3,000 | 2e-4 | 16 / 16 | 4-bit | Does variety beat repetition? |
| F: full pass | 105K | 13,125 | best so far | best so far | 4-bit | Is the volume worth it? |
| G: precision | best data | best | best | best | 16-bit | Is 4-bit costing accuracy? |

### Where this can fool you

- **Loss will look great and mean little.** Templated rows are easy to predict. Choose the winner by scoring answers on a test set plus hand-written questions, separately for facts, calculations and refusals.
- **Set pass marks before training.** For example, zero leaks of confidential values, and calculation accuracy measured on its own.
- **Do not rely on an 8B model for arithmetic.** If calculations fail, move them into code the model calls. More rank is unlikely to help.
- **Match the prompt format at inference.** Use the same chat template and system prompt you trained with.
- **Measure, do not assume.** Run A gives you real speed and peak memory. Multiply A's time by 15 for B (3,000 / 200). Enter both into the calculator.

### Second example: a 30-step smoke test

An example from a different tool, with epochs 0 and max steps 30:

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


### Smoke test: the arithmetic (runnable)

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

### Smoke test: reading it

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


## Symptom to knob

| What you see | Likely cause | First change |
|---|---|---|
| Loss does not move | rate too low, or too few steps | raise learning rate, or steps |
| Loss spikes or NaN | rate too high, no warmup | halve the rate, add warmup, clip gradients |
| Output gibberish or forgets skills | rate or alpha too high, too many steps | lower rate or alpha, fewer steps |
| Training loss low, validation loss rising | overfitting | fewer epochs, dropout 0.05, more varied data, lower rank |
| Validation loss falls but answers get worse | templated validation set | score real answers; pick an earlier checkpoint |
| Plateaus high on clean data | underfitting | raise rank, more steps, check data |
| Out of memory | batch, context, precision | lower batch and raise accumulation, shorten context, 4-bit |
| Run is much slower than expected | padding, checkpointing, eval cost | pack rows, smaller eval set, check context |

## Sources and labels

- **Calculated:** steps, warmup, parameter counts, checkpoint sizes, eval overhead (see the script above).
- **Estimated:** memory, from the formula shown in the script. Calibrate with one measured run.
- **Common practice, not guarantees:** learning rate 1e-4 to 3e-4, rank 8 to 64, dropout 0.05 to 0.1, weight decay 0.01, epochs by data size.
- **Papers:** LoRA (Hu et al., 2021), QLoRA (Dettmers et al., 2023), rsLoRA (Kalajdzievski, 2023), DoRA (Liu et al., 2024), LoftQ (Li et al., 2023), PiSSA (Meng et al., 2024). Unsloth links are in [Sources](#/learn/inference/90-sources).
