import { useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MarkerType, type Node, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { flows } from './diagrams'

const PALETTE = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#14b8a6', '#ef4444']

export default function LearnFlow({ id }: { id: string }) {
  const flow = flows[id]
  const [sel, setSel] = useState<string | null>(null)
  const dark = document.documentElement.classList.contains('dark')
  const color = (i: number) => flow?.nodes[i]?.c ?? PALETTE[i % PALETTE.length]
  const nodes: Node[] = useMemo(() => (flow?.nodes ?? []).map((n, i) => ({ id: n.id, position: { x: n.x, y: n.y }, data: { label: n.label }, style: { padding: 8, fontSize: 13, borderRadius: 8, width: 'auto', background: color(i) + '33', border: `2px solid ${color(i)}`, ...(n.id === sel && { boxShadow: `0 0 0 4px ${color(i)}88` }) } })), [flow, sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const edges: Edge[] = useMemo(() => (flow?.edges ?? []).map(([s, t, l], i) => ({ id: `e${i}`, source: s, target: t, label: l, animated: true, style: { stroke: color(flow.nodes.findIndex((n) => n.id === s)), strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed } })), [flow]) // eslint-disable-line react-hooks/exhaustive-deps
  const step = () => { if (!flow) return; const i = flow.nodes.findIndex((n) => n.id === sel); setSel(flow.nodes[(i + 1) % flow.nodes.length].id) }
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
      <div className="mt-2 flex gap-2 text-sm">
        <button type="button" onClick={step} className="rounded border border-line px-3 py-1 font-medium">{sel ? 'Next step ▶' : 'Start walkthrough ▶'}</button>
        {sel && <button type="button" onClick={() => setSel(null)} className="rounded border border-line px-3 py-1">Reset</button>}
        <span className="self-center opacity-70">Moving dashes show direction. Step through, or click any node.</span>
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
