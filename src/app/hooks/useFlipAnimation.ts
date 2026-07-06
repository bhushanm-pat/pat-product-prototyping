import { useEffect, useState } from 'react'

/**
 * Toggles a boolean on a fixed interval while enabled.
 */
export function useFlipAnimation(intervalMs: number, enabled = true): { isFlipped: boolean } {
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setIsFlipped(false)
      return
    }

    const intervalId = setInterval(() => {
      setIsFlipped((prev) => !prev)
    }, intervalMs)

    return () => {
      clearInterval(intervalId)
    }
  }, [enabled, intervalMs])

  return { isFlipped }
}
