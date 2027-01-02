// Pure math for the LoRA config calculator. No imports, so it can be tested in plain Node.
// Memory is an ESTIMATE (see the page). Step counts and parameter counts are arithmetic.

export type Arch = { name: string; params: number; L: number; h: number; kv: number; ffn: number; vocab: number }

// Published architecture shapes (hidden size, KV width = kv heads x head dim, FFN width, layers). params in billions.
export const MODELS: Arch[] = [
  { name: 'Llama 3.2 1B', params: 1.24, L: 16, h: 2048, kv: 512, ffn: 8192, vocab: 128256 },
  { name: 'Llama 3.2 3B', params: 3.21, L: 28, h: 3072, kv: 1024, ffn: 8192, vocab: 128256 },
  { name: 'Mistral 7B', params: 7.24, L: 32, h: 4096, kv: 1024, ffn: 14336, vocab: 32768 },
  { name: 'Qwen 2.5 7B', params: 7.62, L: 28, h: 3584, kv: 512, ffn: 18944, vocab: 152064 },
  { name: 'Llama 3.1 8B', params: 8.03, L: 32, h: 4096, kv: 1024, ffn: 14336, vocab: 128256 },
  { name: 'Qwen 2.5 14B', params: 14.7, L: 48, h: 5120, kv: 1024, ffn: 13824, vocab: 152064 },
  { name: 'Llama 3.1 70B', params: 70.6, L: 80, h: 8192, kv: 1024, ffn: 28672, vocab: 128256 },
]
export const CUSTOM = 'Custom (enter billions)'

// mem in GB. frac = share of memory usable for training (Apple's GPU wired limit and OS use; discrete cards keep a little headroom).
export type HW = { name: string; mem: number; frac: number; unified: boolean }
export const HARDWARE: HW[] = [
  { name: 'Apple M4 Pro, 48 GB', mem: 48, frac: 0.7, unified: true },
  { name: 'Apple M4 Pro, 24 GB', mem: 24, frac: 0.67, unified: true },
  { name: 'Apple M4 Max, 64 GB', mem: 64, frac: 0.75, unified: true },
  { name: 'Apple M4 Max, 128 GB', mem: 128, frac: 0.75, unified: true },
  { name: 'NVIDIA RTX 4090, 24 GB', mem: 24, frac: 0.9, unified: false },
  { name: 'NVIDIA RTX 5090, 32 GB', mem: 32, frac: 0.9, unified: false },
  { name: 'NVIDIA A100, 80 GB', mem: 80, frac: 0.92, unified: false },
  { name: 'NVIDIA H100, 80 GB', mem: 80, frac: 0.92, unified: false },
  { name: 'Custom unified memory', mem: 64, frac: 0.7, unified: true },
  { name: 'Custom GPU (discrete)', mem: 24, frac: 0.9, unified: false },
]

export type Bits = 4 | 8 | 16
export type Input = {
  rows: number
  longest: number
  avg: number
  synthetic: boolean
  model: string
  customB: number
  bits: Bits
  hw: string
  customMem: number
  tokPerSec: number // 0 = unknown
  peakMeasured: number // 0 = unknown
}

const EFFBITS: Record<Bits, number> = { 4: 4.5, 8: 8.5, 16: 16 } // quantization constants add ~0.5 bit
const GB = 1e9

export const nextPow2 = (n: number) => 2 ** Math.ceil(Math.log2(Math.max(1, n)))
const roundTo = (x: number, q: number) => Math.round(x / q) * q

export function archFor(model: string, customB: number): { arch: Arch; paramsB: number; scaled: boolean } {
  const m = MODELS.find((a) => a.name === model)
  if (m) return { arch: m, paramsB: m.params, scaled: false }
  const nearest = MODELS.reduce((a, b) => (Math.abs(Math.log(b.params / customB)) < Math.abs(Math.log(a.params / customB)) ? b : a))
  return { arch: nearest, paramsB: customB, scaled: true }
}

