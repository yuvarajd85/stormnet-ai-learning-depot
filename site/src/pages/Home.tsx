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
    <div className="mx-auto max-w-4xl space-y-12">
      <header className="space-y-5">
        <p className="label mb-4">{info.code} · Overview</p>
        <h1 className="display text-4xl md:text-6xl">{info.name}</h1>
      <p className="text-muted">Exam-focused notes, interactive architecture diagrams, section quizzes and full-length mock exams. Scored content is split across weighted domains.</p>
      </header>
      <section aria-labelledby="ov"><p className="label mb-2">(01) Progress</p><h2 id="ov" className="mb-3 text-xl font-semibold tracking-tight">{done}/{all.length} topics complete</h2><ProgressBar value={done} max={all.length} label="Overall progress" /></section>
      <section aria-labelledby="dm">
        <p className="label mb-2">(02) Domains</p><h2 id="dm" className="sr-only">Domains</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {groups.map((g, gi) => {
            const list = pagesIn(g)
            if (!list.length) return null
            const n = list.filter((x) => p.done.includes(x.id)).length
            const w = domains.find((d) => d.id === g)?.weightPct
            return (
              <li key={g} className="rounded-[10px] border border-line bg-card p-5">
                <p className="label mb-3">{String(gi + 1).padStart(2, '0')}</p>
                <Link to={`${base}/p/${list[0].id}`} className="font-semibold tracking-tight underline decoration-line underline-offset-4 hover:decoration-fg">{g === SERVICES ? 'Service Reference' : `${g.toUpperCase()}: ${domainName(g)}`}</Link>
                <p className="my-2 text-sm text-muted">{w ? `${w}% of scored content · ` : ''}{n}/{list.length} topics</p>
                <ProgressBar value={n} max={list.length} label={`${domainName(g)} progress`} />
              </li>
            )
          })}
        </ul>
      </section>
      <section aria-labelledby="mk">
        <p className="label mb-2">(03) Mock exams</p><h2 id="mk" className="sr-only">Mock exams</h2>
        {mockCount ? (
          <ul className="border-b border-line">
            {Array.from({ length: mockCount }, (_, i) => i + 1).map((n) => {
              const a = p.mock[`set${n}`] ?? []
              const best = a.length ? Math.max(...a.map((x) => Math.round((x.score / x.total) * 100))) : null
              return <li key={n} className="flex items-center justify-between border-t border-line py-3"><Link className="font-medium underline decoration-line underline-offset-4 hover:decoration-fg" to={`${base}/mock/${n}`}>Mock exam {n}</Link><span className="label">{best !== null ? `best ${best}% · ${a.length} attempt${a.length > 1 ? 's' : ''}` : 'not attempted'}</span></li>
            })}
          </ul>
        ) : <p>No mock exams available yet.</p>}
      </section>
      <button type="button" className="btn-ghost" onClick={() => confirm(`Reset all ${info.code} progress?`) && p.reset()}>Reset progress</button>
    </div>
  )
}
