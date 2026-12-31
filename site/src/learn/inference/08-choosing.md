# Choosing hardware

**Decide the model, quant, context length and user count before looking at hardware.**

```flow
llm-choose
```

## Decision table

| If you need | Start with | Trade-off |
|---|---|---|
| Fast single-user chat, up to about 30B | One 24 to 32 GB RTX card | Hard capacity wall |
| Large MoE models, one user | Mac Studio (M5 Max or Ultra) | No CUDA |
| CUDA development on big models | DGX Spark | Slow decode (273 GB/s) |
| Cheapest large memory on x86 | Ryzen AI Max | Slow decode, less mature software |
| Many concurrent users | vLLM or SGLang on data center GPUs or RTX PRO 6000 | Cost and operations |

## Questions to ask first

- Which model and quant will I really run?
- What context length, and how many users at once?
- Is it mostly chat (decode matters) or RAG over long prompts (prefill matters)?
- Do I need CUDA?

## Challenge your reason for going local

- **Good reasons:** data must not leave the machine, offline use, steady high utilization, or learning the stack.
- **"It will be cheaper" is a claim to calculate:**

```text
break-even months = hardware cost / (monthly spend avoided - monthly power and upkeep)
```

- **Example (assumed numbers, not data):** a $6,950 box that replaces $300 a month of API spend, minus $20 power, breaks even in `6950 / 280 = 24.8` months.
- **Rent before you buy.** A DGX Spark rents for about $0.30 to $0.80 per hour on several services (prices vary, check live).
- **Prices move.** In 2026 a memory shortage pushed GPU and unified-memory prices up sharply. Check live prices on the day.
