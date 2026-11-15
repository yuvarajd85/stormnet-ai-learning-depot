export default function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded bg-slate-200 dark:bg-slate-700">
      <div className="h-full bg-indigo-700 dark:bg-indigo-400" style={{ width: `${pct}%` }} />
    </div>
  )
}
