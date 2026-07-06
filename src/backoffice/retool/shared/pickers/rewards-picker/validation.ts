// Reward validation — mirrors prod Java validators and Retool-form guards.
// Every rule has a matching prod source; see docs/reports/reward-schema.md.
//
// The validator returns inline errors so the picker can surface them next to
// the offending field and so the parent can gate the Save button on
// `hasRewardListErrors(...)`.

import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { Reward, RewardBundle, RewardType } from './types'
import { hasRewardErrors, validateReward } from './rewardValidation'
import type { BundleErrors, RewardListErrors, RewardListValidationConfig } from './validationTypes'

export type { BundleErrors, RewardErrors, RewardListErrors, RewardListValidationConfig } from './validationTypes'
export { validateReward } from './rewardValidation'

/** True if the errors object blocks save. */
export function hasBundleErrors(errors: BundleErrors): boolean {
  if (isPresentMessage(errors.name)) return true
  return hasRewardListErrors(errors.rewards)
}

/** True if the reward list has any blocking error. */
export function hasRewardListErrors(errors: RewardListErrors): boolean {
  if (isPresentMessage(errors.list)) return true
  return errors.perReward.size > 0
}

/** Validate the full bundle (name + reward list). Editor-only entry point. */
export function validateBundle(bundle: RewardBundle, config: RewardListValidationConfig): BundleErrors {
  const nameErr = validateBundleName(bundle.name)
  return {
    ...(nameErr !== undefined ? { name: nameErr } : {}),
    rewards: validateRewardList(bundle.rewards, config),
  }
}

/**
 * Validate a reward list in isolation — used both by the editor (via
 * validateBundle) and by embedded pickers that synthesize their own bundle.
 */
export function validateRewardList(rewards: readonly Reward[], config: RewardListValidationConfig): RewardListErrors {
  const errors: RewardListErrors = { perReward: new Map() }
  const listErr = validateRewardListShape(rewards, config)
  if (listErr !== undefined) errors.list = listErr

  rewards.forEach((r, i) => {
    const re = validateReward(r, config)
    if (hasRewardErrors(re)) errors.perReward.set(i, re)
  })
  return errors
}

/** Validate the bundle-level shape (count, exclusivity rules, dup templates). */
function validateRewardListShape(rewards: readonly Reward[], config: RewardListValidationConfig): string | undefined {
  if (rewards.length === 0) return 'At least one reward is required.'

  const counts = new Map<RewardType, number>()
  for (const r of rewards) counts.set(r.type, (counts.get(r.type) ?? 0) + 1)

  if ((counts.get('no_win') ?? 0) > 0 && rewards.length > 1) {
    return 'No-Win cannot be combined with any other reward type.'
  }

  const randomCount = counts.get('random_reward') ?? 0
  if (randomCount > config.maxRandomRewards) {
    return `At most ${String(config.maxRandomRewards)} random rewards allowed.`
  }

  for (const [type, n] of counts) {
    if (n > 1 && type !== 'random_reward') {
      return `Only one reward of type "${type}" is allowed.`
    }
  }

  if (hasDuplicateRandomRewardCodes(rewards)) {
    return 'Random reward templates must be unique.'
  }
  return undefined
}

/**
 * Prod's RRModalShin selects random-reward templates from a checkbox table
 * keyed by id — the same template code cannot appear twice in one bundle (see
 * retool/remote-admin/apps/admin/modules/RewardItemsModuleShin/src/RRModalShin.rsx
 * columns fdec5/1f676 and the clickCell script). Our dropdown-per-entry swap
 * would otherwise allow duplicates, so we enforce the same invariant here.
 * Empty codes are ignored — the user hasn't picked a template yet.
 */
function hasDuplicateRandomRewardCodes(rewards: readonly Reward[]): boolean {
  const seen = new Set<string>()
  for (const r of rewards) {
    if (r.type !== 'random_reward') continue
    const code = r.randomRewardTemplateCode
    if (code.length === 0) continue
    if (seen.has(code)) return true
    seen.add(code)
  }
  return false
}

/** Validate the bundle name (3–100 chars, mirrors prod RewardBundle.name). */
function validateBundleName(name: string): string | undefined {
  // Prod admin DTO `RewardBundle.name` carries `@NotNull @Size(min=3, max=100)`
  // — see backend/reward/admin/server-api/.../model/RewardBundle.java:25-28.
  // Prod retool's TextInput also enforces `minLength="3"`
  // (RewardTemplatesContainer.rsx:521). An earlier draft suggested a 1-char
  // minimum, but the live DTO requires 3 — keep this in sync so save doesn't
  // 400 on swap day.
  const trimmed = name.trim()
  if (trimmed.length === 0) return 'Name is required.'
  if (trimmed.length < 3) return 'Name must be at least 3 characters.'
  if (trimmed.length > 100) return 'Name must be at most 100 characters.'
  return undefined
}
