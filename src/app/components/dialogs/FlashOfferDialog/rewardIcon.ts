import type { BrandCurrencyIcons } from '@/app/brands/_types'
import type { RewardItem } from '@/app/types/flash-offer'

/** Resolves brand-specific currency icons for flash-offer reward items. */
export function getRewardIcon(reward: RewardItem, currencyIcons?: BrandCurrencyIcons): string {
  if (reward.type === 'gc') return currencyIcons?.gc ?? reward.icon
  if (reward.type === 'sc') return currencyIcons?.sc ?? reward.icon
  return reward.icon
}
