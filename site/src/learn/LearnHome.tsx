import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TOPICS } from './topics'


export default function LearnHome() {
  useEffect(() => { document.title = 'Learning · Study Hub' }, [])
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-10 md:py-24">
      <p className="label mb-4">Learning</p>
      <h1 className="display text-5xl md:text-7xl">Learn the <em>tools</em>.</h1>
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {TOPICS.map((t) => (
          <li key={t.name} className="rounded-[10px] border border-line bg-card p-6">
            <h2 className="text-2xl font-semibold tracking-tight">{t.to ? <Link className="underline decoration-line underline-offset-4 hover:decoration-fg" to={t.to}>{t.name}</Link> : <span className="text-muted">{t.name}</span>}</h2>
            <p className="mt-3 text-muted">{t.blurb}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
