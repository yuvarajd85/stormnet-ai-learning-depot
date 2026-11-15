import { createContext, useContext, useMemo } from 'react'
import { Navigate, Outlet, useParams } from 'react-router-dom'
import { catalog, certContent, certPath, type CertContent } from './content'
import type { CatalogCert } from './types'

export interface CertCtx extends CertContent { slug: string; base: string; info: CatalogCert; provider: string; topic: string }
const Ctx = createContext<CertCtx | null>(null)
export const useCert = () => useContext(Ctx)!

/** Route element for /c/:provider/:topic/:cert/*: resolves the cert from the catalog and provides its content. */
export function CertRoute() {
  const { provider = '', topic = '', cert = '' } = useParams()
  const p = catalog.providers.find((x) => x.id === provider)
  const t = p?.topics.find((x) => x.id === topic)
  const info = t?.certs.find((x) => x.id === cert)
  const value = useMemo<CertCtx | null>(() => info && p && t
    ? { ...certContent(info.slug), slug: info.slug, base: certPath(p.id, t.id, info.id), info, provider: p.name, topic: t.name }
    : null, [info, p, t])
  if (!value) return <Navigate to="/" replace />
  return <Ctx.Provider value={value}><Outlet /></Ctx.Provider>
}
