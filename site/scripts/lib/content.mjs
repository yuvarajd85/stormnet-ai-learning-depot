// Shared by build-content, check-gaps, check-urls, validate-*, build-kb.
// Page frontmatter schema (content/**/*.md):
//   id, kind: task|service, domain: <exam-map domain id>|services, title,
//   tasks: ["1.1"]   skills: ["1.1.1"]   services: ["Amazon Bedrock", ...]  (names from exam-map.json)
//   sources: [url]   diagram?: {nodes:[{id,label,what,why,tip,x,y}], edges:[{from,to,label?}]}
//   quiz: [{q, type: single|multi, options:[{text, correct, explain}], source}]
// Body: sections headed "## 1. What it is" ... "## 8. Sources" per the content template.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

// catalog.json (repo root) lists every provider > topic > cert. Scripts act on one cert: CERT=<provider>/<topic>/<cert> (default: first).
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = path.resolve(SITE, '..')
export const catalog = JSON.parse(fs.readFileSync(path.join(REPO, 'catalog.json'), 'utf8'))
export const certs = catalog.providers.flatMap((p) => p.topics.flatMap((t) => t.certs.map((c) => ({ ...c, provider: p.id, topic: t.id, slug: `${p.id}-${t.id}-${c.id}` }))))
export const cert = certs.find((c) => `${c.provider}/${c.topic}/${c.id}` === process.env.CERT) ?? certs[0]
export const SITE_ROOT = SITE
export const ROOT = path.join(REPO, cert.dir)
export const CONTENT = path.join(ROOT, 'content')
export const contentDir = (c = cert) => path.join(REPO, c.dir, 'content')
export const examMap = (c = cert) => JSON.parse(fs.readFileSync(path.join(contentDir(c), 'exam-map.json'), 'utf8'))

export function loadPages(c = cert) {
  const out = []
  for (const dir of [...examMap(c).domains.map((d) => d.id), 'services']) {
    const d = path.join(contentDir(c), dir)
    if (!fs.existsSync(d)) continue
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.md')).sort()) {
      const { data, content } = matter(fs.readFileSync(path.join(d, f), 'utf8'))
      out.push({ file: `content/${dir}/${f}`, data, body: content })
    }
  }
  return out
}

export const allServiceNames = (m = examMap()) => Object.values(m.services.categories).flat()