/** LoRA params per unit of rank, all seven linear layers: q, k, v, o, gate, up, down. */
export const perRank = (a: Arch) => a.L * (9 * a.h + 2 * a.kv + 3 * a.ffn)
export const trainable = (a: Arch, paramsB: number, rank: number) => perRank(a) * rank * (paramsB / a.params)

export function memGB(a: Arch, paramsB: number, bits: Bits, batch: number, ctx: number, rank: number, ckpt = true) {
  const weights = paramsB * GB * (EFFBITS[bits] / 8)
  const adapter = trainable(a, paramsB, rank) * 16 // fp32 weights 4 + grads 4 + Adam m,v 8
  const tokens = batch * ctx
  const layer = tokens * (10 * a.h + 3 * a.ffn) * 2 // rough bytes of one layer's saved activations (bf16)
  const acts = ckpt ? tokens * a.h * 2 * a.L + layer : layer * a.L
  const logits = tokens * a.vocab * 4 // fp32 logits
  return (weights + adapter + acts + logits + 1 * GB) / GB // +1 GB runtime overhead
}

export type Config = {
  max_steps: number
  context_length: number
  learning_rate: number
  rank: number
  alpha: number
  dropout: number
  target_modules: string[]
  optimizer: string
  lr_scheduler: string
  warmup_steps: number
  epochs_equivalent: number
  save_steps: number
  eval_steps: number
  eval_rows: number
  limit_checkpoints: boolean
  checkpoints_to_keep: number
  early_stopping_patience: number
  seed: number
  batch_size: number
  grad_accum_steps: number
  weight_decay: number
  precision_bits: Bits
  gradient_checkpointing: boolean
  rs_lora: boolean
  dora: boolean
}

export type Run = { name: string; steps: number; lr: number; rank: number; bits: Bits; question: string; warmup: number; every: number }

