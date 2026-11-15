import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'
import { useAsync } from '../lib/useAsync'
import type { MockQ, MockSet } from '../lib/types'

const isRight = (q: MockQ, sel: number[] = []) => q.options.every((o, i) => o.correct === sel.includes(i))
const fmt = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export default function MockExam() {
  const { n = '1' } = useParams()
  const { slug, base, loadMock } = useCert()
  const { data: set, loading } = useAsync(() => loadMock(Number(n)), `${slug}/${n}`)
  if (loading) return <p role="status">Loading…</p>
  if (!set) return <p>Mock exam not found. <Link className="underline" to={`${base}/mock`}>Back</Link></p>
  return <Runner key={n} set={set} n={n} />
}

function Runner({ set, n }: { set: MockSet; n: string }) {
  const { slug, base, domainName } = useCert()
  const { saveMock } = useProgress(slug)
  const [phase, setPhase] = useState<'intro' | 'run' | 'report'>('intro')
  const [minutes, setMinutes] = useState(set.durationMinutes ?? 120)
  const [endAt, setEndAt] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [cur, setCur] = useState(0)
  const [ans, setAns] = useState<Record<number, number[]>>({})
  const [flag, setFlag] = useState<Set<number>>(new Set())
  const [filter, setFilter] = useState<'all' | 'wrong' | 'flagged'>('all')
  const qs = set.questions

  const submit = () => {
    const byDomain: Record<string, [number, number]> = {}
    let score = 0
    qs.forEach((q, i) => {
      const ok = isRight(q, ans[i]); if (ok) score++
      const d = (byDomain[q.domain] ??= [0, 0]); d[1]++; if (ok) d[0]++
    })
    saveMock(`set${n}`, { score, total: qs.length, at: Date.now(), byDomain })
    setPhase('report')
  }
  const left = Math.max(0, Math.round((endAt - now) / 1000))
  const submitRef = useRef(submit)
  useEffect(() => { submitRef.current = submit })
  useEffect(() => {
    if (phase !== 'run') return
    const t = setInterval(() => { setNow(Date.now()); if (Date.now() >= endAt) submitRef.current() }, 1000)
    return () => clearInterval(t)
  }, [phase, endAt])

  const result = useMemo(() => {
    const byDomain: Record<string, [number, number]> = {}
    let score = 0
    qs.forEach((q, i) => { const ok = isRight(q, ans[i]); if (ok) score++; const d = (byDomain[q.domain] ??= [0, 0]); d[1]++; if (ok) d[0]++ })
    return { score, byDomain }
  }, [qs, ans])

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-2xl font-bold">{set.title}</h1>
        <p>{qs.length} questions · single and multiple response (multi-response needs every correct option selected) · no negative marking · unanswered counts as wrong.</p>
        <label className="block">Timer (minutes): <input type="number" min={1} max={600} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="ml-2 w-24 rounded border border-slate-400 px-2 py-1 dark:bg-slate-900" /></label>
        {set.durationMinutes === null && <p className="text-sm text-slate-600 dark:text-slate-400">Official exam duration is not stated in the exam guide pages used for this site; set the timer to match your exam booking.</p>}
        <button type="button" className="rounded bg-indigo-700 px-4 py-2 text-white" onClick={() => { setEndAt(Date.now() + minutes * 60000); setNow(Date.now()); setPhase('run') }}>Start exam</button>
      </div>
    )
  }

  if (phase === 'run') {
    const q = qs[cur]
    const sel = ans[cur] ?? []
    const multi = q.type === 'multi'
    const unanswered = qs.filter((_, i) => !ans[i]?.length).length
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Question {cur + 1} of {qs.length}</h1>
          <p className="font-mono text-lg" role="timer" aria-label="Time remaining">{fmt(left)}</p>
        </div>
        <fieldset className="space-y-2">
          <legend className="mb-2 text-lg">{q.q} {multi && <em className="text-base">(Choose all that apply)</em>}</legend>
          {q.options.map((o, i) => (
            <label key={i} className="flex cursor-pointer items-start gap-2 rounded border border-slate-300 p-2 dark:border-slate-700">
              <input type={multi ? 'checkbox' : 'radio'} name="opt" className="mt-1" checked={sel.includes(i)}
                onChange={() => setAns({ ...ans, [cur]: multi ? (sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]) : [i] })} />
              <span>{o.text}</span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={cur === 0} onClick={() => setCur(cur - 1)} className="rounded border border-slate-400 px-3 py-1.5 disabled:opacity-50">Previous</button>
          <button type="button" disabled={cur === qs.length - 1} onClick={() => setCur(cur + 1)} className="rounded border border-slate-400 px-3 py-1.5 disabled:opacity-50">Next</button>
          <button type="button" aria-pressed={flag.has(cur)} onClick={() => setFlag((f) => { const s = new Set(f); if (!s.delete(cur)) s.add(cur); return s })} className="rounded border border-amber-600 px-3 py-1.5">{flag.has(cur) ? '⚑ Flagged' : 'Flag for review'}</button>
          <button type="button" className="ml-auto rounded bg-indigo-700 px-3 py-1.5 text-white"
            onClick={() => confirm(`Submit exam? ${unanswered} unanswered, ${flag.size} flagged.`) && submit()}>Submit exam</button>
        </div>
        <nav aria-label="Question navigator"><ul className="flex flex-wrap gap-1">
          {qs.map((_, i) => (
            <li key={i}><button type="button" onClick={() => setCur(i)} aria-current={i === cur} aria-label={`Question ${i + 1}, ${ans[i]?.length ? 'answered' : 'unanswered'}${flag.has(i) ? ', flagged' : ''}`}
              className={`h-8 w-8 rounded border text-sm ${i === cur ? 'ring-2 ring-indigo-600' : ''} ${ans[i]?.length ? 'bg-indigo-700 text-white' : 'border-slate-400'} ${flag.has(i) ? 'border-amber-500 border-2' : ''}`}>{i + 1}</button></li>
          ))}
        </ul></nav>
      </div>
    )
  }

  const pct = Math.round((result.score / qs.length) * 100)
  const shown = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => filter === 'all' || (filter === 'wrong' ? !isRight(q, ans[i]) : flag.has(i)))
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">Score report · {set.title}</h1>
      <p className="text-xl" role="status">{result.score}/{qs.length} correct ({pct}%)</p>
      <p className="text-sm text-slate-600 dark:text-slate-400">AWS reports a scaled score (100–1000, pass 750) that cannot be derived from a raw percentage; use domain results below to find weak areas.</p>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Score by domain</caption>
        <thead><tr><th className="py-1">Domain</th><th>Correct</th><th>%</th></tr></thead>
        <tbody>{Object.entries(result.byDomain).sort().map(([d, [c, t]]) => <tr key={d} className="border-t border-slate-300 dark:border-slate-700"><td className="py-1">{d.toUpperCase()} · {domainName(d)}</td><td>{c}/{t}</td><td>{Math.round((c / t) * 100)}%</td></tr>)}</tbody>
      </table>
      <div className="flex gap-2" role="group" aria-label="Filter review">
        {(['all', 'wrong', 'flagged'] as const).map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded border px-3 py-1 ${filter === f ? 'bg-indigo-700 text-white' : 'border-slate-400'}`}>{f}</button>)}
      </div>
      <ol className="space-y-4">
        {shown.map(({ q, i }) => (
          <li key={q.id} value={i + 1} className="rounded-lg border border-slate-300 p-3 dark:border-slate-700">
            <p className="font-semibold">{q.q} <span className="text-sm font-normal">[{q.domain.toUpperCase()}] {isRight(q, ans[i]) ? '✔ correct' : '✘ incorrect'}{flag.has(i) ? ' · ⚑' : ''}</span></p>
            <ul className="mt-2 space-y-1 text-sm">
              {q.options.map((o, k) => (
                <li key={k} className={o.correct ? 'rounded bg-green-50 p-1 dark:bg-green-950' : ans[i]?.includes(k) ? 'rounded bg-red-50 p-1 dark:bg-red-950' : 'p-1'}>
                  <strong>{ans[i]?.includes(k) ? '(your answer) ' : ''}{o.correct ? '✔ ' : ''}</strong>{o.text}
                  <br /><span className="text-slate-700 dark:text-slate-300">{o.explain}</span>
                </li>
              ))}
            </ul>
            <a className="mt-1 inline-block text-sm underline" href={q.source} target="_blank" rel="noopener noreferrer">AWS documentation</a>
          </li>
        ))}
      </ol>
      <Link className="underline" to={`${base}/mock`}>Back to mock exams</Link>
    </div>
  )
}
