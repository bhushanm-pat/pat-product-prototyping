import { describe, expect, it } from 'vitest'
import {
  advanceReelAnimation,
  createIdleReelAnimationState,
  createInitialReelAnimationStates,
  DRAW_SLOT_MACHINE_TIMING,
  getDrawSlotBlurAmount,
  getReelDecelerationPlan,
  getReelLandingTarget,
  getReelStopDelay,
  getRequiredReelTargetIndex,
  normalizeDrawSlotOffset,
  prepareReelsForSpin,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/components/renderers/drawSlotMachineModel'

describe('drawSlotMachineModel', () => {
  it('normalizes offsets into the icon strip cycle', () => {
    expect(normalizeDrawSlotOffset(5)).toBe(1)
    expect(normalizeDrawSlotOffset(-1)).toBe(3)
  })

  it('scales blur by velocity threshold and cap', () => {
    expect(getDrawSlotBlurAmount(2.9, 15)).toBe(0)
    expect(getDrawSlotBlurAmount(7.5, 15)).toBe(1.5)
    expect(getDrawSlotBlurAmount(30, 15)).toBe(3)
  })

  it('prepares reels with target and lose-overshoot indices', () => {
    const reels = createInitialReelAnimationStates(3).map((reel) => ({ ...reel, offset: 2.4, phase: 'complete' }))

    expect(prepareReelsForSpin(reels, ['first', 'second', 'third'], true)).toEqual([
      { ...createIdleReelAnimationState(), offset: 2, targetIndex: 1 },
      { ...createIdleReelAnimationState(), offset: 2, targetIndex: 2 },
      { ...createIdleReelAnimationState(), offset: 2, targetIndex: 3, overshootIndex: 0 },
    ])
  })

  it('calculates staggered stop delays', () => {
    expect(getReelStopDelay(2, 1500, 600)).toBe(2820)
  })

  it('calculates forward-only deceleration plans', () => {
    expect(getReelDecelerationPlan(3.4, 1)).toEqual({
      decelEndOffset: 13,
      totalDistance: 9.6,
    })
  })

  it('resolves landing targets and rejects missing targets', () => {
    expect(getReelLandingTarget({ ...createIdleReelAnimationState(), targetIndex: 2, overshootIndex: 1 }, 2)).toBe(1)
    expect(getRequiredReelTargetIndex({ ...createIdleReelAnimationState(), targetIndex: 2 })).toBe(2)
    expect(() => getRequiredReelTargetIndex(createIdleReelAnimationState())).toThrow(
      'Draw slot reel is missing target index',
    )
  })

  it('advances reel phases through spin, overshoot, spring-back, and reveal states', () => {
    expect(
      advanceReelAnimation(
        { ...createIdleReelAnimationState(), phase: 'accelerating', phaseStartTime: 0 },
        0,
        DRAW_SLOT_MACHINE_TIMING.accelerationDuration,
        0.016,
        15,
      ),
    ).toMatchObject({ phase: 'spinning', velocity: 15 })
    expect(
      advanceReelAnimation(
        {
          ...createIdleReelAnimationState(),
          phase: 'decelerating',
          targetIndex: 2,
          overshootIndex: 3,
          decelStartOffset: 4,
          decelEndOffset: 8,
          phaseStartTime: 0,
        },
        2,
        DRAW_SLOT_MACHINE_TIMING.decelerationDuration,
        0.016,
        15,
      ),
    ).toMatchObject({ phase: 'overshootPaused', offset: 3 })
    expect(
      advanceReelAnimation(
        { ...createIdleReelAnimationState(), phase: 'overshootPaused', targetIndex: 2, offset: 3, phaseStartTime: 0 },
        2,
        DRAW_SLOT_MACHINE_TIMING.overshootPause,
        0.016,
        15,
      ),
    ).toMatchObject({ phase: 'springingBack', decelStartOffset: 3, decelEndOffset: 2 })
    expect(
      advanceReelAnimation(
        {
          ...createIdleReelAnimationState(),
          phase: 'springingBack',
          decelStartOffset: 3,
          decelEndOffset: 2,
          phaseStartTime: 0,
        },
        2,
        DRAW_SLOT_MACHINE_TIMING.springBackDuration,
        0.016,
        15,
      ),
    ).toMatchObject({ phase: 'revealing', offset: 2, scale: 1 })
    expect(
      advanceReelAnimation(
        { ...createIdleReelAnimationState(), phase: 'revealing', phaseStartTime: 0 },
        0,
        DRAW_SLOT_MACHINE_TIMING.revealDuration,
        0.016,
        15,
      ),
    ).toMatchObject({ phase: 'complete', scale: 1 })
  })
})
