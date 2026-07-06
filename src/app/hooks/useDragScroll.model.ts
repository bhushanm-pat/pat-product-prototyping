/** Mutable drag-session state kept outside React render state. */
export interface DragState {
  isMouseDown: boolean
  pointerId: number | null
  startX: number
  lastX: number
  hasDragged: boolean
  /** Inline scroll-snap-type value to restore once the drag finishes. */
  prevSnapType: string | null
}

/** Create a fresh drag state when mouse/pointer/touch input starts. */
export function createDragState(clientX: number, pointerId: number | null): DragState {
  return {
    isMouseDown: true,
    pointerId,
    startX: clientX,
    lastX: clientX,
    hasDragged: false,
    prevSnapType: null,
  }
}

/** Create the idle drag state used before any input is active. */
export function createIdleDragState(): DragState {
  return {
    ...createDragState(0, null),
    isMouseDown: false,
  }
}

/** Return the wheel delta axis that should drive horizontal scrolling. */
export function dominantWheelDelta(deltaX: number, deltaY: number): number {
  return Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY
}

/** Mark a drag as active once the pointer moves beyond threshold. */
export function hasPassedDragThreshold(state: DragState, currentX: number, dragThreshold: number): boolean {
  if (state.hasDragged) return true
  if (Math.abs(currentX - state.startX) <= dragThreshold) return false

  state.hasDragged = true
  return true
}
