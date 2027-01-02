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

## How to fine-tune any LLM: end to end

A worked path from "I have a GPU" to "I compared my model against the base". The walkthrough uses **Unsloth Studio** (a free, open-source, local web UI on top of Unsloth), but the steps are the same in any tool.

```flow
ft-pipeline
```

*Click a step. The dashed arrow back is the real loop: a weak result usually means fix the data, not the settings.*

### 1. What fine-tuning is (and is not)

- **Idea:** start from a good model, add your examples, train a small adapter on top.
- **The base is not touched.** Only a LoRA adapter (under 1% of the base size) learns.

```flow
ft-what
```

- **Fine-tuning vs RAG**
  - **RAG** fetches fresh facts and puts them in the prompt. Weights do not change.
  - **Fine-tuning** changes how the model replies with no prompt help.
  - Fine-tuning *can* bake in knowledge, but it is best at **tone, format, vocabulary limits and repeated skills**. Facts that change often still belong in RAG. (This is a guideline, not a rule.)

```flow
ft-vs-rag
```

| You need | Use |
|---|---|
| Answers from documents that change weekly | RAG |
| Always reply in a fixed format or voice | Fine-tune |
| Reply in a limited vocabulary (the tutor example) | Fine-tune |
| Both a voice and fresh facts | Fine-tune plus RAG |

### 2. LoRA vs QLoRA

- **LoRA:** base kept in 16-bit. An 8B model is about 16 GB before any training memory.
- **QLoRA:** base compressed to 4-bit (about 5 to 6 GB for 8B). Slightly less precision, far less memory.
- The walkthrough uses QLoRA, and it is the sensible default on consumer hardware.

```flow
ft-qlora
```

### 3. Hardware check

