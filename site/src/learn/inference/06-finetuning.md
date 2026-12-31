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
