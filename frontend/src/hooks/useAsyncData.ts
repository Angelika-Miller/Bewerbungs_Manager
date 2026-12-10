import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../lib/errors'

interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
}

export interface AsyncData<T> extends AsyncState<T> {
  reload: () => void
  update: (change: (current: T) => T) => void
}

export function useAsyncData<T>(
  load: () => Promise<T>,
  fallbackError: string,
): AsyncData<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    error: null,
    loading: true,
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (active) {
          setState({ data, error: null, loading: false })
        }
      })
      .catch((caught) => {
        if (active) {
          setState((current) => ({
            ...current,
            error: errorMessage(caught, fallbackError),
            loading: false,
          }))
        }
      })
    return () => {
      active = false
    }
  }, [load, fallbackError, version])

  const reload = useCallback(() => {
    setState((current) => ({ ...current, error: null, loading: true }))
    setVersion((current) => current + 1)
  }, [])

  const update = useCallback((change: (current: T) => T) => {
    setState((current) =>
      current.data === null
        ? current
        : { ...current, data: change(current.data) },
    )
  }, [])

  return { ...state, reload, update }
}