export function calc(i: Input) {
  const { arch, paramsB, scaled } = archFor(i.model, i.customB)
  const hw = HARDWARE.find((h) => h.name === i.hw) ?? HARDWARE[0]
  const isCustomHw = hw.name.startsWith('Custom')
  const mem = isCustomHw ? i.customMem : hw.mem
  const usable = mem * hw.frac
  const warnings: string[] = []

  const rows = Math.max(1, Math.floor(i.rows))
  const longest = Math.max(1, Math.floor(i.longest))
  const avg = Math.min(Math.max(1, i.avg), longest)
  if (i.avg > i.longest) warnings.push('Average row is longer than the longest row. Check the two numbers.')

  // Context: next power of two that holds the longest row.
  const ctx = Math.min(131072, Math.max(128, nextPow2(longest)))

  // Rank, alpha, dropout, LR: rules of thumb (labelled as such on the page).
  const rank = rows < 1000 ? 8 : rows <= 50000 || i.synthetic ? 16 : 32
  const alpha = rank
  const dropout = i.synthetic || rows < 5000 ? 0.05 : 0
  const lr = paramsB >= 30 ? 1e-4 : 2e-4

  // Batch: target effective batch, then the largest micro-batch whose estimate fits in 90% of usable memory.
  const target = rows < 1000 ? 4 : 8
  const factor = i.peakMeasured > 0 ? i.peakMeasured / memGB(arch, paramsB, i.bits, target, ctx, rank) : 1
  const est = (bits: Bits, b: number) => memGB(arch, paramsB, bits, b, ctx, rank) * factor
  const cands = [16, 8, 4, 2, 1].filter((b) => b <= target)
  const batch = cands.find((b) => est(i.bits, b) <= usable * 0.9) ?? 1
  const accum = Math.ceil(target / batch)
  const eff = batch * accum
  if (est(i.bits, batch) > usable) warnings.push('Does not fit at batch 1. Lower the context (trim long rows), use fewer bits, or pick a smaller model.')
  if (hw.unified && i.bits === 4) warnings.push('On Apple Silicon load an MLX build or a full-precision model. bitsandbytes (bnb) 4-bit weights are a CUDA format; newer Unsloth versions may convert them, older ones error. Check your version.')
  if (!hw.unified && i.bits === 16 && paramsB * 2 > usable * 0.6) warnings.push('16-bit weights alone take most of your memory. Use 4-bit (QLoRA).')

  // Steps: epochs by data size, capped at 2 for templated data; first run capped at 3,000 steps.
  let epochs = rows < 5000 ? 3 : rows < 20000 ? 2 : 1
  if (i.synthetic) epochs = Math.min(epochs, 2)
  const fullSteps = Math.ceil((rows * epochs) / eff)
  const steps = Math.min(fullSteps, 3000)
  const epochEq = (steps * eff) / rows

  const every = (s: number) => {
    const q = s >= 1000 ? 50 : s >= 200 ? 25 : 5
    return Math.max(q, roundTo(s / 12, q))
  }
  const warm = (s: number) => Math.max(10, Math.round(s * 0.05))
  const save = every(steps)
  const adapterParams = trainable(arch, paramsB, rank)
  const config: Config = {
    max_steps: steps,
    context_length: ctx,
    learning_rate: lr,
    rank,
    alpha,
    dropout,
    target_modules: ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],
    optimizer: 'adamw',
    lr_scheduler: 'linear',
    warmup_steps: warm(steps),
    epochs_equivalent: Math.round(epochEq * 100) / 100,
    save_steps: save,
    eval_steps: save,
    eval_rows: Math.round(Math.min(500, Math.max(100, rows * 0.05))),
    limit_checkpoints: true,
    checkpoints_to_keep: Math.min(12, Math.ceil(steps / save)),
    early_stopping_patience: 3,
    seed: 3407,
    batch_size: batch,
    grad_accum_steps: accum,
    weight_decay: 0.01,
    precision_bits: i.bits,
    gradient_checkpointing: true,
    rs_lora: false,
    dora: false,
  }

  const peak = est(i.bits, batch)
  const tokensPerStep = eff * avg
  const seconds = i.tokPerSec > 0 ? (steps * tokensPerStep) / i.tokPerSec : 0
  // Eval cost: forward only (about a third of forward+backward), as a share of the training tokens between evals.
  const evalOverhead = (config.eval_rows * avg) / 3 / (save * tokensPerStep)
  const ckptGB = (adapterParams * 12) / GB // fp32 adapter 4 + Adam 8, when optimizer state is saved

  const fits = ([4, 8, 16] as Bits[]).map((b) => {
    const bb = cands.find((c) => est(b, c) <= usable * 0.9) ?? 1
    return { bits: b, batch: bb, gb: est(b, bb), fits: est(b, bb) <= usable }
  })

  const mk = (name: string, s: number, l: number, r: number, b: Bits, question: string): Run => ({ name, steps: s, lr: l, rank: r, bits: b, question, warmup: warm(s), every: every(s) })
  const matrix: Run[] = [
    mk('Smoke test', 200, lr, rank, i.bits, 'Does it run, and how fast?'),
    mk('Baseline', steps, lr, rank, i.bits, 'Reference point'),
    mk('Lower rate', steps, lr / 2, rank, i.bits, 'Is it memorising phrasing?'),
    mk('More capacity', steps, lr / 2, rank * 2, i.bits, 'Does rank limit recall?'),
    mk('Longer', Math.min(steps * 2, fullSteps), lr, rank, i.bits, 'Is it undertrained?'),
    mk('Full precision', steps, lr, rank, 16, 'Is quantisation costing accuracy?'),
  ]

  return { arch, paramsB, scaled, mem, usable, config, peak, seconds, tokensPerStep, adapterParams, evalOverhead, ckptGB, fits, matrix, warnings, fullSteps, eff, coverage: steps / fullSteps }
}
