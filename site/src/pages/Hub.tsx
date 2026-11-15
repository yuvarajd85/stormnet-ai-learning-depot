import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { catalog, certPath } from '../lib/content'

export default function Hub() {
  useEffect(() => { document.title = 'Cert Study Hub' }, [])
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Cert Study Hub</h1>
        <p className="text-slate-700 dark:text-slate-300">Exam-focused notes, interactive diagrams, quizzes and mock exams. Pick a cloud provider, a topic, then a certification.</p>
      </header>
      {catalog.providers.map((p) => (
        <section key={p.id} aria-labelledby={`p-${p.id}`} className="space-y-4">
          <h2 id={`p-${p.id}`} className="border-b border-slate-300 pb-1 text-2xl font-semibold dark:border-slate-700">{p.name}</h2>
          {p.topics.map((t) => (
            <div key={t.id} className="space-y-2">
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {t.certs.map((c) => (
                  <li key={c.id} className="rounded-lg border border-slate-300 p-4 dark:border-slate-700">
                    <Link to={certPath(p.id, t.id, c.id)} className="font-semibold underline">{c.code}</Link>
                    <p className="text-sm">{c.name}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{c.pages} topics · {c.mocks} mock exams{c.durationMinutes ? ` · ${c.durationMinutes} min exam` : ''}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
