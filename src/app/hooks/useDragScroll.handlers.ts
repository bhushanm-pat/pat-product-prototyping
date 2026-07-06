import { useCallback, type RefObject } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { createDragState, dominantWheelDelta, hasPassedDragThreshold, type DragState } from './useDragScroll.model'

interface DragScrollHandlerOptions {
  dragThreshold: number
  enableWheelScroll: boolean
  wheelScrollSpeed: number
}

interface DragStateRef {
  current: DragState
}

interface DragActions {
  updateScrollFromClientX: (clientX: number) => void
  finishDrag: () => void
}

interface MouseDragHandlers {
  handleMouseDown: (e: MouseEvent) => void
  handleMouseMove: (e: MouseEvent) => void
  handleMouseUp: () => void
}

interface PointerDragHandlers {
  handlePointerDown: (e: PointerEvent) => void
  handlePointerMove: (e: PointerEvent) => void
  handlePointerUp: (e: PointerEvent) => void
}

interface TouchDragHandlers {
  handleTouchStart: (e: TouchEvent) => void
  handleTouchMove: (e: TouchEvent) => void
  handleTouchEnd: (e: TouchEvent) => void
}

interface DragScrollHandlers extends MouseDragHandlers, PointerDragHandlers, TouchDragHandlers {
  handleWheel: (e: WheelEvent) => void
  handleClick: (e: MouseEvent) => void
}

/**
 * Restores the inline scroll snap type suspended during an active drag.
 *
 * @param container - Scroll container that owns the inline snap style.
 * @param dragStateRef - Mutable drag state with the previous snap value.
 * @returns Nothing.
 */
export function restoreScrollSnapType(container: HTMLElement, dragStateRef: DragStateRef): void {
  const dragState = dragStateRef.current
  if (dragState.prevSnapType == null) return

  container.style.scrollSnapType = dragState.prevSnapType
  dragState.prevSnapType = null
}

function useDragActions<T extends HTMLElement>(
  ref: RefObject<T | null>,
  dragStateRef: DragStateRef,
  setIsDragging: (value: boolean) => void,
  dragThreshold: number,
): DragActions {
  const { clearTimeouts: clearFinishTimer, scheduleTimeout: scheduleFinishTimer } = useTimeoutRegistry()

  const updateScrollFromClientX = useCallback(
    (clientX: number) => {
      const container = ref.current
      if (!container || !dragStateRef.current.isMouseDown) return

      const wasDragging = dragStateRef.current.hasDragged
      if (!hasPassedDragThreshold(dragStateRef.current, clientX, dragThreshold)) return
      if (!wasDragging) {
        setIsDragging(true)
        // Mandatory scroll-snap re-snaps after every programmatic scrollLeft
        // assignment, which nullifies drag movement. Suspend snapping for the
        // duration of the drag; finishDrag restores it so the browser settles
        // on the nearest snap point on release.
        dragStateRef.current.prevSnapType = container.style.scrollSnapType
        container.style.scrollSnapType = 'none'
      }

      const delta = clientX - dragStateRef.current.lastX
      dragStateRef.current.lastX = clientX
      container.scrollLeft = container.scrollLeft - delta
    },
    [dragStateRef, dragThreshold, ref, setIsDragging],
  )

  const finishDrag = useCallback(() => {
    const hadDragged = dragStateRef.current.hasDragged
    dragStateRef.current.isMouseDown = false
    dragStateRef.current.pointerId = null

    if (hadDragged) {
      const container = ref.current
      if (container) {
        restoreScrollSnapType(container, dragStateRef)
      }
      clearFinishTimer()
      scheduleFinishTimer(() => {
        setIsDragging(false)
        dragStateRef.current.hasDragged = false
      }, 0)
    }
  }, [clearFinishTimer, dragStateRef, ref, scheduleFinishTimer, setIsDragging])

  return { updateScrollFromClientX, finishDrag }
}

function useMouseDragHandlers<T extends HTMLElement>(
  ref: RefObject<T | null>,
  dragStateRef: DragStateRef,
  actions: DragActions,
): MouseDragHandlers {
  const { updateScrollFromClientX, finishDrag } = actions

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragStateRef.current.isMouseDown) return

      const wasDragging = dragStateRef.current.hasDragged
      updateScrollFromClientX(e.clientX)
      if (wasDragging || dragStateRef.current.hasDragged) e.preventDefault()
    },
    [dragStateRef, updateScrollFromClientX],
  )

  const handleMouseUp = useCallback(() => {
    if (!dragStateRef.current.isMouseDown) return

    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    finishDrag()
  }, [dragStateRef, finishDrag, handleMouseMove])

  const handleMouseDown = useCallback(
    (e: MouseEvent) => {
      const container = ref.current
      if (!container || e.button !== 0 || dragStateRef.current.pointerId != null) return

      e.preventDefault()
      dragStateRef.current = createDragState(e.clientX, null)

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [dragStateRef, handleMouseMove, handleMouseUp, ref],
  )

  return { handleMouseDown, handleMouseMove, handleMouseUp }
}

