import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'
import { useAsync } from '../lib/useAsync'
import Diagram from '../components/Diagram'
import Quiz from '../components/Quiz'

const md = { a: (p: React.ComponentProps<'a'>) => <a {...p} target="_blank" rel="noopener noreferrer" /> }

export default function PageView() {
  const { id = '' } = useParams()
  const { slug, base, info, pages, domainName, loadPage } = useCert()
  const { data: page, loading } = useAsync(() => loadPage(id), `${slug}/${id}`)
  const { done, quiz, toggleDone } = useProgress(slug)
  useEffect(() => { document.title = page ? `${page.title} · ${info.code}` : `${info.code} Study`; document.getElementById('main')?.focus() }, [page, info.code])
  if (loading) return <p role="status">Loading…</p>
  if (!page) return <p>Topic not found. <Link className="underline" to={base}>Back to dashboard</Link></p>
  const i = pages.findIndex((p) => p.id === id)
  const sections = page.body.split(/^## /m).filter(Boolean)
  const attempt = quiz[page.id]
  return (
    <article className="prose prose-slate mx-auto max-w-3xl dark:prose-invert">
      <p className="!mb-0 text-sm text-slate-600 dark:text-slate-400">{domainName(page.domain)}{page.tasks?.length ? ` · Task ${page.tasks.join(', ')}` : ''}</p>
      <h1>{page.title}</h1>
      {sections.map((s) => {
        const [head, ...rest] = s.split('\n')
        const text = rest.join('\n')
        const n = head.match(/^(\d+)\./)?.[1]
        return (
          <section key={head}>
            <h2>{head}</h2>
            {n === '6' && page.diagram ? (<><Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown><Diagram diagram={page.diagram} /></>)
              : n === '7' && page.quiz?.length ? (<>{attempt && <p>Best score: {attempt.score}/{attempt.total}</p>}<Quiz id={page.id} questions={page.quiz} /></>)
              : <Markdown remarkPlugins={[remarkGfm]} components={md}>{text}</Markdown>}
          </section>
        )
      })}
      <div className="not-prose mt-8 flex flex-wrap items-center gap-3 border-t border-slate-300 pt-4 dark:border-slate-700">
        <button type="button" onClick={() => toggleDone(page.id)} aria-pressed={done.includes(page.id)} className="rounded bg-indigo-700 px-3 py-1.5 text-white">
          {done.includes(page.id) ? '✔ Completed (undo)' : 'Mark complete'}
        </button>
        {i > 0 && <Link className="underline" to={`${base}/p/${pages[i - 1].id}`}>← {pages[i - 1].title}</Link>}
        {i < pages.length - 1 && <Link className="ml-auto underline" to={`${base}/p/${pages[i + 1].id}`}>{pages[i + 1].title} →</Link>}
      </div>
    </article>
  )
}
