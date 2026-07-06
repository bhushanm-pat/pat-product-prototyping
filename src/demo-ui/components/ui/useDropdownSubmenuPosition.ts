import { useEffect, useRef, useState, type RefObject } from 'react'

interface SubmenuPosition {
  top: number
  left: number
}

const SUBMENU_OFFSET = 2
const VIEWPORT_PADDING = 8

/** Measures and positions a portaled submenu relative to its trigger row. */
export function useDropdownSubmenuPosition(triggerRect: DOMRect): {
  coords: SubmenuPosition
  menuRef: RefObject<HTMLDivElement | null>
  ready: boolean
} {
  const menuRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState<SubmenuPosition>({ top: 0, left: 0 })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const menu = menuRef.current
    if (!menu) return

    const menuRect = menu.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let left = triggerRect.right + SUBMENU_OFFSET
    let top = triggerRect.top

    if (left + menuRect.width > viewportWidth - VIEWPORT_PADDING) {
      left = triggerRect.left - menuRect.width - SUBMENU_OFFSET
    }

    if (left < VIEWPORT_PADDING) {
      left = Math.max(VIEWPORT_PADDING, triggerRect.left)
      top = triggerRect.bottom + SUBMENU_OFFSET
    }

    if (top + menuRect.height > viewportHeight - VIEWPORT_PADDING) {
      top = Math.max(VIEWPORT_PADDING, viewportHeight - menuRect.height - VIEWPORT_PADDING)
    }

    setCoords({ top, left })
    setReady(true)
  }, [triggerRect])

  return { coords, menuRef, ready }
}
