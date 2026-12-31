import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import CertLayout, { HubLayout } from './components/Layout'
import { CertRoute } from './lib/cert'
import Hub from './pages/Hub'
import Home from './pages/Home'
import MockList from './pages/MockList'

// Heavy routes (markdown renderer, exam runner) split out of the initial bundle.
const PageView = lazy(() => import('./pages/PageView'))
const MockExam = lazy(() => import('./pages/MockExam'))
const LearnHome = lazy(() => import('./learn/LearnHome'))
const LearnPage = lazy(() => import('./learn/LearnPage'))

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<p role="status" className="p-6">Loading…</p>}>
        <Routes>
          <Route element={<HubLayout />}>
            <Route index element={<Hub />} />
            <Route path="learn" element={<LearnHome />} />
            <Route path="learn/claude-code/:id?" element={<LearnPage topic="claude-code" />} />
            <Route path="learn/inference/:id?" element={<LearnPage topic="inference" />} />
            <Route path="*" element={<p>Not found.</p>} />
          </Route>
          <Route path="c/:provider/:topic/:cert" element={<CertRoute />}>
            <Route element={<CertLayout />}>
              <Route index element={<Home />} />
              <Route path="p/:id" element={<PageView />} />
              <Route path="mock" element={<MockList />} />
              <Route path="mock/:n" element={<MockExam />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  )
}
