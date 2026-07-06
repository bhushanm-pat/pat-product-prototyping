import type { Reward } from './types'

/** Hydrated reward details as raw rows or a precomputed reward-code index. */
type HydratedRewardSource = readonly Reward[] | ReadonlyMap<string, Reward>

/** Input needed to merge hydrated reward details into one reward-code holder. */
interface RewardCodeHydrationInput {
  rewardCodes: readonly string[]
  draftRewards: readonly Reward[]
  hydratedRewards: HydratedRewardSource
}

/** Result of removing hydrated codes and appending fresh draft rewards. */
interface RewardCodeHydrationResult {
  rewardCodes: string[]
  draftRewards: Reward[]
  changed: boolean
}

/** Return true when a reward code can participate in hydration matching. */
function isUsableRewardCode(code: string | null): code is string {
  return code !== null && code.length > 0
}

/** Narrow a hydration source to raw hydrated reward details. */
function isRewardList(hydratedRewards: HydratedRewardSource): hydratedRewards is readonly Reward[] {
  return Array.isArray(hydratedRewards)
}

/** Normalize raw or indexed hydrated rewards to a read-only lookup map. */
function toRewardCodeMap(hydratedRewards: HydratedRewardSource): ReadonlyMap<string, Reward> {
  return isRewardList(hydratedRewards) ? indexRewardsByRewardCode(hydratedRewards) : hydratedRewards
}

/** Index hydrated reward details by non-empty reward code. */
export function indexRewardsByRewardCode(hydratedRewards: readonly Reward[]): Map<string, Reward> {
  const byCode = new Map<string, Reward>()
  for (const reward of hydratedRewards) {
    if (isUsableRewardCode(reward.rewardCode)) {
      byCode.set(reward.rewardCode, reward)
    }
  }
  return byCode
}

/** Move hydrated rewards out of rewardCodes and into draftRewards. */
export function mergeRewardCodeHydration({
  rewardCodes,
  draftRewards,
  hydratedRewards,
}: RewardCodeHydrationInput): RewardCodeHydrationResult {
  const byCode = toRewardCodeMap(hydratedRewards)
  const remaining: string[] = []
  const hydrated: Reward[] = []

  for (const code of rewardCodes) {
    const found = byCode.get(code)
    if (found !== undefined && found.rewardCode === code && isUsableRewardCode(found.rewardCode)) {
      hydrated.push(found)
    } else {
      remaining.push(code)
    }
  }

  if (hydrated.length === 0) {
    return {
      rewardCodes: [...rewardCodes],
      draftRewards: [...draftRewards],
      changed: false,
    }
  }

  const existingDraftCodes = new Set(draftRewards.map((draft) => draft.rewardCode).filter(isUsableRewardCode))
  const freshHydrated = hydrated.filter(
    (reward) => isUsableRewardCode(reward.rewardCode) && !existingDraftCodes.has(reward.rewardCode),
  )

  return {
    rewardCodes: remaining,
    draftRewards: [...draftRewards, ...freshHydrated],
    changed: true,
  }
}
