import { useCallback, useRef, useState, type RefObject } from 'react'

interface UseHorizontalScrollIndexOptions<TElement extends HTMLElement> {
  getStep?: (container: TElement) => number
}

interface UseHorizontalScrollIndexResult<TElement extends HTMLElement> {
  ref: RefObject<TElement | null>
  activeIndex: number
  handleScroll: () => void
}

function getContainerWidthStep(container: HTMLElement): number {
  return container.clientWidth
}

/**
 * Tracks the active item index for a horizontally scrolling snap-style container.
 *
 * The hook owns only the mechanical ref, index state, and scroll handler. Callers
 * keep brand-specific markup and can provide custom step measurement when cards
 * are not exactly one container width.
 *
 * @param options - Horizontal index calculation options.
 * @param options.getStep - Optional per-container step size resolver.
 * @returns Ref, active index, and scroll handler for the scroll container.
 *
 * @example
 * ```tsx
 * const { ref, activeIndex, handleScroll } = useHorizontalScrollIndex<HTMLDivElement>()
 *
 * return <div ref={ref} onScroll={handleScroll}>{slides}</div>
 * ```
 */
export function useHorizontalScrollIndex<TElement extends HTMLElement>(
  options: UseHorizontalScrollIndexOptions<TElement> = {},
): UseHorizontalScrollIndexResult<TElement> {
  const { getStep = getContainerWidthStep } = options
  const ref = useRef<TElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const handleScroll = useCallback(() => {
    const container = ref.current
    if (!container) return

    setActiveIndex(Math.round(container.scrollLeft / getStep(container)))
  }, [getStep])

  return { ref, activeIndex, handleScroll }
}
