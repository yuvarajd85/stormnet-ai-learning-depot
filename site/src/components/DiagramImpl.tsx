import { useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MarkerType, type Node, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Diagram } from '../lib/types'

const PALETTE = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#14b8a6', '#ef4444']

export default function DiagramImpl({ diagram }: { diagram: Diagram }) {
  const [sel, setSel] = useState<string | null>(null)
  const dark = document.documentElement.classList.contains('dark')
  const color = (i: number) => PALETTE[i % PALETTE.length]
  const nodes: Node[] = useMemo(() => diagram.nodes.map((n, i) => ({ id: n.id, position: { x: n.x, y: n.y }, data: { label: n.label }, style: { padding: 8, fontSize: 13, borderRadius: 8, width: 'auto', background: color(i) + '33', border: `2px solid ${color(i)}`, ...(n.id === sel && { boxShadow: `0 0 0 4px ${color(i)}88` }) } })), [diagram, sel])
  const edges: Edge[] = useMemo(() => diagram.edges.map((e, i) => ({ id: `e${i}`, source: e.from, target: e.to, label: e.label, animated: true, style: { stroke: color(diagram.nodes.findIndex((n) => n.id === e.from)), strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed } })), [diagram])
  const step = () => { const i = diagram.nodes.findIndex((n) => n.id === sel); setSel(diagram.nodes[(i + 1) % diagram.nodes.length].id) }
  const node = diagram.nodes.find((n) => n.id === sel)
  return (
    <div className="not-prose">
      <div className="h-[420px] rounded-lg border border-line" role="group" aria-label="Interactive architecture diagram. Drag nodes, scroll to zoom, select a node for details.">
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
