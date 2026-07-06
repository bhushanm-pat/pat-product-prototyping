import { describe, expect, it } from 'vitest'

import { createConfetti, getFanPositions } from '@/app/components/card-pack/cardPackAnimationHooks'

const ZERO_RNG = () => 0

describe('cardPackAnimationHooks pure helpers', () => {
  it('creates deterministic confetti when rng is injected', () => {
    const confetti = createConfetti(ZERO_RNG)

    expect(confetti).toHaveLength(16)
    expect(confetti[0]).toEqual({
      id: 0,
      angle: 0,
      distance: 60,
      rotation: -90,
      size: 3,
    })
  })

  it('falls back to the five-card fan layout for unsupported counts', () => {
    expect(getFanPositions(99)).toEqual(getFanPositions(5))
  })
})
