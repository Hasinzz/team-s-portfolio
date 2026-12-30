import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Generic async data-fetching hook with loading, error, and refetch support.
 * Cancels stale responses when dependencies change or the component unmounts.
 */
export default function useQuery(queryFn, deps = []) {
  const fnRef = useRef(queryFn)
  useEffect(() => {
    fnRef.current = queryFn
  })

  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [tick, setTick] = useState(0)

  const refetch = useCallback(() => setTick((n) => n + 1), [])
  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    let active = true

    Promise.resolve()
      .then(() => {
        if (active) setState((prev) => ({ ...prev, loading: true, error: null }))
        return fnRef.current()
      })
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((err) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: err?.message || 'Unable to load data.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [depsKey, tick])

  return { ...state, refetch }
}
