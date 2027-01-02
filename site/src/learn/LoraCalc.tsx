import { useId, useMemo, useState, type ReactNode } from 'react'
import { calc, CUSTOM, HARDWARE, MODELS, type Bits, type Input } from './loraMath'

const fmtTime = (s: number) => (s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`)
const fmtLr = (x: number) => x.toExponential(0)
const fld = 'mt-1 w-full rounded-lg border border-line bg-bg px-3 py-1.5 text-sm'

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children(id)}
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  )
}

export default function LoraCalc() {
  const [i, setI] = useState<Input>({ rows: 12000, longest: 300, avg: 130, synthetic: true, model: 'Llama 3.1 8B', customB: 8, bits: 4, hw: HARDWARE[0].name, customMem: 48, tokPerSec: 0, peakMeasured: 0 })
  const [copied, setCopied] = useState(false)
  const set = <K extends keyof Input>(k: K, v: Input[K]) => setI((p) => ({ ...p, [k]: v }))
  const num = (k: keyof Input) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, (Number(e.target.value) || 0) as never)
  const r = useMemo(() => calc(i), [i])
  const c = r.config
  const isCustomModel = i.model === CUSTOM
  const isCustomHw = i.hw.startsWith('Custom')
  const json = JSON.stringify(c, null, 2)
  const copy = async () => {
    try { await navigator.clipboard.writeText(json); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard unavailable: select the text instead */ }
  }
  const rowsOut: [string, string | number][] = [
    ['max steps', c.max_steps], ['context length', c.context_length], ['learning rate', c.learning_rate], ['rank', c.rank], ['alpha', c.alpha], ['dropout', c.dropout],
    ['target modules', c.target_modules.join(', ')], ['optimizer', c.optimizer], ['lr scheduler', c.lr_scheduler], ['warmup steps', c.warmup_steps],
    ['epochs equivalent', c.epochs_equivalent], ['save steps', c.save_steps], ['eval steps', c.eval_steps], ['eval rows', c.eval_rows],
    ['limit checkpoints', c.limit_checkpoints ? 'on' : 'off'], ['checkpoints to keep', c.checkpoints_to_keep], ['early stopping patience', c.early_stopping_patience], ['seed', c.seed],
    ['batch size', c.batch_size], ['grad accum steps', c.grad_accum_steps], ['weight decay', c.weight_decay], ['precision bits', c.precision_bits],
    ['gradient checkpointing', 'on'], ['rs-lora / dora', 'off / off'],
  ]

  return (
    <div className="not-prose my-6 rounded-xl border border-line bg-card p-4" role="group" aria-label="LoRA hyperparameter calculator">
      <p className="text-sm text-muted">Memory and step counts are calculated. Learning rate, rank and dropout are rules of thumb: treat them as run number one, then measure.</p>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <h3 className="label">Dataset</h3>
          <Field label="Training rows">{(id) => <input id={id} type="number" min={1} className={fld} value={i.rows} onChange={num('rows')} />}</Field>
          <Field label="Longest row, in tokens" hint="With the chat template applied.">{(id) => <input id={id} type="number" min={1} className={fld} value={i.longest} onChange={num('longest')} />}</Field>
          <Field label="Average row, in tokens">{(id) => <input id={id} type="number" min={1} className={fld} value={i.avg} onChange={num('avg')} />}</Field>
          <Field label="How the rows were made">{(id) => (
            <select id={id} className={fld} value={i.synthetic ? 'syn' : 'div'} onChange={(e) => set('synthetic', e.target.value === 'syn')}>
              <option value="syn">Templated or synthetic (repetitive)</option>
              <option value="div">Diverse, human-written</option>
            </select>
          )}</Field>

          <h3 className="label pt-2">Model and hardware</h3>
          <Field label="Base model">{(id) => (
            <select id={id} className={fld} value={i.model} onChange={(e) => set('model', e.target.value)}>
              {MODELS.map((m) => <option key={m.name}>{m.name}</option>)}
              <option>{CUSTOM}</option>
            </select>
          )}</Field>
          {isCustomModel && <Field label="Parameters, billions" hint="Scaled from the nearest known architecture.">{(id) => <input id={id} type="number" min={0.1} step={0.1} className={fld} value={i.customB} onChange={num('customB')} />}</Field>}
          <Field label="Precision of the frozen base">{(id) => (
            <select id={id} className={fld} value={i.bits} onChange={(e) => set('bits', Number(e.target.value) as Bits)}>
              <option value={4}>4-bit (QLoRA)</option>
              <option value={8}>8-bit</option>
              <option value={16}>16-bit (LoRA)</option>
            </select>
          )}</Field>
          <Field label="Hardware">{(id) => (
            <select id={id} className={fld} value={i.hw} onChange={(e) => set('hw', e.target.value)}>
              {HARDWARE.map((h) => <option key={h.name}>{h.name}</option>)}
            </select>
          )}</Field>
          {isCustomHw && <Field label="Memory, GB">{(id) => <input id={id} type="number" min={1} className={fld} value={i.customMem} onChange={num('customMem')} />}</Field>}

          <h3 className="label pt-2">Calibrate from a test run (optional)</h3>
          <Field label="Measured speed, tokens per second" hint="From a 200-step run. Leave 0 for unknown.">{(id) => <input id={id} type="number" min={0} className={fld} value={i.tokPerSec || ''} placeholder="0" onChange={num('tokPerSec')} />}</Field>
          <Field label="Measured peak memory, GB" hint="At the batch and context shown in the results. Rescales every memory number.">{(id) => <input id={id} type="number" min={0} step={0.1} className={fld} value={i.peakMeasured || ''} placeholder="0" onChange={num('peakMeasured')} />}</Field>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-line p-2"><div className="text-xl font-semibold">{c.max_steps.toLocaleString()}</div><div className="text-xs text-muted">max steps</div></div>
            <div className="rounded-lg border border-line p-2"><div className="text-xl font-semibold">{r.peak.toFixed(1)} GB</div><div className="text-xs text-muted">peak, {i.peakMeasured > 0 ? 'calibrated' : 'estimated'}</div></div>
            <div className="rounded-lg border border-line p-2"><div className="text-xl font-semibold">{r.seconds > 0 ? fmtTime(r.seconds) : 'n/a'}</div><div className="text-xs text-muted">{r.seconds > 0 ? 'training time' : 'enter a speed'}</div></div>
          </div>
          <p className="text-sm">
            {r.peak.toFixed(1)} of about {r.usable.toFixed(0)} GB usable ({r.mem} GB total). The adapter has {(r.adapterParams / 1e6).toFixed(1)}M trainable parameters.
            Effective batch {r.eff} ({c.batch_size} x {c.grad_accum_steps}), {(r.tokensPerStep).toLocaleString()} tokens per step.
            {r.coverage < 1 && <> This first run covers {(r.coverage * 100).toFixed(0)}% of the recommended schedule ({r.fullSteps.toLocaleString()} steps).</>}
          </p>
          {r.warnings.map((w) => <p key={w} className="rounded-lg border border-line bg-bg p-2 text-sm" role="note">{w}</p>)}

          <table className="w-full text-sm">
            <caption className="sr-only">Recommended configuration</caption>
            <tbody>{rowsOut.map(([k, v]) => <tr key={k} className="border-b border-line"><th scope="row" className="py-1 pr-3 text-left font-normal text-muted">{k}</th><td className="py-1 font-mono">{v}</td></tr>)}</tbody>
          </table>
          <button type="button" onClick={copy} className="btn-ghost !py-1 text-xs">{copied ? 'Copied ✔' : 'Copy config as JSON'}</button>

          <div className="text-sm">
            <h3 className="label mb-1">Does each precision fit?</h3>
            <table className="w-full">
              <thead><tr className="text-left text-muted"><th className="pr-4 font-normal">Precision</th><th className="pr-4 font-normal">Batch</th><th className="pr-4 font-normal">Peak</th><th className="pr-4 font-normal">Fits</th></tr></thead>
              <tbody>{r.fits.map((f) => <tr key={f.bits} className="border-t border-line"><td className="pr-4">{f.bits}-bit</td><td className="pr-4">{f.batch}</td><td className="pr-4">{f.gb.toFixed(1)} GB</td><td className="pr-4">{f.fits ? 'Yes' : 'No'}</td></tr>)}</tbody>
            </table>
          </div>

          <p className="text-xs text-muted">
            Evaluation costs about {(r.evalOverhead * 100).toFixed(0)}% extra time at this setting. Each saved checkpoint is up to {r.ckptGB.toFixed(2)} GB with optimizer state
            (about {((r.adapterParams * 4) / 1e9).toFixed(2)} GB for weights only).
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <h3 className="label mb-1">Experiment matrix</h3>
        <p className="mb-2 text-sm text-muted">Change one thing at a time, keep the same seed, and pick the winner on held-out answers, not training loss. Warmup is 5% of steps; save and eval steps are about a twelfth.</p>
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="text-left text-muted"><th className="pr-4 font-normal">Run</th><th className="pr-4 font-normal">Steps</th><th className="pr-4 font-normal">LR</th><th className="pr-4 font-normal">Rank / alpha</th><th className="pr-4 font-normal">Bits</th><th className="pr-4 font-normal">Warmup</th><th className="pr-4 font-normal">Save/eval</th><th className="pr-4 font-normal">Question</th></tr></thead>
          <tbody>{r.matrix.map((m) => <tr key={m.name} className="border-t border-line align-top"><td className="py-1 pr-2 font-medium">{m.name}</td><td className="pr-4">{m.steps.toLocaleString()}</td><td className="pr-4">{fmtLr(m.lr)}</td><td className="pr-4">{m.rank} / {m.rank}</td><td className="pr-4">{m.bits}</td><td className="pr-4">{m.warmup}</td><td className="pr-4">{m.every}</td><td className="pr-4">{m.question}</td></tr>)}</tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-muted">
        What this cannot tell you: accuracy, or the best learning rate. Memory is an estimate that can be far off until you enter a measured peak. Custom model sizes are scaled from the nearest known architecture ({r.arch.name}{r.scaled ? ', scaled' : ''}).
      </p>
    </div>
  )
}
