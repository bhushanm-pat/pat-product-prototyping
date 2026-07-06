import { describe, expect, it } from 'vitest'

import type { Offer } from '../types'
import { formatFreespinValue, formatRewardAmount, generateRandomRewards, getAvailableSlotCounts } from './rewardPreview'

const TEMPLATE = {
  templateSize: { w: 1, h: 1 },
  icon: 'icon',
  iconPosition: { x: 0, y: 0 },
  iconSize: { w: 1, h: 1 },
  texts: {},
}

function offer(overrides: Partial<Offer> = {}): Offer {
  return {
    offerKey: 'offer-a',
    stateBounds: {
      Locked: { x: 0, y: 0, w: 1, h: 1 },
      Unlocked: { x: 0, y: 0, w: 1, h: 1 },
      Claimed: { x: 0, y: 0, w: 1, h: 1 },
    },
    lockedImg: 'locked',
    unlockedImg: 'unlocked',
    claimedImg: 'claimed',
    ...overrides,
  }
}

describe('rewardPreview', () => {
  it('generates deterministic assignments with an injected rng', () => {
    const rewards = generateRandomRewards(
      [
        offer({
          rewardTemplates: {
            gc: TEMPLATE,
            sc: TEMPLATE,
            freespins: TEMPLATE,
          },
        }),
      ],
      3,
      () => 0,
    )

    expect(rewards['offer-a']).toEqual([{ type: 'gc', amount: 500 }])
  })

  it('sorts available reward slot counts numerically', () => {
    expect(
      getAvailableSlotCounts([
        offer({
          rewardSlots: {
            '4': [],
            '1': [],
            '2': [],
          },
        }),
      ]),
    ).toEqual(['1', '2', '4'])
  })

  it('formats display amounts by reward type', () => {
    expect(formatRewardAmount({ type: 'gc', amount: 400000 })).toBe('GC 400K')
    expect(formatRewardAmount({ type: 'sc', amount: 0.2 })).toBe('SC 0.2')
    expect(formatRewardAmount({ type: 'collectiblePack' })).toBe('')
    expect(formatFreespinValue({ type: 'freespins', valuePerSpin: 0.4 })).toBe('SC 0.4')
  })
})
