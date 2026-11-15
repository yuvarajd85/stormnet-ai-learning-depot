// Every exam-map task, skill and service must be covered by a content page.
import { loadPages, examMap, allServiceNames } from './lib/content.mjs'

const m = examMap()
const pages = loadPages()
const taskPages = new Set(pages.filter((p) => p.data.kind === 'task').flatMap((p) => p.data.tasks ?? []))
const skills = new Set(pages.flatMap((p) => p.data.skills ?? []))
const services = new Set(pages.filter((p) => p.data.kind === 'service').flatMap((p) => p.data.services ?? []))
const gaps = []
for (const t of m.tasks) {
  if (!taskPages.has(t.id)) gaps.push(`task ${t.id} has no task page`)
  for (const s of t.skills) if (!skills.has(s.id)) gaps.push(`skill ${s.id} not covered`)
}
for (const s of allServiceNames(m)) if (!services.has(s)) gaps.push(`service "${s}" not covered`)
for (const p of pages) for (const s of p.data.services ?? []) if (!allServiceNames(m).includes(s)) gaps.push(`${p.file}: unknown service "${s}"`)
for (const p of pages) {
  const heads = [...p.body.matchAll(/^## (\d)\./gm)].map((m) => m[1]).join('')
  if (heads !== '12345678') gaps.push(`${p.file}: sections ${heads} (need 1-8)`)
  if (!p.data.sources?.length) gaps.push(`${p.file}: no sources`)
  const q = p.data.quiz ?? []
  if (q.length < 5 || q.length > 8) gaps.push(`${p.file}: ${q.length} quiz questions (need 5-8)`)
  q.forEach((x, i) => {
    if (!x.source) gaps.push(`${p.file} q${i + 1}: no source`)
    if (!x.options?.every((o) => o.explain)) gaps.push(`${p.file} q${i + 1}: option missing explanation`)
    const c = x.options?.filter((o) => o.correct).length
    if (x.type === 'single' ? c !== 1 : c < 2) gaps.push(`${p.file} q${i + 1}: ${c} correct for ${x.type}`)
  })
}
gaps.forEach((g) => console.log('GAP', g))
console.log(`${gaps.length} gaps (${m.tasks.length} tasks, ${m.tasks.reduce((a, t) => a + t.skills.length, 0)} skills, ${allServiceNames(m).length} services, ${pages.length} pages)`)
process.exit(gaps.length ? 1 : 0)
