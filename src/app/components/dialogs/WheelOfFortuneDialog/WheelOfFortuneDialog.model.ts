import type { WheelSegmentEntry } from '@/app/canvas/types'
import { DEFAULT_BRAND_ID, type BrandId } from '@/app/brands'
import type { RandomReward } from '@/app/types/random-reward'
import { DEFAULT_PRIZE_ICONS, getPrizeTableItemsByRank } from '@/app/types/random-reward'
import { resolveDialogRewardIcon } from '@/app/utils/dialog-assets/megabonanzaDialogAssets'
import { formatCompactCurrency } from '@/shared/utils/formatCompactCurrency'

/**
 * Converts currency value to the production-style compact wheel label.
 */
export function formatWheelCurrencyValue(value: number): string {
  return formatCompactCurrency(value)
}

/**
 * Converts prize table items to wheel segment data in production canvas format.
 */
export function getWheelOfFortuneSegmentData(prizeTable: RandomReward['prizeTable']): WheelSegmentEntry[][] {
  return getPrizeTableItemsByRank(prizeTable).map((item) => {
    const prizes = item.prizes
    if (prizes.length === 0) return [item.name]

    const isSinglePrize = prizes.length === 1
    const prize = prizes[0]
    if (!prize) return [item.name]

    if (isSinglePrize) {
      switch (prize.featureKey) {
        case 'no_win':
          return ['NO', 'WIN']
        case 'free_spin':
          return [String(prize.data?.freeSpinsPrizeInfo?.count ?? 0), 'SPINS']
        case 'purchase_offer':
          return [`${String(prize.data?.purchaseOfferInfo?.discount ?? 0)}%`, 'purchase_offer']
        case 'xp_variant': {
          const xpAmount = prize.data?.xpAmount ?? 0
          const variantName = prize.data?.variantName || 'XP'
          return [String(xpAmount), { image: 'xp_variant', fallbackText: variantName }]
        }
        case 'collectible_pack':
          return ['CARD', 'PACK']
        case 'avatar_frame':
          return ['AVATAR', 'FRAME']
        case 'avatar':
          return ['AVATAR', 'UNLOCK']
        case 'gc':
          return [`GC ${formatWheelCurrencyValue(prize.data?.gcAmount ?? 0)}`]
        case 'sc':
          return [`SC ${formatWheelCurrencyValue(prize.data?.scAmount ?? 0)}`]
        default:
          return [item.name]
      }
    }

    return getMultiPrizeWheelEntries(prizes)
  })
}

/**
 * Returns prize icon URLs consumed by the result overlay.
 */
export function getWheelOfFortunePrizeIcons(brandId: BrandId = DEFAULT_BRAND_ID): {
  freeSpins: string
  gc: string
  purchase: string
  sc: string
} {
  const gcIcon = DEFAULT_PRIZE_ICONS.gc?.src ?? ''
  const scIcon = DEFAULT_PRIZE_ICONS.sc?.src ?? ''
  const freeSpinsIcon = DEFAULT_PRIZE_ICONS.free_spin?.src ?? ''

  return {
    freeSpins: resolveDialogRewardIcon(brandId, 'free_spin', freeSpinsIcon),
    gc: resolveDialogRewardIcon(brandId, 'gc', gcIcon),
    purchase: DEFAULT_PRIZE_ICONS.purchase_offer?.src ?? '',
    sc: resolveDialogRewardIcon(brandId, 'sc', scIcon),
  }
}

function getMultiPrizeWheelEntries(prizes: RandomReward['prizeTable']['items'][number]['prizes']): WheelSegmentEntry[] {
  const entries: WheelSegmentEntry[] = []
  const xpPrize = prizes.find((prize) => prize.featureKey === 'xp_variant')
  if (xpPrize) {
    const xpAmount = xpPrize.data?.xpAmount ?? 0
    entries.push({ text: String(xpAmount), image: 'xp_variant', fallbackText: 'XP' })
  }

  const currencyEntries = prizes
    .filter((prize) => prize.featureKey !== 'xp_variant')
    .flatMap((prize) => getMultiPrizeCurrencyEntry(prize))
    .sort((a, b) => b.length - a.length)

  entries.push(...currencyEntries)
  return entries
}

function getMultiPrizeCurrencyEntry(prize: RandomReward['prizeTable']['items'][number]['prizes'][number]): string[] {
  switch (prize.featureKey) {
    case 'gc':
      return [`GC ${formatWheelCurrencyValue(prize.data?.gcAmount ?? 0)}`]
    case 'sc':
      return [`SC ${formatWheelCurrencyValue(prize.data?.scAmount ?? 0)}`]
    case 'free_spin':
      return [`${String(prize.data?.freeSpinsPrizeInfo?.count ?? 0)} SPINS`]
    case 'purchase_offer':
      return [`${String(prize.data?.purchaseOfferInfo?.discount ?? 0)}% EXTRA`]
    case 'collectible_pack':
      return ['CARD PACK']
    case 'avatar_frame':
      return ['AVATAR FRAME']
    case 'avatar':
      return ['AVATAR UNLOCK']
    default:
      return []
  }
}
