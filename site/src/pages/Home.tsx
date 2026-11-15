import { Link } from 'react-router-dom'
import { SERVICES } from '../lib/content'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'
import ProgressBar from '../components/ProgressBar'

export default function Home() {
  const { slug, base, info, domains, pagesIn, mockCount, domainName, groups } = useCert()
  const p = useProgress(slug)
  const all = groups.flatMap(pagesIn)
  const done = all.filter((x) => p.done.includes(x.id)).length
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">{info.name} ({info.code})</h1>
      <p className="text-slate-700 dark:text-slate-300">Exam-focused notes, interactive architecture diagrams, section quizzes and full-length mock exams. Scored content is split across weighted domains.</p>
      <section aria-labelledby="ov"><h2 id="ov" className="mb-2 text-xl font-semibold">Overall progress: {done}/{all.length} topics</h2><ProgressBar value={done} max={all.length} label="Overall progress" /></section>
      <section aria-labelledby="dm">
        <h2 id="dm" className="mb-2 text-xl font-semibold">Domains</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {groups.map((g) => {
            const list = pagesIn(g)
            if (!list.length) return null
            const n = list.filter((x) => p.done.includes(x.id)).length
            const w = domains.find((d) => d.id === g)?.weightPct
            return (
              <li key={g} className="rounded-lg border border-slate-300 p-3 dark:border-slate-700">
                <Link to={`${base}/p/${list[0].id}`} className="font-semibold underline">{g === SERVICES ? 'Service Reference' : `${g.toUpperCase()}: ${domainName(g)}`}</Link>
                <p className="text-sm text-slate-600 dark:text-slate-400">{w ? `${w}% of scored content · ` : ''}{n}/{list.length} topics</p>
                <ProgressBar value={n} max={list.length} label={`${domainName(g)} progress`} />
              </li>
            )
          })}
        </ul>
      </section>
      <section aria-labelledby="mk">
        <h2 id="mk" className="mb-2 text-xl font-semibold">Mock exams</h2>
        {mockCount ? (
          <ul className="space-y-1">
            {Array.from({ length: mockCount }, (_, i) => i + 1).map((n) => {
              const a = p.mock[`set${n}`] ?? []
              const best = a.length ? Math.max(...a.map((x) => Math.round((x.score / x.total) * 100))) : null
              return <li key={n}><Link className="underline" to={`${base}/mock/${n}`}>Mock exam {n}</Link>{best !== null && <span> · best {best}% ({a.length} attempt{a.length > 1 ? 's' : ''})</span>}</li>
            })}
          </ul>
        ) : <p>No mock exams available yet.</p>}
      </section>
      <button type="button" className="text-sm underline" onClick={() => confirm(`Reset all ${info.code} progress?`) && p.reset()}>Reset progress</button>
    </div>
  )
}
