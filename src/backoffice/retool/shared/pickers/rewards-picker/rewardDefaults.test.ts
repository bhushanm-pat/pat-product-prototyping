import { describe, expect, it } from 'vitest'

import {
  AVATAR_REWARD_OPTIONS,
  CARD_PACK_REWARD_OPTIONS,
  blankFallback,
  blankReward,
  coerceAvatarRewardId,
  coerceCardPackRewardType,
} from './rewardDefaults'

describe('reward picker defaults', () => {
  it('builds prod-compatible blank coin and free-spin rewards', () => {
    expect(blankReward('sc_coin', 2)).toEqual({
      type: 'sc_coin',
      rewardCode: null,
      name: null,
      rank: 2,
      scAmount: '',
      scBonus: false,
    })
    expect(blankReward('free_spin', 3)).toMatchObject({
      type: 'free_spin',
      rank: 3,
      count: 1,
      betLevel: 1,
      fallbacks: [],
    })
    expect(blankFallback()).toMatchObject({ type: 'free_spin', count: 1, betLevel: 1 })
  })

  it('uses catalog-backed defaults for avatar and card-pack rewards', () => {
    const avatar = blankReward('avatar', 1)
    const pack = blankReward('collectible_pack', 1)

    expect(avatar.type === 'avatar' ? avatar.avatarId : '').toBe(AVATAR_REWARD_OPTIONS[0]?.value)
    expect(pack.type === 'collectible_pack' ? pack.packType : '').toBe(CARD_PACK_REWARD_OPTIONS[0]?.value)
    expect(coerceAvatarRewardId('missing-avatar')).toBe(AVATAR_REWARD_OPTIONS[0]?.value)
    expect(coerceCardPackRewardType('missing-pack')).toBe(CARD_PACK_REWARD_OPTIONS[0]?.value)
  })
})
