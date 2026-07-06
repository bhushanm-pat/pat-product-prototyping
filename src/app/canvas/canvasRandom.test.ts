import { beforeEach, describe, expect, it } from 'vitest'
import {
  createCanvasNodeId,
  getRandomFloatInclusiveWithRng,
  getRandomIntInclusiveWithRng,
  resetCanvasNodeIdCounter,
} from '@/app/canvas/canvasRandom'

describe('canvasRandom', () => {
  beforeEach(() => {
    resetCanvasNodeIdCounter()
  })

  it('calculates inclusive integer ranges with injectable randomness', () => {
    expect(getRandomIntInclusiveWithRng(() => 0, 3, 9)).toBe(3)
    expect(getRandomIntInclusiveWithRng(() => 0.999, 3, 9)).toBe(9)
    expect(getRandomIntInclusiveWithRng(() => 0.5, 10)).toBe(5)
  })

  it('calculates float ranges with injectable randomness', () => {
    expect(getRandomFloatInclusiveWithRng(() => 0.25, 10, 20)).toBe(12.5)
    expect(getRandomFloatInclusiveWithRng(() => 0.25, 20)).toBe(5)
  })

  it('creates monotonic canvas node ids', () => {
    expect(createCanvasNodeId()).toBe('canvas-1')
    expect(createCanvasNodeId()).toBe('canvas-2')
  })
})
