import { useSyncExternalStore } from 'react'

export interface Attempt { score: number; total: number; at: number; byDomain?: Record<string, [number, number]> }
export interface Progress { done: string[]; quiz: Record<string, Attempt>; mock: Record<string, Attempt[]> }
// One store for all certs; ids are namespaced "<slug>/<id>" so certs never collide.
const KEY = 'study.progress.v1'
const empty: Progress = { done: [], quiz: {}, mock: {} }

let state: Progress = empty
try { state = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { /* storage blocked: in-memory only */ }
const subs = new Set<() => void>()
function set(next: Progress) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
  subs.forEach((f) => f())
}

const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state)
const ns = (slug: string, id: string) => `${slug}/${id}`

/** Progress view for one cert, with un-namespaced ids, plus its mutators. */
export function useProgress(slug: string) {
  const s = useStore()
  const pre = `${slug}/`
  const strip = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(pre.length), v]))
  return {
    done: s.done.filter((x) => x.startsWith(pre)).map((x) => x.slice(pre.length)),
    quiz: strip(s.quiz), mock: strip(s.mock),
    toggleDone: (id: string) => { const k = ns(slug, id); set({ ...state, done: state.done.includes(k) ? state.done.filter((x) => x !== k) : [...state.done, k] }) },
    saveQuiz: (id: string, a: Attempt) => { const k = ns(slug, id); const prev = state.quiz[k]; if (!prev || a.score >= prev.score) set({ ...state, quiz: { ...state.quiz, [k]: a } }) },
    saveMock: (id: string, a: Attempt) => { const k = ns(slug, id); set({ ...state, mock: { ...state.mock, [k]: [...(state.mock[k] ?? []), a] } }) },
    reset: () => set({
      done: state.done.filter((x) => !x.startsWith(pre)),
      quiz: Object.fromEntries(Object.entries(state.quiz).filter(([k]) => !k.startsWith(pre))),
      mock: Object.fromEntries(Object.entries(state.mock).filter(([k]) => !k.startsWith(pre))),
    }),
  }
}
