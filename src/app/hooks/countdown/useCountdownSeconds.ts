import { useEffect, useState } from 'react'

import { useCurrentTime } from '../useCurrentTime'

interface CountdownAnchor {
  initialSeconds: number
  startedAtMs: number
}

function normalizeSeconds(seconds: number): number {
  return Math.max(0, Math.floor(seconds))
}

/**
 * Counts down from an initial second value using elapsed wall time.
 */
export function useCountdownSeconds(initialSeconds: number, intervalMs = 1000): number {
  const [anchor, setAnchor] = useState<CountdownAnchor>(() => ({
    initialSeconds: normalizeSeconds(initialSeconds),
    startedAtMs: Date.now(),
  }))

  useEffect(() => {
    setAnchor({
      initialSeconds: normalizeSeconds(initialSeconds),
      startedAtMs: Date.now(),
    })
  }, [initialSeconds])

  const { nowMs } = useCurrentTime({ enabled: anchor.initialSeconds > 0, intervalMs })
  const elapsedSeconds = Math.floor(Math.max(0, nowMs - anchor.startedAtMs) / 1000)

  return Math.max(0, anchor.initialSeconds - elapsedSeconds)
}