function usePointerDragHandlers<T extends HTMLElement>(
  ref: RefObject<T | null>,
  dragStateRef: DragStateRef,
  actions: DragActions,
): PointerDragHandlers {
  const { updateScrollFromClientX, finishDrag } = actions

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragStateRef.current.isMouseDown || dragStateRef.current.pointerId !== e.pointerId) return

      const wasDragging = dragStateRef.current.hasDragged
      updateScrollFromClientX(e.clientX)
      if (wasDragging || dragStateRef.current.hasDragged) e.preventDefault()

      // Capture only once a real drag engages. Capturing on pointerdown would
      // retarget the subsequent click to the container, killing taps on every
      // child control (icons, cards) for mouse users.
      if (!wasDragging && dragStateRef.current.hasDragged) {
        const container = ref.current
        try {
          container?.setPointerCapture(e.pointerId)
        } catch {
          // Document listeners still track the drag when capture is unavailable.
        }
      }
    },
    [dragStateRef, ref, updateScrollFromClientX],
  )

  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      const container = ref.current
      if (!dragStateRef.current.isMouseDown || dragStateRef.current.pointerId !== e.pointerId) return

      if (container) {
        try {
          if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId)
        } catch {
          // Capture may already be released after pointer cancel.
        }
      }

      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
      document.removeEventListener('pointercancel', handlePointerUp)
      finishDrag()
    },
    [dragStateRef, finishDrag, handlePointerMove, ref],
  )

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      const container = ref.current
      if (!container || e.button !== 0 || !e.isPrimary || dragStateRef.current.isMouseDown) return

      if (e.pointerType !== 'touch') e.preventDefault()
      dragStateRef.current = createDragState(e.clientX, e.pointerId)

      document.addEventListener('pointermove', handlePointerMove)
      document.addEventListener('pointerup', handlePointerUp)
      document.addEventListener('pointercancel', handlePointerUp)
    },
    [dragStateRef, handlePointerMove, handlePointerUp, ref],
  )

  return { handlePointerDown, handlePointerMove, handlePointerUp }
}

function useTouchDragHandlers(dragStateRef: DragStateRef, actions: DragActions): TouchDragHandlers {
  const { updateScrollFromClientX, finishDrag } = actions

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!dragStateRef.current.isMouseDown) return

      const touch = findTrackedTouch(e.touches, dragStateRef.current.pointerId)
      if (!touch) return

      const wasDragging = dragStateRef.current.hasDragged
      updateScrollFromClientX(touch.clientX)
      if (wasDragging || dragStateRef.current.hasDragged) e.preventDefault()
    },
    [dragStateRef, updateScrollFromClientX],
  )

  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (!dragStateRef.current.isMouseDown || findTrackedTouch(e.touches, dragStateRef.current.pointerId)) return

      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
      document.removeEventListener('touchcancel', handleTouchEnd)
      finishDrag()
    },
    [dragStateRef, finishDrag, handleTouchMove],
  )

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      const touch = getTouchAt(e.touches, 0)
      if (e.touches.length !== 1 || !touch || dragStateRef.current.isMouseDown) return

      dragStateRef.current = createDragState(touch.clientX, touch.identifier)

      document.addEventListener('touchmove', handleTouchMove, { passive: false })
      document.addEventListener('touchend', handleTouchEnd)
      document.addEventListener('touchcancel', handleTouchEnd)
    },
    [dragStateRef, handleTouchEnd, handleTouchMove],
  )

  return { handleTouchStart, handleTouchMove, handleTouchEnd }
}

/**
 * Builds stable DOM event handlers used by the drag-scroll hook lifecycle.
 *
 * @param ref - Scroll container ref owned by the public hook.
 * @param dragStateRef - Mutable drag state shared across event handlers.
 * @param setIsDragging - React state setter for the public dragging flag.
 * @param options - Required drag threshold and wheel mapping options.
 * @returns Mouse, pointer, touch, wheel, and click handlers for lifecycle attachment.
 */
export function useDragScrollHandlers<T extends HTMLElement>(
  ref: RefObject<T | null>,
  dragStateRef: DragStateRef,
  setIsDragging: (value: boolean) => void,
  options: DragScrollHandlerOptions,
): DragScrollHandlers {
  const { dragThreshold, enableWheelScroll, wheelScrollSpeed } = options
  const actions = useDragActions(ref, dragStateRef, setIsDragging, dragThreshold)
  const mouseHandlers = useMouseDragHandlers(ref, dragStateRef, actions)
  const pointerHandlers = usePointerDragHandlers(ref, dragStateRef, actions)
  const touchHandlers = useTouchDragHandlers(dragStateRef, actions)

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      const container = ref.current
      if (!enableWheelScroll || !container) return

      const dominantDelta = dominantWheelDelta(e.deltaX, e.deltaY)
      if (dominantDelta === 0) return

      container.scrollLeft += dominantDelta * wheelScrollSpeed
      e.preventDefault()
    },
    [enableWheelScroll, ref, wheelScrollSpeed],
  )

  const handleClick = useCallback(
    (e: MouseEvent) => {
      if (!dragStateRef.current.hasDragged) return

      e.preventDefault()
      e.stopPropagation()
      dragStateRef.current.hasDragged = false
    },
    [dragStateRef],
  )

  return {
    ...mouseHandlers,
    ...pointerHandlers,
    ...touchHandlers,
    handleWheel,
    handleClick,
  }
}

function getTouchAt(touches: TouchList, index: number): Touch | null {
  return (typeof touches.item === 'function' ? touches.item(index) : touches[index]) ?? null
}

function findTrackedTouch(touches: TouchList, pointerId: number | null): Touch | null {
  if (pointerId == null) return null

  for (let index = 0; index < touches.length; index += 1) {
    const touch = getTouchAt(touches, index)
    if (touch?.identifier === pointerId) return touch
  }

  return null
}
