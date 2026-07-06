import { describe, expect, it } from 'vitest'

import {
  createFlyingStars,
  getRecycleCounterValues,
  getRecycleFlightPathFromRects,
  resolveRecycleDisplayValues,
} from '@/app/components/dialogs/StarExchange/useStarRecycleAnimation.model'

const ZERO_RNG = () => 0

describe('createFlyingStars', () => {
  it('creates deterministic flying-star particles when rng is injected', () => {
    const nextIdRef = { current: 5 }
    const particles = createFlyingStars({ startX: 100, startY: 200, endX: 300, endY: 400 }, nextIdRef, ZERO_RNG)

    expect(particles).toHaveLength(8)
    expect(particles[0]).toEqual({
      id: 5,
      startX: 70,
      startY: 190,
      endX: 295,
      endY: 395,
      delay: 0,
      size: 14,
    })
    expect(nextIdRef.current).toBe(13)
  })
})

describe('getRecycleFlightPathFromRects', () => {
  it('returns source and target centers relative to the dialog', () => {
    expect(
      getRecycleFlightPathFromRects({
        dialogRect: { left: 10, top: 20, width: 320, height: 600 },
        sourceRect: { left: 90, top: 160, width: 40, height: 20 },
        targetRect: { left: 250, top: 70, width: 30, height: 50 },
      }),
    ).toEqual({
      startX: 100,
      startY: 150,
      endX: 255,
      endY: 75,
    })
  })
})

describe('getRecycleCounterValues', () => {
  it('eases the recycle value down while adding earned stars to the header balance', () => {
    expect(getRecycleCounterValues({ elapsedMs: 450, startBalance: 100, starsEarned: 80 })).toEqual({
      recycleValue: 10,
      headerValue: 170,
      isComplete: false,
    })
  })

  it('marks the counter complete at the animation duration', () => {
    expect(getRecycleCounterValues({ elapsedMs: 900, startBalance: 100, starsEarned: 80 })).toEqual({
      recycleValue: 0,
      headerValue: 180,
      isComplete: true,
    })
  })
})

describe('resolveRecycleDisplayValues', () => {
  it('uses live summary values before the recycle starts', () => {
    expect(
      resolveRecycleDisplayValues({
        animHeaderValue: null,
        animRecycleValue: null,
        balance: 100,
        hasRecycled: false,
        isRecycling: false,
        snapshotCards: 2,
        snapshotSets: 1,
        summaryCards: 4,
        summarySets: 3,
        summaryStars: 40,
      }),
    ).toEqual({
      displayBalance: 100,
      displayCards: 4,
      displaySets: 3,
      displayStars: 40,
    })
  })

  it('keeps the recycle snapshot visible while animated values overlay balance and stars', () => {
    expect(
      resolveRecycleDisplayValues({
        animHeaderValue: 125,
        animRecycleValue: 15,
        balance: 100,
        hasRecycled: false,
        isRecycling: true,
        snapshotCards: 2,
        snapshotSets: 1,
        summaryCards: 0,
        summarySets: 0,
        summaryStars: 0,
      }),
    ).toEqual({
      displayBalance: 125,
      displayCards: 2,
      displaySets: 1,
      displayStars: 15,
    })
  })

  it('shows the consumed snapshot and zero stars after recycle completes', () => {
    expect(
      resolveRecycleDisplayValues({
        animHeaderValue: null,
        animRecycleValue: null,
        balance: 140,
        hasRecycled: true,
        isRecycling: false,
        snapshotCards: 2,
        snapshotSets: 1,
        summaryCards: 0,
        summarySets: 0,
        summaryStars: 0,
      }),
    ).toEqual({
      displayBalance: 140,
      displayCards: 2,
      displaySets: 1,
      displayStars: 0,
    })
  })
})
