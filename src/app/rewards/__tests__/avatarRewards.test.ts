import { beforeEach, describe, expect, it } from 'vitest'

import { formatAvatarRewardLabel, normalizeAvatarRewardId, routeAvatarRewards } from '@/app/rewards/avatarRewards'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import { getDefaultRewardAvatarId } from '@/shared/gamification/avatarCatalog'

describe('avatar reward routing', () => {
  beforeEach(() => {
    useUserAvatarStore.getState().resetAvatarState()
  })

  it('formats configured avatar reward labels', () => {
    expect(formatAvatarRewardLabel('guy-grin-00001')).toBe('Guy Grin')
    expect(normalizeAvatarRewardId('guy-grin-00001')).toBe('guy-grin-00001')
  })

  it('unlocks avatar rewards once through the profile avatar store', () => {
    expect(routeAvatarRewards([{ type: 'AVATAR', avatarId: 'guy-grin-00001' }])).toBe(1)
    expect(routeAvatarRewards([{ type: 'avatar', avatarId: 'guy-grin-00001' }])).toBe(0)
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual(['guy-grin-00001'])
  })

  it('normalizes missing avatar ids to the first reward avatar fallback', () => {
    const defaultRewardAvatarId = getDefaultRewardAvatarId()

    expect(routeAvatarRewards([{ type: 'AVATAR' }])).toBe(1)
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual([defaultRewardAvatarId])
  })
})
