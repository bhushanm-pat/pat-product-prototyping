import { describe, expect, it } from 'vitest'

import {
  flattenRandomRewardsArray,
  type RandomRewardsArrayBlock,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/helpers'
import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'

const gcReward: Reward = {
  type: 'gc_coin',
  rewardCode: null,
  name: null,
  rank: 1,
  gcAmount: '1000.000',
}

const scReward: Reward = {
  type: 'sc_coin',
  rewardCode: null,
  name: null,
  rank: 2,
  scAmount: '1.000',
}

describe('placePuzzleTemplate helpers', () => {
  it('flattens legacy random rewards array blocks without dropping sibling rewards', () => {
    const block: RandomRewardsArrayBlock = {
      type: 'random_rewards_array',
      result: [scReward],
    }

    expect(flattenRandomRewardsArray([gcReward, block])).toEqual([gcReward, scReward])
  })
})
