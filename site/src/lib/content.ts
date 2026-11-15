import catalogJson from '../generated/catalog.json'
import type { Catalog, CertIndex, MockSet, Page } from './types'

export const catalog = catalogJson as Catalog
export const SERVICES = 'services'

const indexes = import.meta.glob<CertIndex>('../generated/*/index.json', { eager: true, import: 'default' })
const pageLoaders = import.meta.glob<{ default: Page[] }>('../generated/*/pages-*.json')
const mockLoaders = import.meta.glob<{ default: MockSet }>('../generated/*/mock-*.json')
const cache = new Map<string, Page[]>()

/** Everything the UI needs for one certification, keyed by its catalog slug. */
export function certContent(slug: string) {
  const { domains, pages, mocks: mockCount } = indexes[`../generated/${slug}/index.json`]
  return {
    domains, pages, mockCount,
    domainName: (id: string) => (id === SERVICES ? 'Service Reference' : (domains.find((d) => d.id === id)?.name ?? id)),
    pagesIn: (domain: string) => pages.filter((p) => p.domain === domain),
    groups: [...domains.map((d) => d.id), SERVICES],
    async loadPage(id: string): Promise<Page | undefined> {
      const meta = pages.find((p) => p.id === id)
      if (!meta) return undefined
      const key = `../generated/${slug}/pages-${meta.domain}.json`
      if (!cache.has(key)) cache.set(key, (await pageLoaders[key]()).default)
      return cache.get(key)!.find((p) => p.id === id)
    },
    async loadMock(n: number): Promise<MockSet | undefined> {
      const l = mockLoaders[`../generated/${slug}/mock-${n}.json`]
      return l ? (await l()).default : undefined
    },
  }
}
export type CertContent = ReturnType<typeof certContent>

export const certPath = (provider: string, topic: string, cert: string) => `/c/${provider}/${topic}/${cert}`
