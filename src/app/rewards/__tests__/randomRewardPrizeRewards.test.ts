import { beforeEach, describe, expect, it } from 'vitest'

import { routeRandomRewardPrizes } from '@/app/rewards/randomRewardPrizeRewards'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import type { Prize } from '@/app/types/random-reward'

describe('random reward prize routing', () => {
  beforeEach(() => {
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      showToast: false,
      queue: [],
    })
    useCosmeticsStore.getState().reset()
    useUserAvatarStore.getState().resetAvatarState()
  })

  it('routes won card packs, avatar frames, and avatars into shared gamification stores', () => {
    const prizes: Prize[] = [
      { code: 'pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'diamond' } },
      { code: 'frame', featureKey: 'avatar_frame', data: { avatarFrameId: 'champion' } },
      { code: 'avatar', featureKey: 'avatar', data: { avatarId: 'guy-grin-00001' } },
    ]

    const routed = routeRandomRewardPrizes(prizes, 'jackpota')

    expect(routed).toEqual({ cardPacks: 1, avatarFrames: 1, avatars: 1 })
    expect(useCardPackStore.getState().activePack?.packType).toBe('diamond')
    expect(useCardPackStore.getState().phase).toBe('ready')
    expect(useCosmeticsStore.getState().facts.jackpota).toEqual({ bankedResult: true, bestRank: 1 })
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual(['guy-grin-00001'])
  })

  it('ignores non-gamification wheel prizes', () => {
    const prizes: Prize[] = [{ code: 'coins', featureKey: 'gc', data: { gcAmount: 1000 } }]

    const routed = routeRandomRewardPrizes(prizes, 'megabonanza')

    expect(routed).toEqual({ cardPacks: 0, avatarFrames: 0, avatars: 0 })
    expect(useCardPackStore.getState().activePack).toBeNull()
    expect(useCosmeticsStore.getState().facts).toEqual({})
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual([])
  })
})
