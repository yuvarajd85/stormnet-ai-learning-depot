import { NavLink, useLocation } from 'react-router-dom'
import { SERVICES } from '../lib/content'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'
import ProgressBar from './ProgressBar'

const link = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-2.5 py-1.5 text-sm ${isActive ? 'bg-card font-medium text-fg' : 'text-muted hover:bg-card hover:text-fg'}`

export default function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const { slug, base, pages, pagesIn, domainName, mockCount, groups } = useCert()
  const { done } = useProgress(slug)
  const { pathname } = useLocation()
  return (
    <nav aria-label="Course navigation" className="space-y-3 p-3" onClick={(e) => (e.target as HTMLElement).closest('a') && onNavigate()}>
      <NavLink to="/" end className={link}>← All certifications</NavLink>
      <NavLink to={base} end className={link}>Overview</NavLink>
      <NavLink to={`${base}/mock`} className={link}>Mock exams ({mockCount})</NavLink>
      {groups.map((g) => {
        const list = pagesIn(g)
        if (!list.length) return null
        const n = list.filter((p) => done.includes(p.id)).length
        const active = list.some((p) => pathname === `${base}/p/${p.id}`)
        return (
          <details key={g} open={active || undefined} className="group">
            <summary className="cursor-pointer rounded-lg px-2.5 py-1.5 text-sm font-semibold hover:bg-card">
              {g === SERVICES ? 'Service Reference' : `${g.toUpperCase()} · ${domainName(g)}`}
              <span className="ml-1 font-normal text-muted">({n}/{list.length})</span>
            </summary>
            <div className="mt-1 px-2"><ProgressBar value={n} max={list.length} label={`${domainName(g)} progress`} /></div>
            <ul className="mt-1 space-y-0.5">
              {list.map((p) => (
                <li key={p.id}>
                  <NavLink to={`${base}/p/${p.id}`} className={link}>
                    {done.includes(p.id) && <span aria-label="completed">✔ </span>}
                    {p.kind === 'task' ? `${p.tasks[0]} ` : ''}{p.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </details>
        )
      })}
      <p className="px-2 text-xs text-muted">{pages.length} pages</p>
    </nav>
  )
}
