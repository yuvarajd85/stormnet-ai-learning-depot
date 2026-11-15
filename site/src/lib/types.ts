export interface QuizOption { text: string; correct: boolean; explain: string }
export interface QuizQ { q: string; type: 'single' | 'multi'; options: QuizOption[]; source?: string }
export interface DiagramNode { id: string; label: string; x: number; y: number; what: string; why: string; tip: string }
export interface DiagramEdge { from: string; to: string; label?: string }
export interface Diagram { nodes: DiagramNode[]; edges: DiagramEdge[] }
export interface Page {
  id: string; kind: 'task' | 'service'; domain: string; title: string
  tasks?: string[]; skills?: string[]; services?: string[]; sources: string[]
  diagram?: Diagram; quiz?: QuizQ[]; body: string
}
export interface IndexPage { id: string; kind: 'task' | 'service'; domain: string; title: string; tasks: string[]; quizCount: number; hasDiagram: boolean }
export interface DomainMeta { id: string; name: string; weightPct: number }
export interface MockQ extends QuizQ { id: string; domain: string; tasks?: string[]; source: string }
export interface MockSet { id: number; title: string; durationMinutes: number | null; questions: MockQ[] }
export interface CertIndex { domains: DomainMeta[]; mocks: number; pages: IndexPage[] }
export interface CatalogCert { id: string; code: string; name: string; slug: string; pages?: number; mocks?: number; durationMinutes?: number; questions?: number }
export interface Catalog { providers: { id: string; name: string; topics: { id: string; name: string; certs: CatalogCert[] }[] }[] }
