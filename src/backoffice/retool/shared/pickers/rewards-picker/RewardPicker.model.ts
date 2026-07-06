import type { RewardPickerConfig } from './config'
import { removeType, setExclusive } from './helpers'
import { blankReward, type RandomRewardReward, type Reward, type RewardType } from './types'

/**
 * Reward types that cannot coexist with any other reward.
 *
 * Prod parity note (RewardItemsModuleShin/src/RewardsItemsContainer.rsx):
 *  - `no_win` toggle is disabled whenever gc/sc/fs/po/xp is active and hides
 *    every sibling form while active (lines 295-305). Truly exclusive.
 *  - `purchase_offer` toggle is only disabled when `no_win` is active in prod
 *    (line 200), so it must remain combinable with normal reward atoms.
 *  - `cross_brand` is only disabled when `no_win` is active in prod (line 645);
 *    it combines freely with gc/sc/fs/xp/po. Kept OFF this list to preserve
 *    that prod behaviour.
 */
export const EXCLUSIVE_TYPES: readonly RewardType[] = ['no_win']

/** Collect the set of distinct reward types currently present in the bundle. */
export function collectActiveTypes(rewards: readonly Reward[]): ReadonlySet<RewardType> {
  const activeTypes = new Set<RewardType>()
  for (const reward of rewards) activeTypes.add(reward.type)
  return activeTypes
}

/** Compute which reward-type toggles are disabled per the exclusive-type and catalog-availability rules. */
export function collectDisabledTypes(
  activeTypes: ReadonlySet<RewardType>,
  config: RewardPickerConfig,
): ReadonlySet<RewardType> {
  const disabled = new Set<RewardType>()
  // Exclusive types cannot combine with anything else. Rule set:
  //  * If an exclusive is active, every other toggle is disabled (both the
  //    non-exclusives and any sibling exclusive). Clicking the active
  //    exclusive turns it off, restoring all the other toggles.
  //  * If any non-exclusive is active, every exclusive is disabled — the
  //    user must first clear the non-exclusives before activating one.
  const hasExclusive = EXCLUSIVE_TYPES.some((type) => activeTypes.has(type))
  const hasNonExclusive = config.visibleTypes.some((type) => !EXCLUSIVE_TYPES.includes(type) && activeTypes.has(type))
  if (hasExclusive) {
    for (const type of config.visibleTypes) if (!activeTypes.has(type)) disabled.add(type)
  } else if (hasNonExclusive) {
    for (const type of EXCLUSIVE_TYPES) if (!activeTypes.has(type)) disabled.add(type)
  }
  // Prod disables the random_reward toggle when no templates are available
  // (RewardsItemsContainer.rsx:350 — `!GetRandomRewardTemplatesQueryV2.data.length`).
  // Stays enabled when already active so the user can still clear it. Also
  // stays enabled while the first fetch is in flight so we don't briefly
  // disable the button before the catalog resolves. With the new picker,
  // `hasPrefetched` + `totalCount` replace the CatalogBridge's data.length
  // signal — see RewardPicker.tsx mount effect.
  const picker = config.catalogs.randomRewardPicker
  if (!activeTypes.has('random_reward') && picker.hasPrefetched && !picker.isLoading && picker.totalCount === 0) {
    disabled.add('random_reward')
  }
  return disabled
}

/** Toggle a reward type on or off in the bundle, honouring exclusive-type rules. */
export function toggleType(value: readonly Reward[], type: RewardType, activeTypes: ReadonlySet<RewardType>): Reward[] {
  if (activeTypes.has(type)) return removeType(value, type)
  if (EXCLUSIVE_TYPES.includes(type)) return setExclusive(blankReward(type, 1))
  const base = EXCLUSIVE_TYPES.some((exclusiveType) => activeTypes.has(exclusiveType)) ? [] : value
  // Toggling on a type stages one blank atom so its FormCard renders.
  // For `random_reward` the blank atom surfaces the picker trigger with a
  // placeholder "Template is required" error the picker clears on Apply.
  return [...base, blankReward(type, base.length + 1)]
}

/** Return the index of the first reward atom of the given type, or -1. */
export function indexOfType(rewards: readonly Reward[], type: RewardType): number {
  return rewards.findIndex((reward) => reward.type === type)
}

/** Collect saved random-reward atoms in display order. */
export function collectRandomRewardEntries(value: readonly Reward[]): RandomRewardReward[] {
  return value.filter((reward): reward is RandomRewardReward => reward.type === 'random_reward')
}

/**
 * Replace every random_reward atom with one per picked code, preserving
 * existing atoms when the code already exists.
 */
export function applyRandomRewardCodes(value: readonly Reward[], codes: readonly string[]): Reward[] {
  const entries = collectRandomRewardEntries(value)
  const nonRandomReward = value.filter((reward) => reward.type !== 'random_reward')
  const nextRandomRewards: RandomRewardReward[] = codes.map((code, index) => {
    const existing = entries.find((entry) => entry.randomRewardTemplateCode === code)
    if (existing !== undefined) return existing
    return {
      type: 'random_reward',
      rewardCode: null,
      name: null,
      rank: nonRandomReward.length + index + 1,
      randomRewardTemplateCode: code,
    }
  })
  return [...nonRandomReward, ...nextRandomRewards]
}
