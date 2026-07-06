import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'

interface DropdownPositionOptions {
  align: 'left' | 'right'
  isOpen: boolean
  popoverRef: RefObject<HTMLDivElement | null>
  triggerRef: RefObject<HTMLDivElement | null>
}

interface DropdownPosition {
  top: number
  left: number
}

const MENU_OFFSET = 4
const VIEWPORT_PADDING = 8

/** Computes and tracks fixed-position coordinates for a dropdown popover. */
export function useDropdownPosition({
  align,
  isOpen,
  popoverRef,
  triggerRef,
}: DropdownPositionOptions): DropdownPosition {
  const [coords, setCoords] = useState<DropdownPosition>({ top: 0, left: 0 })

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    const popover = popoverRef.current
    if (!trigger || !popover || !isOpen) return

    const triggerRect = trigger.getBoundingClientRect()
    const contentRect = popover.getBoundingClientRect()
    const viewportHeight = window.innerHeight
    const viewportWidth = window.innerWidth
    const topbarBoundary = trigger.closest('[data-demo-ui-topbar="true"]')

    let top = triggerRect.bottom + MENU_OFFSET
    if (topbarBoundary instanceof HTMLElement) {
      top = Math.max(top, topbarBoundary.getBoundingClientRect().bottom + MENU_OFFSET)
    }

    if (top + contentRect.height > viewportHeight) {
      const topSpace = triggerRect.top
      const bottomSpace = viewportHeight - triggerRect.bottom
      if (topSpace > bottomSpace) {
        top = Math.max(VIEWPORT_PADDING, triggerRect.top - contentRect.height - MENU_OFFSET)
      }
    }

    const baseLeft = align === 'right' ? triggerRect.right - contentRect.width : triggerRect.left
    const left = Math.max(VIEWPORT_PADDING, Math.min(baseLeft, viewportWidth - contentRect.width - VIEWPORT_PADDING))
    setCoords({ top, left })
  }, [align, isOpen, popoverRef, triggerRef])

  useLayoutEffect(() => {
    if (!isOpen) return

    let rafId: number | null = null

    const throttledUpdate = () => {
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        updatePosition()
        rafId = null
      })
    }

    throttledUpdate()
    window.addEventListener('resize', throttledUpdate)
    window.addEventListener('scroll', throttledUpdate, true)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', throttledUpdate)
      window.removeEventListener('scroll', throttledUpdate, true)
    }
  }, [isOpen, updatePosition])

  return coords
}
