// Pure helpers used by the RewardPicker to keep `value` mutations predictable.
// The picker is a controlled component: every user action produces a new list
// via one of these helpers and hands it back to the caller via onChange.

import type { RewardBundle, Reward, RewardType } from './types'

/** Re-rank rewards 1..N — called before emitting a save payload. */
export function rerank(bundle: RewardBundle): RewardBundle {
  return {
    ...bundle,
    rewards: rerankList(bundle.rewards),
  }
}

/**
 * Canonicalize CRM-side `card` atoms to admin DTO `card_reward` before save.
 * Prod's `Reward.java` only declares `card_reward` in its `@JsonSubTypes` set
 * — sending `type: 'card'` to `/v1/admin/reward/bundle/save` makes Jackson
 * raise "no subtype found for card". Loaded bundles can carry either label
 * (`RewardItemsModuleShin/RewardItemsChangeHook.js:30` reads both); prod
 * retool's `OutputDataTransformer.js:69` always writes back `card_reward`.
 * Mirror that.
 */
export function canonicalizeForSave(bundle: RewardBundle): RewardBundle {
  return {
    ...bundle,
    rewards: bundle.rewards.map((r) => (r.type === 'card' ? { ...r, type: 'card_reward' as const } : r)),
  }
}

/** Re-rank a flat reward list 1..N. */
export function rerankList(rewards: readonly Reward[]): Reward[] {
  return rewards.map((r, i) => ({ ...r, rank: i + 1 }))
}

/**
 * Add or update a reward of the given type. Types that are "single-instance"
 * (everything except random_reward) replace the existing entry by type; random
 * rewards are appended. Exclusivity (`no_win`) is NOT handled here — use
 * `setExclusive` instead when that is desired.
 */
export function upsertByType(rewards: readonly Reward[], next: Reward): Reward[] {
  if (next.type === 'random_reward') {
    return [...rewards, next]
  }
  const idx = rewards.findIndex((r) => r.type === next.type)
  if (idx === -1) return [...rewards, next]
  const copy = rewards.slice()
  copy[idx] = next
  return copy
}

/** Update a single reward identified by its index. */
export function updateAt(rewards: readonly Reward[], index: number, next: Reward): Reward[] {
  if (index < 0 || index >= rewards.length) return rewards.slice()
  const copy = rewards.slice()
  copy[index] = next
  return copy
}

/** Remove every reward of the given type. */
export function removeType(rewards: readonly Reward[], type: RewardType): Reward[] {
  return rewards.filter((r) => r.type !== type)
}

/** Remove a single reward by index. */
export function removeAt(rewards: readonly Reward[], index: number): Reward[] {
  return rewards.filter((_, i) => i !== index)
}

/** Replace the entire list with a single reward — for exclusive types. */
export function setExclusive(reward: Reward): Reward[] {
  return [reward]
}

/** Count how many rewards of the given type are present. */
export function countOfType(rewards: readonly Reward[], type: RewardType): number {
  let n = 0
  for (const r of rewards) if (r.type === type) n += 1
  return n
}

/** Find the single reward of the given type, or undefined. */
export function rewardOfType<T extends Reward['type']>(
  rewards: readonly Reward[],
  type: T,
): Extract<Reward, { type: T }> | undefined {
  return rewards.find((r): r is Extract<Reward, { type: T }> => r.type === type)
}
