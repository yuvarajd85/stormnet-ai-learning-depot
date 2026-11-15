import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type MiniSearch from 'minisearch'
import { useCert } from '../lib/cert'

type Doc = { id: string; title: string; domain: string }
const searchLoaders = import.meta.glob<{ default: Doc[] }>('../generated/*/search.json')
const engines = new Map<string, Promise<MiniSearch<Doc>>>()
function load(slug: string) {
  if (!engines.has(slug)) engines.set(slug, Promise.all([import('minisearch'), searchLoaders[`../generated/${slug}/search.json`]()]).then(([{ default: M }, docs]) => {
    const ms = new M<Doc>({ fields: ['title', 'services', 'text'], storeFields: ['title', 'domain'], searchOptions: { boost: { title: 3, services: 2 }, prefix: true, fuzzy: 0.15 } })
    ms.addAll(docs.default)
    return ms
  }))
  return engines.get(slug)!
}

export default function Search() {
  const { slug, base } = useCert()
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Doc[]>([])
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); ref.current?.focus() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  const onChange = (v: string) => {
    setQ(v)
    if (!v.trim()) return setHits([])
    load(slug).then((ms) => setHits(ms.search(v).slice(0, 8) as unknown as Doc[]))
  }
  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && onChange('')}>
      <label htmlFor="search" className="sr-only">Search content</label>
      <input id="search" ref={ref} type="search" value={q} onChange={(e) => onChange(e.target.value)} placeholder="Search  ( / )" autoComplete="off"
        className="w-36 rounded-full border border-line bg-transparent px-4 py-1.5 text-sm placeholder:text-muted sm:w-56" />
      <p className="sr-only" role="status">{q && `${hits.length} results`}</p>
      {q && hits.length > 0 && (
        <ul className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-xl border border-line bg-bg shadow-lg">
          {hits.map((h) => (
            <li key={h.id}><Link to={`${base}/p/${h.id}`} onClick={() => onChange('')} className="block px-3 py-2 text-sm hover:bg-card">{h.title}</Link></li>
          ))}
        </ul>
      )}
    </div>
  )
}
