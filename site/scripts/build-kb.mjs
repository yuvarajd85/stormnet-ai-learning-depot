// content/**/*.md -> kb/knowledge-base.jsonl. One chunk/line: {id,type,domain,service,section,text,source_urls,tags}.
// Content chunks split on "## n." section boundaries; oversized sections split on block boundaries (<=500 tokens);
// undersized adjacent sections of the SAME page are merged (<=500 tokens). Quiz questions are separate type:"quiz" chunks.
// Token estimate = chars/4. Chunks never mix pages.
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, loadPages } from './lib/content.mjs'

const tok = (s) => Math.ceil(s.length / 4)
const MIN = 300, MAX = 500
const SKIP = /^(6|7|8)\./ // diagram placeholder, quiz placeholder (quiz emitted separately), sources (metadata)
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function splitBlocks(text, budget) {
  const blocks = text.split(/\n{2,}/), out = []
  let cur = ''
  for (const b of blocks) {
    if (cur && tok(cur + '\n\n' + b) > budget) { out.push(cur); cur = b } else cur = cur ? `${cur}\n\n${b}` : b
  }
  if (cur) out.push(cur)
  return out.flatMap((c) => (tok(c) > MAX * 1.2 ? c.match(new RegExp(`[\\s\\S]{1,${budget * 4}}(?:\\n|$)`, 'g')) : [c]))
}

const lines = []
for (const { data, body } of loadPages()) {
  const svc = data.kind === 'service' ? (data.services?.[0] ?? data.title) : null
  const base = { domain: data.domain, service: svc, source_urls: data.sources }
  const tags = [...new Set([data.domain, data.kind, ...(data.tasks ?? []).map((t) => `task-${t}`), ...(data.services ?? [])])]
  const secs = body.split(/^## /m).filter(Boolean).map((s) => { const [h, ...r] = s.split('\n'); return { head: h.trim(), text: r.join('\n').trim() } })
    .filter((s) => !SKIP.test(s.head) && s.text)
  // merge small neighbours
  const merged = []
  for (const s of secs) {
    const last = merged.at(-1)
    if (last && tok(last.text) < MIN && tok(last.text + s.text) <= MAX) { last.head += ` / ${s.head.replace(/^\d+\.\s*/, '')}`; last.text += `\n\n### ${s.head}\n${s.text}` } else merged.push({ ...s })
  }
  for (const s of merged) {
    const parts = tok(s.text) > MAX ? splitBlocks(s.text, MAX) : [s.text]
    parts.forEach((t, i) => lines.push({ id: `${data.id}#${slug(s.head)}${parts.length > 1 ? `-${i + 1}` : ''}`, type: 'content', ...base, section: s.head.replace(/^\d+\.\s*/, ''), text: `${data.title} — ${s.head}\n\n${t}`, tags }))
  }
  ;(data.quiz ?? []).forEach((q, i) => {
    const opts = q.options.map((o, k) => `${String.fromCharCode(65 + k)}. ${o.text}`).join('\n')
    const ans = q.options.map((o, k) => (o.correct ? String.fromCharCode(65 + k) : null)).filter(Boolean).join(', ')
    const why = q.options.map((o, k) => `${String.fromCharCode(65 + k)} (${o.correct ? 'correct' : 'incorrect'}): ${o.explain}`).join('\n')
    lines.push({ id: `${data.id}#quiz-${i + 1}`, type: 'quiz', ...base, section: 'Section quiz', text: `Q: ${q.q}\n${opts}\nAnswer: ${ans}\n${why}`, source_urls: [...new Set([...(q.source ? [q.source] : []), ...data.sources.slice(0, 1)])], tags: [...tags, 'quiz'] })
  })
}
const out = path.join(ROOT, 'kb/knowledge-base.jsonl')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, lines.map((l) => JSON.stringify(l)).join('\n') + '\n')
console.log(`kb: ${lines.length} chunks (${lines.filter((l) => l.type === 'quiz').length} quiz) -> kb/knowledge-base.jsonl`)
