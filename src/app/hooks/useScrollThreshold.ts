import { useEffect, useRef, useState } from 'react'

const DEFAULT_SCROLL_THRESHOLD_PX = 20

interface UseScrollThresholdOptions {
  threshold?: number
}

/**
 * Tracks whether an app scroll container has crossed a vertical scroll threshold.
 *
 * The hook subscribes to the supplied app scroll container, or to `window` when
 * no container is available, and only changes state when the threshold result
 * flips. It does not eagerly read the initial scroll position on mount.
 *
 * @param scrollContainer - App scroll container to observe, or `null` to observe `window`.
 * @param options - Scroll threshold options.
 * @param options.threshold - Pixel threshold that must be exceeded before returning `true`.
 * @returns `true` after scroll position is greater than the configured threshold.
 *
 * @example
 * ```tsx
 * const scrollContainer = useScrollContainer()
 * const scrolled = useScrollThreshold(scrollContainer)
 * ```
 */
export function useScrollThreshold(
  scrollContainer: HTMLElement | null,
  options: UseScrollThresholdOptions = {},
): boolean {
  const { threshold = DEFAULT_SCROLL_THRESHOLD_PX } = options
  const [isPastThreshold, setIsPastThreshold] = useState(false)
  const isPastThresholdRef = useRef(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = scrollContainer?.scrollTop ?? window.scrollY
      const next = scrollTop > threshold

      if (isPastThresholdRef.current === next) return

      isPastThresholdRef.current = next
      setIsPastThreshold(next)
    }

    const target = scrollContainer ?? window
    target.addEventListener('scroll', handleScroll)

    return () => {
      target.removeEventListener('scroll', handleScroll)
    }
  }, [scrollContainer, threshold])

  return isPastThreshold
}
