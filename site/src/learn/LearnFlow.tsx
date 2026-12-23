import { useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MarkerType, type Node, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { flows } from './diagrams'

export default function LearnFlow({ id }: { id: string }) {
  const flow = flows[id]
  const [sel, setSel] = useState<string | null>(null)
  const dark = document.documentElement.classList.contains('dark')
  const nodes: Node[] = useMemo(() => (flow?.nodes ?? []).map((n) => ({ id: n.id, position: { x: n.x, y: n.y }, data: { label: n.label }, style: { padding: 8, fontSize: 13, borderRadius: 8, width: 'auto' } })), [flow])
  const edges: Edge[] = useMemo(() => (flow?.edges ?? []).map(([s, t, l], i) => ({ id: `e${i}`, source: s, target: t, label: l, markerEnd: { type: MarkerType.ArrowClosed } })), [flow])
  if (!flow) return <p>Unknown diagram “{id}”.</p>
  const node = flow.nodes.find((n) => n.id === sel)
  return (
    <div className="not-prose my-6">
      <div className="h-[380px] rounded-lg border border-line" role="group" aria-label="Interactive diagram. Drag to pan, scroll to zoom, select a node for details.">
        <ReactFlow nodes={nodes} edges={edges} fitView colorMode={dark ? 'dark' : 'light'} nodesDraggable nodesConnectable={false} onNodeClick={(_, n) => setSel(n.id)} onPaneClick={() => setSel(null)} onKeyDown={(e) => e.key === 'Escape' && setSel(null)}>
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      {node && (
        <aside role="dialog" aria-label={node.label} className="mt-2 rounded-lg border border-line bg-card p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold">{node.label}</h3>
            <button type="button" onClick={() => setSel(null)} className="rounded px-2 underline">Close</button>
          </div>
          <dl className="mt-1 space-y-1 text-sm">
            <div><dt className="inline font-semibold">What: </dt><dd className="inline">{node.what}</dd></div>
            <div><dt className="inline font-semibold">Where: </dt><dd className="inline">{node.where}</dd></div>
            <div><dt className="inline font-semibold">When: </dt><dd className="inline">{node.when}</dd></div>
          </dl>
        </aside>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer">Diagram as text</summary>
        <ul className="ml-5 list-disc">
          {flow.edges.map(([s, t, l], i) => <li key={i}>{flow.nodes.find((n) => n.id === s)?.label} → {flow.nodes.find((n) => n.id === t)?.label}{l ? ` (${l})` : ''}</li>)}
        </ul>
      </details>
    </div>
  )
}
