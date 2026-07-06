import { getIconUrls, getThemeConfig } from '@/app/randomreward-simulator'
import type { ActiveRandomReward, GeneratedPrize, PrizeType, RngFunction } from '@/app/randomreward-simulator'
import type { PrizeFeatureKey, PrizeTableItem, RandomReward } from '@/app/types/random-reward'
import { coalesce } from '@/shared/utils/guards'

interface RandomRewardWheelBridgeActions {
  clearAllRewards: () => void
  assignReward: (reward: RandomReward) => void
  openWheel: (rewardCode: string) => void
}

const PRIZE_TYPE_FEATURE_KEYS: Record<PrizeType, PrizeFeatureKey> = {
  GC: 'gc',
  SC: 'sc',
  FREE_SPINS: 'free_spin',
  XP: 'xp_variant',
  PURCHASE_OFFER: 'purchase_offer',
  NO_WIN: 'no_win',
  COLLECTIBLE_PACK: 'collectible_pack',
  AVATAR_FRAME: 'avatar_frame',
  AVATAR: 'avatar',
}

/**
 * Resolve the winning prize index for a simulator reward.
 */
export function resolveWinningPrizeIndex(reward: ActiveRandomReward, rng: RngFunction = Math.random): number {
  if (reward.wonPrizeIndex !== undefined && reward.wonPrizeIndex >= 0 && reward.wonPrizeIndex < reward.prizes.length) {
    return reward.wonPrizeIndex
  }

  if (reward.wonPrize !== undefined) {
    const index = reward.prizes.findIndex((prize) => prize.label === reward.wonPrize?.label)
    if (index >= 0) return index
  }

  if (reward.prizes.length === 0) return 0

  return Math.floor(rng() * reward.prizes.length)
}

/**
 * Convert a simulator random reward into the production-style wheel payload
 * consumed by the shared random-reward dialog store.
 */
export function convertToRandomReward(
  reward: ActiveRandomReward,
  brandDomain = 'playfame.com',
  rng: RngFunction = Math.random,
): RandomReward {
  const themeConfig = getThemeConfig(reward.config.theme)
  const icons = getIconUrls()
  const winningIndex = resolveWinningPrizeIndex(reward, rng)

  return {
    code: reward.id,
    status: reward.status === 'claimed' ? 'completed' : 'assigned',
    displayName: reward.config.name,
    shortDisplayName: themeConfig.shortName ?? reward.config.name.substring(0, 10),
    iconSmallClosed: icons.closedSmall,
    iconLargeClosed: icons.closedLarge,
    iconSmallOpen: icons.openSmall,
    iconLargeOpen: icons.openLarge,
    timeLimited: true,
    termUrl: `https://www.${brandDomain}/terms`,
    displayTagline: reward.config.description ?? 'Spin to win!',
    placementTypes: [{ code: 'lobby', featureKey: 'lobby_placement' }],
    gameType: { code: 'wheel_of_fortune', featureKey: 'wheel_of_fortune' },
    prizeTable: {
      code: `prize-table-${reward.id}`,
      items: reward.prizes.map((prize, index) => convertPrizeToTableItem(prize, index)),
    },
    winningItemIndex: winningIndex,
    requestId: `req-${reward.id}`,
    theme: reward.config.theme,
    createdAt: reward.createdAt,
    expiresAt: reward.expiresAt,
  }
}

/**
 * Bridges a simulator random reward into the legacy wheel store and opens it.
 *
 * @param reward - Simulator reward to convert into a wheel payload.
 * @param brandDomain - Brand domain used for the generated terms URL.
 * @param actions - Injected wheel-store actions used to replace and open the reward.
 * @returns The converted wheel reward assigned to the store.
 */
export function openSimulatorRandomRewardWheel(
  reward: ActiveRandomReward,
  brandDomain: string,
  actions: RandomRewardWheelBridgeActions,
): RandomReward {
  const converted = convertToRandomReward(reward, brandDomain)

  actions.clearAllRewards()
  actions.assignReward(converted)
  actions.openWheel(converted.code)

  return converted
}

function convertPrizeToTableItem(prize: GeneratedPrize, index: number): PrizeTableItem {
  const featureKey = mapPrizeTypeToFeatureKey(prize.type)
  return {
    code: `prize-${String(index)}`,
    name: prize.label,
    rank: index,
    probability: 1,
    prizes: [
      {
        code: featureKey,
        featureKey,
        data: buildPrizeData(featureKey, prize),
      },
    ],
  }
}

function mapPrizeTypeToFeatureKey(type: PrizeType): PrizeFeatureKey {
  return PRIZE_TYPE_FEATURE_KEYS[type]
}

function buildPrizeData(featureKey: PrizeFeatureKey, prize: GeneratedPrize): Record<string, unknown> {
  switch (featureKey) {
    case 'gc':
      return { gcAmount: coalesce(prize.amount, 0) }
    case 'sc':
      return { scAmount: coalesce(prize.amount, 0) }
    case 'free_spin':
      return {
        freeSpinsPrizeInfo: {
          bonusCode: 'BONUS_FS',
          productCode: 'GAME_SLOTS',
          count: coalesce(prize.freeSpinsCount, 0),
        },
      }
    case 'xp_variant':
      return { xpAmount: coalesce(prize.amount, 0), variantName: 'XP' }
    case 'purchase_offer':
      return {
        purchaseOfferInfo: {
          discount: coalesce(prize.discount, 0),
          offerTemplateCode: 'OFFER',
          purchaseOfferTags: [],
        },
      }
    case 'collectible_pack':
      return { collectiblePackType: prize.packType }
    case 'avatar_frame':
      return { avatarFrameId: prize.frameId }
    case 'avatar':
      return { avatarId: prize.avatarId }
    case 'no_win':
    default:
      return {}
  }
}
