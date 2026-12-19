import { useCallback, useEffect, useRef, useState } from 'react'

export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const fnRef = useRef(fn)
  fnRef.current = fn
  const runId = useRef(0)

  const load = useCallback(() => {
    const id = ++runId.current
    setState((s) => ({ ...s, loading: true, error: null }))
    return fnRef.current().then(
      (data) => id === runId.current && setState({ data, error: null, loading: false }),
      (error) => id === runId.current && setState({ data: null, error, loading: false }),
    )
  }, [])

  useEffect(() => { load() }, [load, ...deps])

  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), [])
  return { ...state, reload: load, setData }
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Personal Page` : 'Personal Page'
  }, [title])
}
