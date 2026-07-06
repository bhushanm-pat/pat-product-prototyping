/**
 * Random Reward Registry Store
 *
 * Multi-reward registry that manages multiple random rewards simultaneously.
 * Built using the shared createRegistryStore factory.
 */

import { createRegistryStore } from '@/app/simulator-shared'
import type { ActiveRandomReward, GeneratedPrize, PrizeConfig, RandomRewardConfig } from '../types'
import { getIconUrls, getPrizeIconUrl } from '../constants'
import { validateConfig } from '../utils/validateConfig'
import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatAvatarFrameRewardLabel } from '@/app/rewards/cosmeticRewards'
import { coalesce } from '@/shared/utils/guards'
import {
  createRandomRewardExtendedActions,
  type RandomRewardExtendedActions,
  type RandomRewardExtendedState,
} from './randomRewardRegistryActions'

function generatePrizeLabel(prize: PrizeConfig): string {
  if (prize.label) return prize.label

  switch (prize.type) {
    case 'GC':
      return `${(prize.amount ?? 0).toLocaleString()} Gold Coins`
    case 'SC':
      return `${String(prize.amount ?? 0)} Sweepstake Coins`
    case 'FREE_SPINS':
      return `${String(prize.freeSpinsCount ?? 0)} Free Spins`
    case 'XP':
      return `${String(prize.amount ?? 0)} Stars`
    case 'PURCHASE_OFFER':
      return `${String(prize.discount ?? 0)}% Off`
    case 'COLLECTIBLE_PACK':
      return 'Card Pack'
    case 'AVATAR_FRAME':
      return formatAvatarFrameRewardLabel(prize.frameId)
    case 'AVATAR':
      return formatAvatarRewardLabel(prize.avatarId)
    case 'NO_WIN':
      return 'Try Again'
    default:
      return 'Prize'
  }
}

function generatePrizes(prizes: PrizeConfig[]): GeneratedPrize[] {
  return prizes.map((prize) => ({
    type: prize.type,
    amount: prize.amount,
    freeSpinsCount: prize.freeSpinsCount,
    discount: prize.discount,
    packType: prize.packType,
    frameId: prize.frameId,
    avatarId: prize.avatarId,
    label: generatePrizeLabel(prize),
    iconUrl: getPrizeIconUrl(prize.type),
  }))
}

function buildActiveRandomReward(id: string, config: RandomRewardConfig): ActiveRandomReward {
  const now = Date.now()
  const expiresAt = now + config.durationMinutes * 60 * 1000
  const iconUrls = getIconUrls()

  return {
    id,
    config: {
      ...config,
      iconClosedUrl: coalesce(config.iconClosedUrl, iconUrls.closedLarge),
      iconOpenUrl: coalesce(config.iconOpenUrl, iconUrls.openLarge),
    },
    createdAt: now,
    expiresAt,
    status: 'available',
    prizes: generatePrizes(config.prizes),
  }
}

function getResetFields(): Partial<ActiveRandomReward> {
  return {
    status: 'available',
    wonPrize: undefined,
    wonPrizeIndex: undefined,
  }
}

function getExpireFields(): Partial<ActiveRandomReward> {
  return {
    status: 'expired',
  }
}

/**
 * Provides the use Random Reward Registry store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useRandomRewardRegistry = createRegistryStore<
  RandomRewardConfig,
  ActiveRandomReward,
  RandomRewardExtendedState,
  RandomRewardExtendedActions
>({
  storeName: 'random-reward-registry',
  entityName: 'Random reward',
  itemsKey: 'rewards',
  validateConfig,
  buildActive: buildActiveRandomReward,
  getResetFields,
  getExpireFields,
  extendedInitialState: {
    selectedRewardId: null,
    isClaimingInProgress: false,
  },
  getExtendedClearState: () => ({
    selectedRewardId: null,
    isClaimingInProgress: false,
  }),
  getRemoveState: (removedId, state) => ({
    selectedRewardId: state.selectedRewardId === removedId ? null : state.selectedRewardId,
  }),
  createExtendedActions: createRandomRewardExtendedActions,
  persistExtendedFields: [],
})

export type { RandomRewardExtendedState, RandomRewardExtendedActions }
