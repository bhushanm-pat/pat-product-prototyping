import { describe, expect, it } from 'vitest'

import { DEFAULT_RANDOM_REWARD_CONFIG } from '@/app/randomreward-simulator'
import { normalizeRandomRewardsSnapshot } from '@/demo-ui/stores/scenarios/scenarioRandomRewards'

describe('scenarioRandomRewards', () => {
  it('drops stale avatar-frame ids from normalized runtime prizes', () => {
    const snapshot = normalizeRandomRewardsSnapshot({
      hasInitialized: true,
      rewards: [
        [
          'reward-1',
          {
            config: DEFAULT_RANDOM_REWARD_CONFIG,
            createdAt: 1,
            expiresAt: 2,
            id: 'reward-1',
            prizes: [{ frameId: 'removed-frame', label: 'Frame', type: 'AVATAR_FRAME' }],
            status: 'available',
            wonPrize: { frameId: 'removed-frame', label: 'Frame', type: 'AVATAR_FRAME' },
            wonPrizeIndex: 0,
          },
        ],
      ],
      selectedRewardId: 'reward-1',
      userClearedAll: false,
    })

    const reward = snapshot?.rewards[0]?.[1]

    expect(reward?.prizes[0]).toEqual({ label: 'Frame', type: 'AVATAR_FRAME' })
    expect(reward?.wonPrize).toEqual({ label: 'Frame', type: 'AVATAR_FRAME' })
    expect(snapshot?.selectedRewardId).toBe('reward-1')
  })
})
