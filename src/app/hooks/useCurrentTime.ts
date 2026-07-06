import { useCallback, useEffect, useMemo, useState } from 'react'

const DEFAULT_CURRENT_TIME_INTERVAL_MS = 60_000

export interface UseCurrentTimeOptions {
  intervalMs?: number
  enabled?: boolean
}

export interface UseCurrentTimeResult {
  nowMs: number
  refreshNow: () => number
}

/**
 * Returns a periodically refreshed `Date.now()` snapshot.
 */
export function useCurrentTime(options: UseCurrentTimeOptions = {}): UseCurrentTimeResult {
  const { intervalMs = DEFAULT_CURRENT_TIME_INTERVAL_MS, enabled = true } = options
  const [nowMs, setNowMs] = useState(() => Date.now())

  const refreshNow = useCallback(() => {
    const nextNowMs = Date.now()
    setNowMs(nextNowMs)
    return nextNowMs
  }, [])

  useEffect(() => {
    if (!enabled) return

    refreshNow()
    const interval = setInterval(refreshNow, intervalMs)

    return () => {
      clearInterval(interval)
    }
  }, [enabled, intervalMs, refreshNow])

  return useMemo(() => ({ nowMs, refreshNow }), [nowMs, refreshNow])
}
