// Every page must cite >=1 source; every cited URL (pages, quizzes, mocks) must return 200.
import fs from 'node:fs'
import path from 'node:path'
import { CONTENT, loadPages } from './lib/content.mjs'

const urls = new Map() // url -> where
const add = (u, where) => { if (u && !urls.has(u)) urls.set(u, where) }
let bad = 0
for (const p of loadPages()) {
  if (!p.data.sources?.length) { console.log(`NO SOURCES ${p.file}`); bad++ }
  p.data.sources?.forEach((u) => add(u, p.file))
  p.data.quiz?.forEach((q) => add(q.source, p.file))
}
const mockDir = path.join(CONTENT, 'mock')
if (fs.existsSync(mockDir)) for (const f of fs.readdirSync(mockDir)) JSON.parse(fs.readFileSync(path.join(mockDir, f), 'utf8')).questions?.forEach((q) => add(q.source, `mock/${f}`))

async function status(u) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (aip-c01-url-check)' }, signal: AbortSignal.timeout(20000) })
      if (r.status === 200) return 200
      if (r.status < 500 && r.status !== 429) return r.status
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 500 * (i + 1)))
  }
  return 0
}
const queue = [...urls.keys()]
const failures = []
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let u; (u = queue.shift()); ) { const s = await status(u); if (s !== 200) failures.push(`${s || 'ERR'} ${u}  (${urls.get(u)})`) }
}))
failures.sort().forEach((f) => console.log('FAIL', f))
console.log(`${urls.size} URLs checked, ${failures.length} failed, ${bad} pages without sources`)
process.exit(failures.length || bad ? 1 : 0)
