import { useCallback, useEffect, useRef } from 'react'

/**
 * Owns event-driven timeouts and clears them on unmount.
 */
export function useTimeoutRegistry() {
  const timeoutIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimeouts = useCallback(() => {
    for (const timeoutId of timeoutIdsRef.current) {
      clearTimeout(timeoutId)
    }
    timeoutIdsRef.current = []
  }, [])

  const scheduleTimeout = useCallback((callback: () => void, delay: number) => {
    const timeoutId = setTimeout(() => {
      timeoutIdsRef.current = timeoutIdsRef.current.filter((id) => id !== timeoutId)
      callback()
    }, delay)

    timeoutIdsRef.current.push(timeoutId)
    return timeoutId
  }, [])

  useEffect(() => {
    return () => {
      clearTimeouts()
    }
  }, [clearTimeouts])

  return { clearTimeouts, scheduleTimeout }
}
