import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { catalog, certPath } from '../lib/content'
import { TOPICS } from '../learn/topics'

const two = (n: number) => String(n).padStart(2, '0')
const ANGLES = [
  ['Learn', 'Notes mapped task-by-task to the official exam guide, with every claim sourced to vendor documentation.'],
  ['Visualize', 'Interactive architecture diagrams show how the services connect and why each one is in the design.'],
  ['Test', 'Section quizzes and timed mock exams with per-domain score reports show where to study next.'],
]

export default function Hub() {
  useEffect(() => { document.title = 'Study Hub · Cloud & AI certification prep' }, [])
  const rows = catalog.providers.flatMap((p) => p.topics.flatMap((t) => t.certs.map((c) => ({ p, t, c }))))
  const first = rows[0]
  const topics = rows.reduce((n, r) => n + (r.c.pages ?? 0), 0)
  const mocks = rows.reduce((n, r) => n + (r.c.mocks ?? 0), 0)
  const stats: [number, string][] = [[rows.length, 'certifications, grouped by provider and topic'], [topics, 'exam-aligned topics and service deep-dives'], [mocks, 'full-length timed mock exams']]
  return (
    <div className="mx-auto max-w-6xl px-5 md:px-10">
      <section className="py-20 md:py-32" aria-labelledby="hero">
        <p className="label mb-8">Cloud &amp; AI learning and certification prep · Free · Runs in your browser</p>
        <h1 id="hero" className="display text-[clamp(3rem,10vw,8.5rem)]">Cloud certs,<br /><em>made visible.</em></h1>
        <p className="mt-8 max-w-xl text-lg text-muted">Step-by-step learning guides, exam-aligned notes, architecture diagrams you can poke at, quizzes and full mock exams. Start with a guide, or pick a provider, a topic, then a certification.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link className="btn" to="/learn/claude-code">Learn Claude Code</Link>
          <a href="#index" className="btn-ghost" onClick={(e) => { e.preventDefault(); document.getElementById('index')?.scrollIntoView({ behavior: 'smooth' }) }}>Explore certifications</a>
          {first && <Link className="btn-ghost" to={certPath(first.p.id, first.t.id, first.c.id)}>Start with {first.c.code}</Link>}
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24" aria-labelledby="idea">
        <p className="label mb-4">(01) The idea</p>
        <h2 id="idea" className="display max-w-3xl text-4xl md:text-6xl">Three angles on <em>every</em> exam.</h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {ANGLES.map(([t, d], i) => (
            <li key={t} className="rounded-[10px] border border-line bg-card p-6">
              <p className="label">{two(i + 1)}</p>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight"><em className="font-light italic">{t}</em></h3>
              <p className="mt-3 text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="learning" className="scroll-mt-16 border-t border-line py-16 md:py-24" aria-labelledby="lrn">
        <p className="label mb-4">(02) Learning</p>
        <h2 id="lrn" className="display max-w-3xl text-4xl md:text-6xl">Learn the <em>tools</em> first.</h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {TOPICS.map((t) => (
            <li key={t.name} className="rounded-[10px] border border-line bg-card p-6">
              <h3 className="text-2xl font-semibold tracking-tight">{t.to ? <Link className="underline decoration-line underline-offset-4 hover:decoration-fg" to={t.to}>{t.name} →</Link> : <span className="text-muted">{t.name}</span>}</h3>
              <p className="mt-3 text-muted">{t.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="index" className="scroll-mt-16 border-t border-line py-16 md:py-24" aria-labelledby="idx">
        <p className="label mb-4">(03) Certifications</p>
        <h2 id="idx" className="display max-w-3xl text-4xl md:text-6xl">Every certification, <em>one</em> thread.</h2>
        <ul className="mt-12 border-b border-line">
          {rows.map(({ p, t, c }, i) => (
            <li key={c.slug} className="border-t border-line">
              <Link to={certPath(p.id, t.id, c.id)} className="group grid items-center gap-x-6 gap-y-1 py-6 transition-colors hover:bg-card md:grid-cols-[3rem_9rem_1fr_auto]">
                <span className="label">{two(i + 1)}</span>
                <span className="text-2xl font-semibold tracking-tight">{c.code}</span>
                <span><span className="block">{c.name}</span><span className="label mt-1 block">{p.name} · {t.name}</span></span>
                <span className="label md:text-right">{c.pages} topics · {c.mocks} mocks{c.durationMinutes ? ` · ${c.durationMinutes} min` : ''} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">More providers and certifications get added here as their content lands.</p>
      </section>

      <section className="border-t border-line py-16 md:py-24" aria-labelledby="num">
        <p className="label mb-4">(04) In numbers</p>
        <h2 id="num" className="sr-only">In numbers</h2>
        <dl className="grid gap-10 md:grid-cols-3">
          {stats.map(([n, d]) => (
            <div key={d}><dt className="display text-7xl md:text-8xl">{n}</dt><dd className="mt-3 max-w-[16rem] text-muted">{d}</dd></div>
          ))}
        </dl>
      </section>

      <footer className="flex flex-wrap justify-between gap-2 border-t border-line py-8 text-sm text-muted">
        <span>Study Hub · Mock questions are original and exam-style, not real exam questions.</span>
        <span>Progress is stored only in your browser.</span>
      </footer>
    </div>
  )
}
