import type { BrandId } from '@/app/brands'
import { routeAvatarRewards } from '@/app/rewards/avatarRewards'
import { routeCollectiblePackRewards } from '@/app/rewards/collectiblePackRewards'
import { routeCosmeticRewards } from '@/app/rewards/cosmeticRewards'
import type { Prize } from '@/app/types/random-reward'

export interface RoutedRandomRewardPrizeCounts {
  cardPacks: number
  avatarFrames: number
  avatars: number
}

/** Routes won random-reward prizes into shared gamification stores. */
export function routeRandomRewardPrizes(prizes: readonly Prize[], brandId: BrandId): RoutedRandomRewardPrizeCounts {
  const packRewards = prizes
    .filter((prize) => prize.featureKey === 'collectible_pack')
    .map((prize) => ({ type: 'COLLECTIBLE_PACK', packType: prize.data?.collectiblePackType }))

  const frameRewards = prizes
    .filter((prize) => prize.featureKey === 'avatar_frame')
    .map((prize) => ({ type: 'AVATAR_FRAME', frameId: prize.data?.avatarFrameId }))

  const avatarRewards = prizes
    .filter((prize) => prize.featureKey === 'avatar')
    .map((prize) => ({ type: 'AVATAR', avatarId: prize.data?.avatarId }))

  return {
    cardPacks: routeCollectiblePackRewards(packRewards, { delivery: 'open' }),
    avatarFrames: routeCosmeticRewards(frameRewards, { brandId }),
    avatars: routeAvatarRewards(avatarRewards),
  }
}
