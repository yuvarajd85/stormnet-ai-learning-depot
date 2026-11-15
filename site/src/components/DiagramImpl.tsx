import { useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MarkerType, type Node, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Diagram } from '../lib/types'

export default function DiagramImpl({ diagram }: { diagram: Diagram }) {
  const [sel, setSel] = useState<string | null>(null)
  const dark = document.documentElement.classList.contains('dark')
  const nodes: Node[] = useMemo(() => diagram.nodes.map((n) => ({ id: n.id, position: { x: n.x, y: n.y }, data: { label: n.label }, style: { padding: 8, fontSize: 13, borderRadius: 8, width: 'auto' } })), [diagram])
  const edges: Edge[] = useMemo(() => diagram.edges.map((e, i) => ({ id: `e${i}`, source: e.from, target: e.to, label: e.label, markerEnd: { type: MarkerType.ArrowClosed }, animated: false })), [diagram])
  const node = diagram.nodes.find((n) => n.id === sel)
  return (
    <div className="not-prose">
      <div className="h-[420px] rounded-lg border border-slate-300 dark:border-slate-700" role="group" aria-label="Interactive architecture diagram. Drag nodes, scroll to zoom, select a node for details.">
        <ReactFlow nodes={nodes} edges={edges} fitView colorMode={dark ? 'dark' : 'light'} nodesDraggable nodesConnectable={false} onNodeClick={(_, n) => setSel(n.id)} onPaneClick={() => setSel(null)} onKeyDown={(e) => e.key === 'Escape' && setSel(null)}>
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      {node && (
        <aside role="dialog" aria-label={node.label} className="mt-2 rounded-lg border border-indigo-300 bg-indigo-50 p-4 dark:border-indigo-700 dark:bg-indigo-950">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold">{node.label}</h3>
            <button type="button" onClick={() => setSel(null)} className="rounded px-2 underline">Close</button>
          </div>
          <dl className="mt-1 space-y-1 text-sm">
            <div><dt className="inline font-semibold">What it does: </dt><dd className="inline">{node.what}</dd></div>
            <div><dt className="inline font-semibold">Why it's here: </dt><dd className="inline">{node.why}</dd></div>
            <div><dt className="inline font-semibold">Exam tip: </dt><dd className="inline">{node.tip}</dd></div>
          </dl>
        </aside>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer">Diagram as text</summary>
        <ul className="ml-5 list-disc">
          {diagram.edges.map((e, i) => (
            <li key={i}>{diagram.nodes.find((n) => n.id === e.from)?.label} → {diagram.nodes.find((n) => n.id === e.to)?.label}{e.label ? ` (${e.label})` : ''}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}
