import { useEffect, useRef, type RefObject } from 'react'

/**
 * Returns a ref that scrolls an active Backoffice sidebar item into view when its active key changes.
 */
export function useActiveSidebarItemScroll(
  shouldScroll: boolean,
  scrollKey: string | null,
): RefObject<HTMLButtonElement | null> {
  const activeItemRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!shouldScroll) return
    scrollActiveSidebarItemIntoView(activeItemRef.current)
  }, [scrollKey, shouldScroll])

  return activeItemRef
}

function scrollActiveSidebarItemIntoView(activeItem: HTMLButtonElement | null): void {
  if (activeItem === null || typeof activeItem.scrollIntoView !== 'function') return

  requestAnimationFrame(() => {
    activeItem.scrollIntoView({ block: 'center' })
  })
}
