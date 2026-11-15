import { Link } from 'react-router-dom'
import { useCert } from '../lib/cert'
import { useProgress } from '../lib/progress'

export default function MockList() {
  const { slug, base, info, mockCount } = useCert()
  const { mock } = useProgress(slug)
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Mock exams</h1>
      <p>Original exam-style sets (single and multiple response) mirroring the {info.code} format and domain weighting. They are not real exam questions.</p>
      {mockCount === 0 && <p>No sets available yet.</p>}
      <ul className="space-y-2">
        {Array.from({ length: mockCount }, (_, i) => i + 1).map((n) => (
          <li key={n} className="rounded-lg border border-slate-300 p-3 dark:border-slate-700">
            <Link className="font-semibold underline" to={`${base}/mock/${n}`}>Mock exam {n}</Link>
            <ul className="text-sm text-slate-600 dark:text-slate-400">
              {(mock[`set${n}`] ?? []).map((a) => <li key={a.at}>{new Date(a.at).toLocaleString()}: {a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%)</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
