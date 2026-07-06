/**
 * useDragScroll
 *
 * Hook that enables drag-to-scroll behavior on horizontal scrollable containers.
 * This emulates the mobile touch-drag experience when using a mouse in the mock app.
 *
 * @returns Object with ref to attach to scrollable container and active drag state
 *
 * @example
 * ```tsx
 * function ScrollableComponent() {
 *   const { ref } = useDragScroll<HTMLDivElement>()
 *   return (
 *     <div ref={ref} className="overflow-x-auto">
 *       {children}
 *     </div>
 *   )
 * }
 * ```
 */

import { useEffect, useRef, useState, type RefObject } from 'react'
import { restoreScrollSnapType, useDragScrollHandlers } from './useDragScroll.handlers'
import { createIdleDragState, type DragState } from './useDragScroll.model'

interface UseDragScrollOptions {
  /** Minimum drag distance to be considered a drag vs click (default: 5px) */
  dragThreshold?: number
  /** Maps mouse wheel movement to horizontal scrolling when enabled (default: false) */
  enableWheelScroll?: boolean
  /** Multiplier for wheel-to-horizontal mapping speed (default: 1) */
  wheelScrollSpeed?: number
}

interface UseDragScrollReturn<T extends HTMLElement> {
  /** Ref to attach to the scrollable container */
  ref: RefObject<T | null>
  /** Whether the user is currently dragging */
  isDragging: boolean
}

/**
 * Provides the use Drag Scroll store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useDragScroll<T extends HTMLElement = HTMLDivElement>(
  options: UseDragScrollOptions = {},
): UseDragScrollReturn<T> {
  const { dragThreshold = 5, enableWheelScroll = false, wheelScrollSpeed = 1 } = options

  const ref = useRef<T | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Track drag state without causing re-renders
  const dragStateRef = useRef<DragState>(createIdleDragState())
  const {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleWheel,
    handleClick,
  } = useDragScrollHandlers(ref, dragStateRef, setIsDragging, {
    dragThreshold,
    enableWheelScroll,
    wheelScrollSpeed,
  })

  useEffect(() => {
    const container = ref.current
    if (!container) return

    container.addEventListener('pointerdown', handlePointerDown)
    container.addEventListener('mousedown', handleMouseDown)
    container.addEventListener('touchstart', handleTouchStart, { passive: true })
    container.addEventListener('click', handleClick, true)
    if (enableWheelScroll) {
      container.addEventListener('wheel', handleWheel, { passive: false })
    }

    Object.assign(container.style, { cursor: 'grab', touchAction: 'pan-y' })

    return () => {
      container.removeEventListener('pointerdown', handlePointerDown)
      container.removeEventListener('mousedown', handleMouseDown)
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('click', handleClick, true)
      container.removeEventListener('wheel', handleWheel)
      Object.assign(container.style, { cursor: '', touchAction: '' })
      restoreScrollSnapType(container, dragStateRef)

      // Clean up any lingering document listeners
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
      document.removeEventListener('pointercancel', handlePointerUp)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
      document.removeEventListener('touchcancel', handleTouchEnd)
    }
  }, [
    enableWheelScroll,
    handleClick,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleWheel,
  ])

  useEffect(() => {
    const container = ref.current
    if (!container) return
    container.style.cursor = isDragging ? 'grabbing' : 'grab'
  }, [isDragging])

  return { ref, isDragging }
}
