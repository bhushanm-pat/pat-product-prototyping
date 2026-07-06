import { describe, expect, it } from 'vitest'

import type { WheelReward } from '@/app/types/shopNew'
import { pickWeightedWheelReward } from '@/app/components/shop-new/wheelRewards'

const REWARDS: WheelReward[] = [
  { type: 'gc', amount: 1_000, label: '1K GC', probability: 0.25, color: 'var(--color-gold)' },
  { type: 'sc', amount: 5, label: '5 SC', probability: 0.25, color: 'var(--color-success)' },
  { type: 'spins', amount: 10, label: '10 Spins', probability: 0.5, color: 'var(--color-cyan-400)' },
]

describe('pickWeightedWheelReward', () => {
  it('uses injected rng to select the weighted segment', () => {
    expect(pickWeightedWheelReward(REWARDS, () => 0.24)).toEqual({ reward: REWARDS[0], index: 0 })
    expect(pickWeightedWheelReward(REWARDS, () => 0.26)).toEqual({ reward: REWARDS[1], index: 1 })
    expect(pickWeightedWheelReward(REWARDS, () => 0.99)).toEqual({ reward: REWARDS[2], index: 2 })
  })

  it('falls back to the final reward when probabilities do not reach the roll', () => {
    const partialRewards = REWARDS.map((reward) => ({ ...reward, probability: 0.1 }))

    expect(pickWeightedWheelReward(partialRewards, () => 0.95)).toEqual({ reward: partialRewards[2], index: 2 })
  })

  it('throws on empty reward arrays', () => {
    expect(() => pickWeightedWheelReward([], () => 0)).toThrow(
      'pickWeightedWheelReward called with empty rewards array',
    )
  })
})
