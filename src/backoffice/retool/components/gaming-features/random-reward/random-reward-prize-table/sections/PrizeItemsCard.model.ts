import type { DistributionSegment, SelectOption } from '@/backoffice/retool/shared/ui'
import { parsePositiveInt } from '@/backoffice/retool/shared/numeric'
import { hasPresentMessageInFields, isPresentMessage } from '@/backoffice/retool/shared/validation'
import {
  MAX_PRIZE_ITEMS,
  MIN_PRIZE_ITEMS,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/helpers'
import type { PrizeItem } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import type { PrizeItemErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/validation'

const PRIZE_ITEM_ERROR_KEYS: readonly (keyof PrizeItemErrors)[] = ['name', 'probability']

/** Options shown in the "Random N items" dropdown. */
export const RANDOM_COUNT_OPTIONS: readonly SelectOption[] = Array.from(
  { length: MAX_PRIZE_ITEMS - MIN_PRIZE_ITEMS + 1 },
  (_, index) => {
    const count = MIN_PRIZE_ITEMS + index
    return { value: String(count), label: `Random ${String(count)} items` }
  },
)

/** Build distribution-bar segments from prize items. */
export function buildSegments(items: readonly PrizeItem[]): DistributionSegment[] {
  return items.map((item, index) => ({
    id: String(index),
    value: item.probability,
    label: prizeRowTitle(item, index),
  }))
}

/** Title used for one prize row and distribution segment. */
export function prizeRowTitle(item: PrizeItem, index: number): string {
  return item.name.length > 0 ? item.name : `Item ${String(index + 1)}`
}

/** Title used for one prize row in the master list. */
export function prizeMasterTitle(item: PrizeItem, index: number): string {
  return item.name.length > 0 ? item.name : `Prize ${String(index + 1)}`
}

/** Subtitle summarizing how many rewards are attached to a prize item. */
export function prizeRewardSubtitle(item: PrizeItem): string {
  return `${String(item.draftRewards.length)} reward${item.draftRewards.length === 1 ? '' : 's'}`
}

/** True when a prize item carries a name / probability / reward error. */
export function itemHasError(error: PrizeItemErrors | undefined): boolean {
  if (error === undefined) return false
  if (hasPresentMessageInFields(error, PRIZE_ITEM_ERROR_KEYS)) return true
  if (error.rewards !== undefined) {
    if (isPresentMessage(error.rewards.list)) return true
    if (error.rewards.perReward.size > 0) return true
  }
  return false
}

/** True when random regeneration would overwrite user-authored item content. */
export function hasPrizeTableContent(items: readonly PrizeItem[]): boolean {
  return items.some((item) => item.name.length > 0 || item.rewardCodes.length > 0 || item.draftRewards.length > 0)
}

/** Parse the random-count picker value. Invalid or out-of-range values are ignored. */
export function parseRandomCount(value: string): number | null {
  const count = parsePositiveInt(value)
  if (count === null || count < MIN_PRIZE_ITEMS || count > MAX_PRIZE_ITEMS) return null
  return count
}
