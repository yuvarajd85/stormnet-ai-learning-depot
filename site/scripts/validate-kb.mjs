import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/content.mjs'

const f = path.join(ROOT, 'kb/knowledge-base.jsonl')
const rows = fs.readFileSync(f, 'utf8').trim().split('\n').map((l, i) => { try { return JSON.parse(l) } catch { console.log(`ERR line ${i + 1}: invalid JSON`); process.exit(1) } })
const errs = [], ids = new Set()
const isStrArr = (a) => Array.isArray(a) && a.every((x) => typeof x === 'string')
let max = 0, min = 1e9
for (const r of rows) {
  const w = r.id
  if (typeof r.id !== 'string' || ids.has(r.id)) errs.push(`${w}: missing/duplicate id`)
  ids.add(r.id)
  if (!['content', 'quiz'].includes(r.type)) errs.push(`${w}: bad type`)
  if (typeof r.domain !== 'string') errs.push(`${w}: domain`)
  if (r.service !== null && typeof r.service !== 'string') errs.push(`${w}: service`)
  if (typeof r.section !== 'string' || !r.section) errs.push(`${w}: section`)
  if (typeof r.text !== 'string' || r.text.length < 40) errs.push(`${w}: text`)
  if (!isStrArr(r.source_urls) || !r.source_urls.length || !r.source_urls.every((u) => u.startsWith('https://'))) errs.push(`${w}: source_urls`)
  if (!isStrArr(r.tags) || !r.tags.length) errs.push(`${w}: tags`)
  const t = Math.ceil(r.text.length / 4)
  if (r.type === 'content') { max = Math.max(max, t); min = Math.min(min, t); if (t > 700) errs.push(`${w}: ${t} tokens > 700`) }
}
errs.forEach((e) => console.log('ERR', e))
console.log(`kb: ${rows.length} chunks (${rows.filter((r) => r.type === 'quiz').length} quiz); content chunk tokens min ${min} max ${max}; ${errs.length} errors`)
process.exit(errs.length ? 1 : 0)
