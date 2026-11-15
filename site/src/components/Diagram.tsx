import { lazy, Suspense } from 'react'
import type { Diagram as D } from '../lib/types'

const Impl = lazy(() => import('./DiagramImpl')) // React Flow only loads on pages that have a diagram

export default function Diagram({ diagram }: { diagram: D }) {
  return <Suspense fallback={<p role="status">Loading diagram…</p>}><Impl diagram={diagram} /></Suspense>
}
