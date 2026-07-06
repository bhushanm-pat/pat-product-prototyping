import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatAvatarFrameRewardLabel } from '@/app/rewards/cosmeticRewards'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { formatCardPackLabel } from '@/shared/gamification/cardCollections'
import { formatCompactCurrency } from '@/shared/utils/formatCompactCurrency'
import type { ResultViewMode, RewardRowData } from './lib'

/** Determines which result view should be shown for a won wheel prize. */
export function getResultViewMode(prize: PrizeTableItem): ResultViewMode {
  const prizes = prize.prizes
  if (prizes.length === 0) return 'No Win'

  if (prizes.some((item) => item.featureKey === 'no_win')) {
    return 'No Win'
  }

  if (prizes.some((item) => item.featureKey === 'purchase_offer')) {
    return 'Win Purchase'
  }

  return 'Win Free'
}

/** Formats wheel prize values with uppercase K/M suffixes. */
export function formatWheelPrizeValue(value: number): string {
  return formatCompactCurrency(value)
}

/** Converts a won prize item into result-view reward rows. */
export function prizeToRewardRows(prize: PrizeTableItem): RewardRowData[] {
  const rows: RewardRowData[] = []
  const prizes = prize.prizes

  if (prizes.length === 0) return rows

  const gcPrize = prizes.find((item) => item.featureKey === 'gc')
  const scPrize = prizes.find((item) => item.featureKey === 'sc')

  if (gcPrize && scPrize) {
    rows.push({
      type: 'gcsc',
      gcValue: formatWheelPrizeValue(gcPrize.data?.gcAmount ?? 0),
      scValue: formatWheelPrizeValue(scPrize.data?.scAmount ?? 0),
    })
  } else if (gcPrize) {
    rows.push({
      type: 'gc',
      gcValue: formatWheelPrizeValue(gcPrize.data?.gcAmount ?? 0),
    })
  } else if (scPrize) {
    rows.push({
      type: 'sc',
      scValue: formatWheelPrizeValue(scPrize.data?.scAmount ?? 0),
    })
  }

  const spinsPrize = prizes.find((item) => item.featureKey === 'free_spin')
  if (spinsPrize) {
    rows.push({
      type: 'freeSpins',
      value: String(spinsPrize.data?.freeSpinsPrizeInfo?.count ?? 0),
    })
  }

  const xpPrize = prizes.find((item) => item.featureKey === 'xp_variant')
  if (xpPrize) {
    rows.push({
      type: 'xp',
      value: String(xpPrize.data?.xpAmount ?? 0),
      label: xpPrize.data?.variantName ?? 'XP',
    })
  }

  const packPrize = prizes.find((item) => item.featureKey === 'collectible_pack')
  if (packPrize) {
    rows.push({
      type: 'pack',
      value: '1',
      label: formatCardPackLabel(packPrize.data?.collectiblePackType),
    })
  }

  const framePrize = prizes.find((item) => item.featureKey === 'avatar_frame')
  if (framePrize) {
    rows.push({
      type: 'frame',
      value: '1',
      label: formatAvatarFrameRewardLabel(framePrize.data?.avatarFrameId),
    })
  }

  const avatarPrize = prizes.find((item) => item.featureKey === 'avatar')
  if (avatarPrize) {
    rows.push({
      type: 'avatar',
      value: '1',
      label: formatAvatarRewardLabel(avatarPrize.data?.avatarId),
    })
  }

  return rows
}

/** Returns purchase-offer discount percent for result copy. */
export function getPurchaseOfferDiscountPercent(prize: PrizeTableItem | null | undefined): number {
  if (!prize) return 0
  const purchasePrize = prize.prizes.find((item) => item.featureKey === 'purchase_offer')
  return purchasePrize?.data?.purchaseOfferInfo?.discount ?? 0
}