- **Windows or Linux:** an NVIDIA GPU, ideally **12 GB VRAM or more**. Read your VRAM.
- **Mac:** a recent M-series with as much **unified memory** as you can get (24, 32 or 64 GB is comfortable).
- **Too little?** You can still follow along, only slower. Unsloth links a free Google Colab notebook for a cloud GPU.
- See [Hardware](#/learn/inference/01-hardware) for why memory, not cores, is the limit.

### 4. Install and start the studio

- Copy the install command for your OS (Mac/Linux or Windows) from the **Unsloth docs**. Do not type it from memory; it changes.
- When it finishes, answer **yes** to start it, or run the launch command it prints.
- Open the local address it shows in a browser (the video used `localhost:8888`).
- **Keep that terminal open.** Closing it stops the studio.
- Next time: run the launch command, or re-run the installer and say yes.

### 5. Pick the model

```flow
ft-model
```

| Your memory | Model size to try | Note |
|---|---|---|
| ~6 GB | 3 to 4B | Small but workable |
| ~10 GB | 7 to 8B | The sweet spot in the video |
| 16 to 20 GB | 12 to 14B | More headroom |
| More | 27 to 70B | Slow to train; often benefits less |

*Sizes are the presenter's rules of thumb for 4-bit tuning. Confirm with the model card and your own memory check.*

- **In the Hub:** filter to **Fine-tune ready**, then search (e.g. `Llama 3.1 8B Instruct`).
- **Choose:** an **Instruct** model (already follows directions) in a **bnb-4bit** build (pre-shrunk, about 6 GB for 8B).
- **Format:** safetensors (or MLX on Mac). **GGUF cannot be fine-tuned.** It is a run-time format.
- **No 4-bit build?** Pick the 16-bit safetensors; the studio can quantize it on load.
- **Smoke test:** open Chat, load the model, say hello. Confirm the base works before you train.

### 6. Build the training data

- **Each row:** `instruction`, `input` (optional, but helps), `output`.
- **How many rows** *(presenter's rule of thumb)*
  - 300 to 1,000: shifts tone and format.
  - 5,000 to 15,000: can teach a real skill.
  - The video used about 1,100 to 3,000 rows.
- **Three ways to get data**
  - Ask an AI to write a JSONL file from your source material (simplest, and the video's preferred result).
  - Use the studio's **Recipes** editor to generate rows with a local or API model.
  - Pick a public dataset from Hugging Face (often a poor fit for your domain).

**Example rows** (JSONL, one object per line):

```json
{"instruction": "You are a tutor. Use only words the learner knows.", "input": "How do I say 'brush teeth'?", "output": "Sikat gigi."}
{"instruction": "You are a tutor. Use only words the learner knows.", "input": "", "output": "Apa kabar?"}
```

**Column roles.** The trainer needs to know which column is which conversation turn. If auto-detect fails, use the AI assistant or set them by hand:

```flow
ft-roles
```

**Check your data before training.** This script turns rows into chat turns and drops unusable ones. It ran as shown:

```python
import json

rows = [
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "How do I say 'brush teeth'?", "output": "Sikat gigi."},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "", "output": "Apa kabar?"},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "Translate: I am hungry", "output": ""},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "Say hello"},
]
ROLES = {"instruction": "system", "input": "user", "output": "assistant"}


def to_chat(row):
    """Return chat messages, or raise ValueError if the row is unusable."""
    if not row.get("instruction") or not row.get("output"):
        raise ValueError("needs instruction and output")
    return [{"role": ROLES[c], "content": row[c]} for c in ("instruction", "input", "output") if row.get(c)]


good = []
for i, r in enumerate(rows):
    try:
        good.append(to_chat(r))
    except ValueError as e:
        print(f"row {i}: skipped ({e})")
print(f"kept {len(good)} of {len(rows)} rows")
print(json.dumps(good[0], indent=1))
print("messages in row 1:", len(good[1]))
```

Output:

```
row 2: skipped (needs instruction and output)
row 3: skipped (needs instruction and output)
kept 2 of 4 rows
[
 {
  "role": "system",
  "content": "You are a tutor. Use only words the learner knows."
 },
 {
  "role": "user",
  "content": "How do I say 'brush teeth'?"
 },
 {
  "role": "assistant",
  "content": "Sikat gigi."
 }
]
messages in row 1: 2
```

- Rows 2 and 3 are the classic data bugs: an empty answer and a missing column. Fix these before you train, or the model learns to emit nothing.

### 7. Generate data with a Recipe (optional)

- A **Recipe** is a node graph that writes rows for you from seed data.
- **Walkthrough:** seed CSV of 276 known words, weighted task types, a fixed instruction, and an AI step that writes each input and output under your rules.

```flow
ft-data
```

- **Steps**
  - Recipes, **New recipe**, start empty.
  - Add a **source** node (CSV, JSON, GitHub repo, Hugging Face set, or a parsed PDF).
  - Add **category** weights so task types are mixed (e.g. translate 27%, chat 23%, correction 5%).
  - Add a **formula** node for the fixed instruction.
  - Add a **model provider** (local model, or an OpenAI/Anthropic endpoint and key) and a **model preset**.
  - Add the **AI structured data** node with a long prompt that states your hard rules and an output schema with `input` and `output` strings.
  - **Check**, then **test run** 2 rows and read them.
  - **Full run** with a dataset name and a row count.
- **Expect it to be slow on a local model** (about 5 minutes for 50 rows in the video). Progress reports in chunks, so it is not frozen. Use an API provider for speed (it costs money).
- **Practical note:** the presenter got better results by asking Claude for the JSONL directly. Recipes help when you want repeatable, weighted generation.

### 8. Configure and start training

- **Train tab:** choose the model, method **QLoRA** (stay on 4-bit), and the dataset (Hugging Face or local).
- **View dataset:** confirm the three columns and their roles.
- **Project name:** anything.
- **Length:** switch between steps and epochs.
  - Start with **1 epoch** on simple data and look at the result.
  - **3 epochs** is the usual choice when you have a lot of data.
  - More epochs drive loss down faster and raise the risk of memorizing.
- **Rank, alpha, dropout, learning rate:** if you are a beginner, **leave the defaults**. The next section explains each one for when you want to tune them.
- **Start training.** Time depends on rows, model size, and length.

### 9. Read the loss curve

```flow
ft-loss
```

- **Training loss** is the main graph. It should fall.
- **Learning rate** gradually decreases over the run (small adjustments late).
- **Gradient norm:** ignore at first.
- **Rule of thumb from the video:** loss under 1 means it fits the training data well.
- **Caution:** that number is measured on data the model already saw. **Judge by comparing outputs**, not by loss alone.

### 10. Compare against the base

- Load the fine-tuned model from **On device**.
- **Chat, plus, More, Compare chat:** sends each prompt to both models.
- Use prompts *not* in your training data. Try edge cases.
- **Example (tutor)**

| Prompt | Base model | Fine-tuned |
|---|---|---|
| "Hello, apa kabar?" | Long reply with many unfamiliar words | Only words the learner knows |
| "What does *alone* mean?" | Explains in hard Indonesian | Short, simple reply |

- If the fine-tune is not better: add or clean rows first, then adjust epochs, then the hyperparameters below.

### 11. Export and share

```flow
ft-export
```

- **GGUF:** run in Ollama, LM Studio or llama.cpp.
- **Merged 16-bit:** full model for Transformers or vLLM serving.
- **LoRA only:** a small adapter; needs the same base to load.
- **Hub:** upload any of them to Hugging Face to share.
- Back to [Engines](#/learn/inference/05-engines) to serve it.

### Common mistakes

| Mistake | Fix |
|---|---|
| Trying to tune a GGUF | Use safetensors or a bnb-4bit build |
| Base model instead of Instruct | Pick Instruct |
| Closing the terminal | The studio stops; relaunch |
| Empty or missing `output` cells | Validate rows first (script above) |
| Many epochs on a tiny, repetitive set | Start at 1 and compare |
| Trusting loss alone | Use Compare chat on new prompts |
| Model too big for memory | Go down one size class |

## Hyperparameters

Every Train-screen setting has its own page, with diagrams, a worked example and a calculator that turns your dataset, model and hardware into a starting config.

- Go to [Hyperparameters and the config calculator](#/learn/inference/06b-hyperparameters).
- In the walkthrough above, step 8 says to leave defaults if unsure. Use that page when you want to change them.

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
