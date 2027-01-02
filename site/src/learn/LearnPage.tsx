import { lazy, Suspense, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import MiniSearch from 'minisearch'

const LoraCalc = lazy(() => import('./LoraCalc'))
const LearnFlow = lazy(() => import('./LearnFlow')) // React Flow loads only on pages with a diagram

const rawCC = import.meta.glob('./claude-code/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const rawInf = import.meta.glob('./inference/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

type Level = 'start' | '101' | '201' | '301' | 'ref' | 'learn'
type Topic = 'claude-code' | 'inference'
type Page = { id: string; level: Level; title: string; body: string }

const ccLevels: [Level, string][] = [['start', 'Start'], ['101', '101 · Basics'], ['201', '201 · Intermediate'], ['301', '301 · Advanced'], ['ref', 'Reference']]
const ccLevelOf = (n: number): Level => (n < 10 ? 'start' : n < 20 ? '101' : n < 30 ? '201' : n < 40 ? '301' : 'ref')
const infLevels: [Level, string][] = [['learn', 'Guide'], ['ref', 'Reference']]
const infLevelOf = (n: number): Level => (n < 90 ? 'learn' : 'ref')

function build(raw: Record<string, string>, levelOf: (n: number) => Level) {
  const pages: Page[] = Object.entries(raw)
    .map(([path, body]) => {
      const id = path.split('/').pop()!.replace(/\.md$/, '')
      return { id, level: levelOf(parseInt(id, 10)), title: (body.match(/^# (.+)$/m)?.[1] ?? id).replace(/`/g, ''), body }
    })
    .sort((a, b) => a.id.localeCompare(b.id))
  const index = new MiniSearch({ fields: ['title', 'body'], storeFields: ['title'], searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 3 } } })
  index.addAll(pages)
  return { pages, index }
}

const TOPIC_CFG = {
  'claude-code': { label: 'Claude Code guide', levels: ccLevels, filters: true, ...build(rawCC, ccLevelOf) },
  inference: { label: 'Inference & local LLM guide', levels: infLevels, filters: false, ...build(rawInf, infLevelOf) },
}

function CodeBlock({ lang, text }: { lang: string; text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard unavailable: user can still select the text */ }
  }
  return (
    <div className="not-prose relative my-4">
      <button type="button" onClick={copy} className="btn-ghost absolute right-2 top-2 !px-3 !py-0.5 text-xs" aria-label={`Copy ${lang || 'code'} to clipboard`}>{copied ? 'Copied ✔' : 'Copy'}</button>
      <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-card p-4 pr-20 text-[13px] leading-relaxed"><code>{text}</code></pre>
    </div>
  )
}

const mdComponents = {
  a: ({ href = '', children, ...p }: ComponentProps<'a'>) =>
    href.startsWith('#/') ? <Link to={href.slice(1)}>{children}</Link> : <a href={href} {...p} target="_blank" rel="noopener noreferrer">{children}</a>,
  pre: ({ children }: { children?: ReactNode }) => <>{children}</>,
  code: ({ className, children }: ComponentProps<'code'>) => {
    const text = String(children ?? '')
    const lang = /language-(\w+)/.exec(className ?? '')?.[1]
    if (lang === 'qa') {
      const [q, ...rest] = text.replace(/\n$/, '').split('\n---\n')
      return <details className="not-prose my-3 rounded-lg border border-line bg-card p-3"><summary className="cursor-pointer font-medium">{q}</summary><div className="mt-2 whitespace-pre-line text-sm">{rest.join('\n---\n')}</div></details>
    }
    if (lang === 'calc') return <Suspense fallback={<p role="status">Loading calculator…</p>}><LoraCalc /></Suspense>
    if (lang === 'flow') return <Suspense fallback={<p role="status">Loading diagram…</p>}><LearnFlow id={text.trim()} /></Suspense>
    if (lang || text.includes('\n')) return <CodeBlock lang={lang ?? ''} text={text.replace(/\n$/, '')} />
    return <code>{children}</code>
  },
}

function Sidebar({ topic, current, onNavigate }: { topic: Topic; current: string; onNavigate: () => void }) {
  const { pages, index, levels, filters, label } = TOPIC_CFG[topic]
  const [q, setQ] = useState('')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const hits = useMemo(() => (q.trim() ? index.search(q.trim()).slice(0, 12) : []), [q, index])
  return (
    <nav aria-label={label} className="p-4">
      <label className="label mb-1 block" htmlFor="learn-search">Search this guide</label>
      <input id="learn-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. hooks, worktree, paths"
        className="mb-3 w-full rounded-lg border border-line bg-bg px-3 py-1.5 text-sm" />
      {q.trim() ? (
        <ul aria-label="Search results" className="space-y-1">
          {hits.length === 0 && <li className="text-sm text-muted">No matches.</li>}
          {hits.map((h) => <li key={h.id}><Link className="block rounded px-2 py-1 text-sm hover:bg-card" to={`/learn/${topic}/${h.id}`} onClick={() => { setQ(''); onNavigate() }}>{h.title}</Link></li>)}
        </ul>
      ) : (
        <>
          {filters && <div role="group" aria-label="Filter by level" className="mb-3 flex flex-wrap gap-1">
            {(['all', '101', '201', '301'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}
                className={`rounded-full border px-3 py-0.5 text-xs ${level === l ? 'border-fg bg-fg text-bg' : 'border-line'}`}>{l === 'all' ? 'All' : l}</button>
            ))}
          </div>}
          {levels.filter(([l]) => !filters || level === 'all' || l === 'start' || l === 'ref' || l === level).map(([l, name]) => (
            <section key={l} className="mb-4">
              <h2 className="label mb-1">{name}</h2>
              <ul>
                {pages.filter((p) => p.level === l).map((p) => (
                  <li key={p.id}><Link to={`/learn/${topic}/${p.id}`} onClick={onNavigate} aria-current={p.id === current ? 'page' : undefined}
                    className={`block rounded px-2 py-1 text-sm hover:bg-card ${p.id === current ? 'bg-card font-semibold' : ''}`}>{p.title}</Link></li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </nav>
  )
}

export default function LearnPage({ topic = 'claude-code' }: { topic?: Topic }) {
  const { pages, levels, label } = TOPIC_CFG[topic]
  const { id } = useParams()
  const [open, setOpen] = useState(false)
  const i = pages.findIndex((p) => p.id === id)
  const page = pages[i]
  useEffect(() => { document.title = page ? `${page.title} · ${label}` : label; document.getElementById('learn-main')?.focus(); window.scrollTo(0, 0) }, [page, label])
  if (!id) return <Navigate to={`/learn/${topic}/${pages[0].id}`} replace />
  return (
    <div className="md:grid md:grid-cols-[18rem_1fr]">
      <div className="border-b border-line p-3 md:hidden">
        <button type="button" className="btn-ghost" aria-expanded={open} aria-controls="learn-sidebar" onClick={() => setOpen(!open)}>Guide menu</button>
      </div>
      <aside id="learn-sidebar" className={`${open ? 'block' : 'hidden'} border-r border-line bg-bg md:sticky md:top-[3.25rem] md:block md:h-[calc(100vh-3.25rem)] md:overflow-y-auto`}>
        <Sidebar topic={topic} current={id} onNavigate={() => setOpen(false)} />
      </aside>
      <main id="learn-main" tabIndex={-1} className="min-w-0 p-5 md:p-10">
        {!page ? <p>Page not found. <Link className="underline" to="/learn">Back to Learning</Link></p> : (
          <article className="prose mx-auto max-w-3xl dark:prose-invert">
            <p className="label !mb-0">{levels.find(([l]) => l === page.level)?.[1]}</p>
            <Markdown remarkPlugins={[remarkGfm]} components={mdComponents}>{page.body}</Markdown>
            <div className="not-prose mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              {i > 0 && <Link className="underline" to={`/learn/${topic}/${pages[i - 1].id}`}>← {pages[i - 1].title}</Link>}
              {i < pages.length - 1 && <Link className="ml-auto underline" to={`/learn/${topic}/${pages[i + 1].id}`}>{pages[i + 1].title} →</Link>}
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
