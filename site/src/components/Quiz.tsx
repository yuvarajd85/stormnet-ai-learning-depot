import { useState } from 'react'
import type { QuizQ } from '../lib/types'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'

function Question({ q, n, onChecked }: { q: QuizQ; n: number; onChecked: (ok: boolean) => void }) {
  const [sel, setSel] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const multi = q.type === 'multi'
  const ok = q.options.every((o, i) => o.correct === sel.includes(i))
  const toggle = (i: number) => setSel((s) => (multi ? (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]) : [i]))
  return (
    <fieldset className="rounded-lg border border-slate-300 p-4 dark:border-slate-700" disabled={checked}>
      <legend className="px-1 font-semibold">
        Q{n}. {q.q} {multi && <span className="text-sm font-normal text-slate-600 dark:text-slate-400">(select all that apply)</span>}
      </legend>
      <ul className="mt-2 space-y-2">
        {q.options.map((o, i) => (
          <li key={i} className={checked ? (o.correct ? 'rounded bg-green-50 p-2 dark:bg-green-950' : sel.includes(i) ? 'rounded bg-red-50 p-2 dark:bg-red-950' : 'p-2') : ''}>
            <label className="flex cursor-pointer items-start gap-2">
              <input type={multi ? 'checkbox' : 'radio'} name={`q${n}`} checked={sel.includes(i)} onChange={() => toggle(i)} className="mt-1" />
              <span>{o.text}</span>
            </label>
            {checked && (
              <p className="ml-6 mt-1 text-sm text-slate-700 dark:text-slate-300">
                <strong>{o.correct ? 'Correct. ' : 'Incorrect. '}</strong>{o.explain}
              </p>
            )}
          </li>
        ))}
      </ul>
      {!checked ? (
        <button type="button" disabled={!sel.length} onClick={() => { setChecked(true); onChecked(ok) }} className="mt-3 rounded bg-indigo-700 px-3 py-1.5 text-white disabled:opacity-50">
          Check answer
        </button>
      ) : (
        <p role="status" className="mt-3 font-medium">
          {ok ? '✔ Correct' : '✘ Not quite'}
          {q.source && <> · <a className="underline" href={q.source} target="_blank" rel="noopener noreferrer">AWS doc</a></>}
        </p>
      )}
    </fieldset>
  )
}

export default function Quiz({ id, questions }: { id: string; questions: QuizQ[] }) {
  const { saveQuiz } = useProgress(useCert().slug)
  const [res, setRes] = useState<Record<number, boolean>>({})
  const [run, setRun] = useState(0)
  const done = Object.keys(res).length === questions.length
  const score = Object.values(res).filter(Boolean).length
  return (
    <div className="not-prose space-y-4" key={run}>
      {questions.map((q, i) => (
        <Question key={i} q={q} n={i + 1} onChecked={(ok) => setRes((r) => {
          const next = { ...r, [i]: ok }
          if (Object.keys(next).length === questions.length) saveQuiz(id, { score: Object.values(next).filter(Boolean).length, total: questions.length, at: Date.now() })
          return next
        })} />
      ))}
      {done && (
        <p role="status" className="text-lg font-semibold">
          Score: {score}/{questions.length}{' '}
          <button type="button" className="ml-2 text-base font-normal underline" onClick={() => { setRes({}); setRun((r) => r + 1) }}>Retry</button>
        </p>
      )}
    </div>
  )
}
