// catalog.json + each cert's content/**/*.md -> src/generated/
//   catalog.json                 providers > topics > certs (+ page/mock counts)
//   <slug>/index.json            nav metadata (eager)
//   <slug>/pages-<domain>.json   full pages (lazy, one chunk per domain)
//   <slug>/search.json           MiniSearch docs (lazy)
//   <slug>/mock-<n>.json         mock sets (lazy)
import fs from 'node:fs'
import path from 'node:path'
import { SITE_ROOT, catalog, certs, contentDir, loadPages, examMap } from './lib/content.mjs'

const out = path.join(SITE_ROOT, 'src/generated')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const strip = (md) => md.replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>|[\]()-]+/g, ' ').replace(/\s+/g, ' ')
const taskKey = (p) => (p.kind === 'task' ? p.tasks[0].split('.').map((n) => n.padStart(2, '0')).join('.') : p.title)
const stats = {}

for (const c of certs) {
  const dir = path.join(out, c.slug)
  fs.mkdirSync(dir)
  const pages = loadPages(c)
    .map(({ data, body }) => ({ ...data, body }))
    .sort((a, b) => a.domain.localeCompare(b.domain) || taskKey(a).localeCompare(taskKey(b)))
  const byDomain = {}
  for (const p of pages) (byDomain[p.domain] ??= []).push(p)
  for (const [d, list] of Object.entries(byDomain)) fs.writeFileSync(path.join(dir, `pages-${d}.json`), JSON.stringify(list))

  let mocks = 0
  const mockDir = path.join(contentDir(c), 'mock')
  if (fs.existsSync(mockDir)) {
    for (const f of fs.readdirSync(mockDir).filter((x) => /^set\d+\.json$/.test(x))) {
      fs.copyFileSync(path.join(mockDir, f), path.join(dir, `mock-${f.match(/\d+/)[0]}.json`))
      mocks++
    }
  }
  const m = examMap(c)
  fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({
    domains: m.domains.map(({ id, name, weightPct }) => ({ id, name, weightPct })),
    mocks,
    pages: pages.map((p) => ({ id: p.id, kind: p.kind, domain: p.domain, title: p.title, tasks: p.tasks ?? [], quizCount: p.quiz?.length ?? 0, hasDiagram: !!p.diagram })),
  }))
  fs.writeFileSync(path.join(dir, 'search.json'), JSON.stringify(pages.map((p) => ({ id: p.id, title: p.title, domain: p.domain, services: (p.services ?? []).join(' '), text: strip(p.body).slice(0, 8000) }))))
  stats[c.slug] = { pages: pages.length, mocks, durationMinutes: m.exam.durationMinutes, questions: m.exam.scoredQuestions + m.exam.unscoredQuestions }
  console.log(`content: ${c.slug}: ${pages.length} pages, ${mocks} mock sets`)
}

// Public catalog: drop script-only fields (dir, mock rules), add slug + stats.
const pub = {
  providers: catalog.providers.map((p) => ({
    id: p.id, name: p.name,
    topics: p.topics.map((t) => ({
      id: t.id, name: t.name,
      certs: t.certs.map(({ id, code, name }) => ({ id, code, name, slug: `${p.id}-${t.id}-${id}`, ...stats[`${p.id}-${t.id}-${id}`] })),
    })),
  })),
}
fs.writeFileSync(path.join(out, 'catalog.json'), JSON.stringify(pub))
