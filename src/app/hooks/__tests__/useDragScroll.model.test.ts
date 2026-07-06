import { describe, expect, it } from 'vitest'
import {
  createDragState,
  createIdleDragState,
  dominantWheelDelta,
  hasPassedDragThreshold,
} from '../useDragScroll.model'

describe('useDragScroll model', () => {
  it('creates a fresh drag session from the active pointer', () => {
    expect(createIdleDragState()).toMatchObject({ isMouseDown: false, pointerId: null })
    expect(createDragState(120, 7)).toEqual({
      isMouseDown: true,
      pointerId: 7,
      startX: 120,
      lastX: 120,
      hasDragged: false,
      prevSnapType: null,
    })
  })

  it('only marks dragging after movement passes the configured threshold', () => {
    const state = createDragState(100, null)

    expect(hasPassedDragThreshold(state, 105, 5)).toBe(false)
    expect(state.hasDragged).toBe(false)
    expect(hasPassedDragThreshold(state, 106, 5)).toBe(true)
    expect(state.hasDragged).toBe(true)
    expect(hasPassedDragThreshold(state, 101, 5)).toBe(true)
  })

  it('uses the dominant wheel axis for horizontal scroll mapping', () => {
    expect(dominantWheelDelta(30, 10)).toBe(30)
    expect(dominantWheelDelta(10, -30)).toBe(-30)
  })
})
