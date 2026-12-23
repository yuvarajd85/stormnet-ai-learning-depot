import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Search from './Search'
import { applyTheme, initialTheme, type Theme } from '../lib/theme'
import { catalog } from '../lib/content'
import { useCert } from '../lib/cert'

const nav = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')

function Header({ menu }: { menu?: { open: boolean; toggle: () => void } }) {
  const [theme, setTheme] = useState<Theme>(() => { const t = initialTheme(); applyTheme(t); return t })
  const flip = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); applyTheme(t) }
  return (
    <header className="sticky top-0 z-40 grid h-[3.25rem] grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        {menu && <button type="button" className="btn-ghost !px-3 md:hidden" aria-expanded={menu.open} aria-controls="sidebar" onClick={menu.toggle}>Menu</button>}
        <Link to="/" className="text-[15px] font-semibold uppercase tracking-tight">Study Hub<span aria-hidden className="ml-0.5 text-muted">●</span></Link>
      </div>
      <div className="hidden justify-center md:flex">{menu ? <CertNav /> : <HubNav />}</div>
      <div className="col-start-3 flex items-center gap-2 justify-self-end">
        {menu && <Search />}
        <button type="button" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} className="btn-ghost !h-8 !w-8 shrink-0 justify-center !p-0">{theme === 'dark' ? '☀' : '☾'}</button>
      </div>
    </header>
  )
}

function HubNav() {
  const n = catalog.providers.flatMap((p) => p.topics.flatMap((t) => t.certs)).length
  return <nav aria-label="Primary" className="pill-nav"><NavLink to="/" end className={nav}>Home</NavLink><NavLink to="/learn" className={nav}>Learning</NavLink><NavLink to="/" end className="">Certifications<sup>{String(n).padStart(2, '0')}</sup></NavLink></nav>
}

function CertNav() {
  const c = useCert()
  return (
    <nav aria-label="Primary" className="pill-nav">
      <NavLink to="/" end className={nav}>All certs</NavLink>
      <NavLink to={c.base} end className={nav}>{c.info.code}</NavLink>
      <NavLink to={`${c.base}/mock`} className={nav}>Mock exams<sup>{String(c.mockCount).padStart(2, '0')}</sup></NavLink>
    </nav>
  )
}

const skip = <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-bg focus:p-2">Skip to content</a>

/** Hub pages: header only. */
export function HubLayout() {
  return (<>{skip}<Header /><main id="main" tabIndex={-1} className="min-w-0"><Outlet /></main></>)
}

/** Cert pages: header + sidebar. */
export default function CertLayout() {
  const [open, setOpen] = useState(false)
  return (
    <>
      {skip}
      <Header menu={{ open, toggle: () => setOpen(!open) }} />
      <div className="md:grid md:grid-cols-[18rem_1fr]">
        <aside id="sidebar" className={`${open ? 'block' : 'hidden'} border-r border-line bg-bg md:sticky md:top-[3.25rem] md:block md:h-[calc(100vh-3.25rem)] md:overflow-y-auto`}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 p-5 md:p-10"><Outlet /></main>
      </div>
    </>
  )
}
