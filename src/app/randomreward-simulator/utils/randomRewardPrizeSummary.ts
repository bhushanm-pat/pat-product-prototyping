import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatAvatarFrameRewardLabel } from '@/app/rewards/cosmeticRewards'
import type { Prize, PrizeTableItem } from '@/app/types/random-reward'
import { formatCardPackLabel } from '@/shared/gamification/cardCollections'

export interface RandomRewardPrizeSummary {
  /** Whether the segment contains at least one winning prize. */
  hasWon: boolean
  /** Total Gold Coin amount. */
  gc: number
  /** Total Sweep Coin amount. */
  sc: number
  /** Free-spins reward, when present. */
  freeSpins: { count: number; provider?: string } | null
  /** XP reward, when present. */
  xp: { amount: number; iconUrl?: string; name?: string } | null
  /** Purchase-offer reward, when present. */
  purchaseOffer: { discount: number; price?: number } | null
  /** Collectible card pack display label. */
  packLabel: string | null
  /** Avatar frame display label. */
  frameLabel: string | null
  /** Avatar display label. */
  avatarLabel: string | null
  /** Present cosmetic display labels in render order. */
  cosmeticLabels: string[]
}

function createEmptyPrizeSummary(): RandomRewardPrizeSummary {
  return {
    hasWon: false,
    gc: 0,
    sc: 0,
    freeSpins: null,
    xp: null,
    purchaseOffer: null,
    packLabel: null,
    frameLabel: null,
    avatarLabel: null,
    cosmeticLabels: [],
  }
}

function addFreeSpinsPrize(summary: RandomRewardPrizeSummary, prize: Prize): void {
  const count = prize.data?.freeSpinsPrizeInfo?.count ?? 0
  const provider = prize.data?.freeSpinsPrizeInfo?.provider
  const nextFreeSpins: NonNullable<RandomRewardPrizeSummary['freeSpins']> = {
    count: (summary.freeSpins?.count ?? 0) + count,
  }
  const nextProvider = provider ?? summary.freeSpins?.provider
  if (nextProvider != null) {
    nextFreeSpins.provider = nextProvider
  }
  summary.freeSpins = nextFreeSpins
}

function addXpPrize(summary: RandomRewardPrizeSummary, prize: Prize): void {
  const nextXp: NonNullable<RandomRewardPrizeSummary['xp']> = {
    amount: (summary.xp?.amount ?? 0) + (prize.data?.xpAmount ?? 0),
  }
  const iconUrl = prize.data?.iconUrlLg ?? summary.xp?.iconUrl
  const name = prize.data?.variantName ?? summary.xp?.name
  if (iconUrl != null) {
    nextXp.iconUrl = iconUrl
  }
  if (name != null) {
    nextXp.name = name
  }
  summary.xp = nextXp
}

function setPurchaseOfferPrize(summary: RandomRewardPrizeSummary, prize: Prize): void {
  const nextPurchaseOffer: NonNullable<RandomRewardPrizeSummary['purchaseOffer']> = {
    discount: prize.data?.purchaseOfferInfo?.discount ?? 0,
  }
  const price = prize.data?.purchaseOfferInfo?.price
  if (price != null) {
    nextPurchaseOffer.price = price
  }
  summary.purchaseOffer = nextPurchaseOffer
}

function addCosmeticPrize(summary: RandomRewardPrizeSummary, prize: Prize): void {
  switch (prize.featureKey) {
    case 'collectible_pack':
      summary.packLabel = formatCardPackLabel(prize.data?.collectiblePackType)
      summary.cosmeticLabels.push(summary.packLabel)
      break
    case 'avatar_frame':
      summary.frameLabel = formatAvatarFrameRewardLabel(prize.data?.avatarFrameId)
      summary.cosmeticLabels.push(summary.frameLabel)
      break
    case 'avatar':
      summary.avatarLabel = formatAvatarRewardLabel(prize.data?.avatarId)
      summary.cosmeticLabels.push(summary.avatarLabel)
      break
  }
}

/**
 * Summarizes wheel prizes into renderer-friendly totals and labels.
 *
 * @param prizes - Prize entries from a winning wheel segment.
 * @returns Aggregated prize summary with cosmetic labels formatted for display.
 */
export function summarizeRandomRewardPrizes(prizes: readonly Prize[]): RandomRewardPrizeSummary {
  const summary = createEmptyPrizeSummary()

  for (const prize of prizes) {
    summary.hasWon ||= prize.featureKey !== 'no_win'

    switch (prize.featureKey) {
      case 'gc':
        summary.gc += prize.data?.gcAmount ?? 0
        break
      case 'sc':
        summary.sc += prize.data?.scAmount ?? 0
        break
      case 'free_spin':
        addFreeSpinsPrize(summary, prize)
        break
      case 'xp_variant':
        addXpPrize(summary, prize)
        break
      case 'purchase_offer':
        setPurchaseOfferPrize(summary, prize)
        break
      case 'collectible_pack':
      case 'avatar_frame':
      case 'avatar':
        addCosmeticPrize(summary, prize)
        break
      case 'no_win':
      case 'random_reward':
        break
    }
  }

  return summary
}

/**
 * Summarizes a wheel segment prize item.
 *
 * @param prize - Wheel prize table item to summarize.
 * @returns Aggregated prize summary for the item.
 */
export function summarizeRandomRewardPrizeItem(prize: Pick<PrizeTableItem, 'prizes'>): RandomRewardPrizeSummary {
  return summarizeRandomRewardPrizes(prize.prizes)
}
