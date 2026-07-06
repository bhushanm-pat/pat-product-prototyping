import { useMemo } from 'react'

import { getStreamDuration } from '@/app/types/livestream'
import { useCurrentTime } from './useCurrentTime'

/**
 * Returns a formatted livestream/session duration that refreshes every second.
 */
export function useStreamDuration(startedAt: number): string {
  const { nowMs } = useCurrentTime({ intervalMs: 1000 })
  return useMemo(() => getStreamDuration(startedAt, nowMs), [nowMs, startedAt])
}
