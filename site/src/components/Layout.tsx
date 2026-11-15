import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Search from './Search'
import { applyTheme, initialTheme, type Theme } from '../lib/theme'
import { useCert } from '../lib/cert'

function Header({ menu }: { menu?: { open: boolean; toggle: () => void } }) {
  const [theme, setTheme] = useState<Theme>(() => { const t = initialTheme(); applyTheme(t); return t })
  const flip = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); applyTheme(t) }
  return (
    <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
      {menu && <button type="button" className="rounded border border-slate-400 px-2 py-1 md:hidden" aria-expanded={menu.open} aria-controls="sidebar" onClick={menu.toggle}>Menu</button>}
      <Link to="/" className="font-bold">Cert Study Hub</Link>
      {menu && <CertCrumb />}
      <div className="ml-auto flex w-full max-w-md items-center gap-2">
        {menu && <Search />}
        <button type="button" onClick={flip} aria-pressed={theme === 'dark'} className="ml-auto shrink-0 rounded border border-slate-400 px-2 py-1 text-sm">{theme === 'dark' ? 'Light' : 'Dark'}</button>
      </div>
    </header>
  )
}

function CertCrumb() {
  const c = useCert()
  return (
    <nav aria-label="Breadcrumb" className="hidden truncate text-sm text-slate-600 lg:block dark:text-slate-400">
      {c.provider} › {c.topic} › <Link to={c.base} className="underline">{c.info.code}</Link>
    </nav>
  )
}

const skip = <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2 dark:focus:bg-slate-900">Skip to content</a>

/** Hub pages: header only. */
export function HubLayout() {
  return (<>{skip}<Header /><main id="main" tabIndex={-1} className="min-w-0 p-4 md:p-8"><Outlet /></main></>)
}

/** Cert pages: header + sidebar. */
export default function CertLayout() {
  const [open, setOpen] = useState(false)
  return (
    <>
      {skip}
      <Header menu={{ open, toggle: () => setOpen(!open) }} />
      <div className="md:grid md:grid-cols-[18rem_1fr]">
        <aside id="sidebar" className={`${open ? 'block' : 'hidden'} border-r border-slate-300 bg-white md:sticky md:top-[3.25rem] md:block md:h-[calc(100vh-3.25rem)] md:overflow-y-auto dark:border-slate-700 dark:bg-slate-950`}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 p-4 md:p-8"><Outlet /></main>
      </div>
    </>
  )
}
