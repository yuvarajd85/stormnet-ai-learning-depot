import { useEffect, useState } from 'react'

/** Resolves `fn()` whenever `key` changes; undefined while loading. */
export function useAsync<T>(fn: () => Promise<T>, key: string): { data?: T; loading: boolean } {
  const [s, setS] = useState<{ key: string; data?: T }>({ key: '' })
  useEffect(() => {
    let live = true
    fn().then((data) => live && setS({ key, data }))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return { data: s.key === key ? s.data : undefined, loading: s.key !== key }
}
