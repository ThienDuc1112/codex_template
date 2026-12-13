import { useEffect, useRef, useState } from 'react'
import { api } from '../services/api'

export function useResource<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    if (!path) { setLoading(false); setData(null); return }
    setLoading(true); setError(null); setData(null)
    api<T>(path).then(result => { if (active) setData(result) }).catch(failure => { if (active) setError(failure) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [path, revision])
  return { data, error, loading, reload: () => setRevision(value => value + 1) }
}

export function useOperation() {
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')
  async function run(action: () => Promise<void>, success = '') {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(null); setNotice('')
    try { await action(); setNotice(success) } catch (failure) { setError(failure) }
    finally { lock.current = false; setBusy(false) }
  }
  return { busy, error, notice, run }
}
