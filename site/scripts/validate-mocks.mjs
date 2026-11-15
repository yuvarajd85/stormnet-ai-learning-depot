// 5 sets x 75 questions, domain split 23/20/15/9/8, valid keys, explanations on every option, sources.
import fs from 'node:fs'
import path from 'node:path'
import { CONTENT, cert } from './lib/content.mjs'

const { sets: SETS, total: TOTAL, split: SPLIT } = cert.mock, SRC = new RegExp(cert.mock.sourcePattern)
const errs = []
const err = (m) => errs.push(m)
const texts = new Set()
for (let n = 1; n <= SETS; n++) {
  const f = path.join(CONTENT, 'mock', `set${n}.json`)
  if (!fs.existsSync(f)) { err(`set${n}.json missing`); continue }
  const s = JSON.parse(fs.readFileSync(f, 'utf8'))
  const qs = s.questions ?? []
  if (qs.length !== TOTAL) err(`set${n}: ${qs.length} questions, expected ${TOTAL}`)
  const counts = {}
  const ids = new Set()
  let multi = 0
  qs.forEach((q, i) => {
    const w = `set${n} q${i + 1}`
    counts[q.domain] = (counts[q.domain] ?? 0) + 1
    if (!q.id || ids.has(q.id)) err(`${w}: missing/duplicate id`)
    ids.add(q.id)
    if (!(q.domain in SPLIT)) err(`${w}: bad domain ${q.domain}`)
    if (!q.q || q.q.length < 40) err(`${w}: question text too short`)
    if (texts.has(q.q)) err(`${w}: duplicate question text`)
    texts.add(q.q)
    const right = q.options?.filter((o) => o.correct).length ?? 0
    if (q.type === 'single') { if (q.options?.length !== 4 || right !== 1) err(`${w}: single needs 4 options/1 correct (has ${q.options?.length}/${right})`) }
    else if (q.type === 'multi') { multi++; if ((q.options?.length ?? 0) < 5 || right < 2) err(`${w}: multi needs >=5 options/>=2 correct (has ${q.options?.length}/${right})`) }
    else err(`${w}: bad type ${q.type}`)
    q.options?.forEach((o, k) => { if (!o.text || !o.explain || o.explain.length < 15) err(`${w} option ${k + 1}: missing text/explanation`) })
    if (!SRC.test(q.source ?? '')) err(`${w}: source must match ${cert.mock.sourcePattern}`)
  })
  for (const [d, c] of Object.entries(SPLIT)) if ((counts[d] ?? 0) !== c) err(`set${n}: ${d} has ${counts[d] ?? 0}, expected ${c}`)
  console.log(`set${n}: ${qs.length} q, ${multi} multi-response, domains ${JSON.stringify(counts)}`)
}
errs.forEach((e) => console.log('ERR', e))
console.log(`${errs.length} errors`)
process.exit(errs.length ? 1 : 0)
