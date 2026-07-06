// Questline validation helpers split out of validation.ts to keep the
// top-level validator focused and under the project line limit.

import {
  type Milestone,
  type PlacementConfig,
  type QuestlineType,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import { placementUsesSecondaryUrl } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/placementRules'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import {
  MAX_QUESTS,
  requireHttpsUrl,
  type DetailViewErrors,
  type MilestoneErrors,
  type PlacementErrors,
  type QuestErrors,
} from './validation.shared'

/** True if each quest must carry at least one reward. */
export function questRequiresOwnReward(type: QuestlineType): boolean {
  if (type === 'SIMPLE_QUEST') return false
  if (isAllowedWithoutBonus(type)) return false
  return true
}

/** True if each milestone must carry at least one reward. */
export function milestoneRequiresOwnReward(type: QuestlineType): boolean {
  if (isAllowedWithoutBonus(type)) return false
  return true
}

/** Purchase-offer rewards cannot mix with other or random rewards. */
export function purchaseOfferMixError(
  draft: ReadonlyArray<{ type: string }>,
  randomRewardCount: number,
): string | undefined {
  if (draft.length === 0) return undefined
  const purchaseCount = draft.filter((r) => r.type === 'purchase_offer').length
  if (purchaseCount === 0) return undefined
  if (purchaseCount !== draft.length || randomRewardCount > 0) {
    return 'Purchase offer rewards cannot be combined with other rewards or random rewards.'
  }
  return undefined
}

/** Count deterministic, random, and staged rewards for one row. */
export function questRewardCount(q: {
  rewardCodes: string[]
  randomRewardCodes: string[]
  draftRewards: unknown[]
}): number {
  return q.rewardCodes.length + q.randomRewardCodes.length + q.draftRewards.length
}

/** Count deterministic, random, and staged rewards for one milestone row. */
export function milestoneRewardCount(m: Milestone): number {
  return m.rewardCodes.length + m.randomRewardCodes.length + m.draftRewards.length
}

/** Prod requires any single bonus milestone for these types to be 100%. */
export function milestoneMustBeComplete(type: QuestlineType, count: number): boolean {
  return type === 'SIMPLE_QUEST' || (isAllowedWithoutBonus(type) && count === 1)
}

/** Enforce prod "bonus milestone is only completion milestone" rule. */
export function validateCompleteMilestone(m: Milestone, e: MilestoneErrors): void {
  if (m.progressRequiredPercentage !== 100) {
    e.progressRequiredPercentage = 'Progress must be exactly 100.'
  }
}

/** Options for validateMilestone. */
export interface ValidateMilestoneOptions {
  requireOwnReward?: boolean
}

/** Validate a milestone (mirrors MilestoneAdminDto). */
export function validateMilestone(m: Milestone, opts: ValidateMilestoneOptions = {}): MilestoneErrors {
  const e: MilestoneErrors = {}
  if (
    !Number.isFinite(m.progressRequiredPercentage) ||
    m.progressRequiredPercentage < 0 ||
    m.progressRequiredPercentage > 100
  ) {
    e.progressRequiredPercentage = 'Progress must be a number 0–100.'
  }
  const rIcon = requireHttpsUrl(m.rewardIconUrl, 'Reward icon URL', true)
  if (rIcon !== undefined) e.rewardIconUrl = rIcon
  if (opts.requireOwnReward !== false && milestoneRewardCount(m) === 0) {
    e.rewards = 'At least one reward is required.'
  }
  return e
}

/** Validate a placement (mirrors PlacementsAdminDto). */
export function validatePlacement(p: PlacementConfig): PlacementErrors {
  const e: PlacementErrors = {}
  if (!Number.isInteger(p.placementTemplateId) || p.placementTemplateId < 1) {
    e.placementTemplateId = 'Placement template is required.'
  }
  if (p.theme.trim().length === 0) e.theme = 'Theme is required.'
  if (p.url1 === null || p.url1.length === 0) {
    e.url1 = 'URL is required.'
  } else {
    const u1 = requireHttpsUrl(p.url1, 'URL', true)
    if (u1 !== undefined) e.url1 = u1
  }
  if (placementUsesSecondaryUrl(p.type) && p.url2 !== null && p.url2.length > 0) {
    const u2 = requireHttpsUrl(p.url2, 'URL 2', false)
    if (u2 !== undefined) e.url2 = u2
  }
  if ((p.type === 'HOME_CENTER_STAGE' || p.type === 'INBOX_NOTIFICATION') && (p.url2 === null || p.url2.length === 0)) {
    e.url2 = `URL 2 is required for ${p.type} placements.`
  }
  return e
}

/** Validate the quest-count rule for the given type. */
export function validateQuestCount(type: QuestlineType, count: number): string | undefined {
  if (count === 0) return 'At least one quest is required.'
  if (count > MAX_QUESTS) return `At most ${String(MAX_QUESTS)} quests allowed.`
  if (type === 'SIMPLE_QUEST' && count !== 1) {
    return 'SIMPLE_QUEST must have exactly one quest.'
  }
  if (type === 'MULTIPLE_QUESTS' && count < 2) {
    return 'MULTIPLE_QUESTS requires at least 2 quests.'
  }
  if (
    (type === 'SEQUENTIAL_QUEST' || type === 'SEQUENTIAL_SLIM_QUEST' || type === 'SIMPLE_LIST_WITH_BONUS') &&
    count < 2
  ) {
    return `${type} requires at least 2 quests.`
  }
  return undefined
}

/** True if the questline type uses sequential semantics. */
export function isSequentialType(type: QuestlineType): boolean {
  return type === 'SEQUENTIAL_QUEST' || type === 'SEQUENTIAL_SLIM_QUEST'
}

/** True if the questline type allows zero or one milestone. */
export function isAllowedWithoutBonus(type: QuestlineType): boolean {
  return type === 'SIMPLE_LIST_WITH_BONUS' || type === 'SEQUENTIAL_QUEST' || type === 'SEQUENTIAL_SLIM_QUEST'
}

const QUEST_ERROR_KEYS: readonly (keyof QuestErrors)[] = [
  'name',
  'displayName',
  'displayDescription',
  'progressEvent',
  'unitsToCompletion',
  'xpVariantCode',
  'purchaseCurrency',
  'purchaseOfferTemplateCode',
  'minAmount',
  'minWager',
  'minEntryFee',
  'maxRank',
  'actionUrl',
  'rewardIconUrl',
  'rewards',
  'actionTargets',
]

/** True when any field on a quest carries a non-empty error message. */
export function questHasError(e: QuestErrors): boolean {
  return hasPresentMessageInFields(e, QUEST_ERROR_KEYS) || e.actionTargetsPerIndex.size > 0
}

/** True when any field on a milestone carries a non-empty error message. */
export function milestoneHasError(e: MilestoneErrors): boolean {
  return hasPresentMessageInFields(e, ['progressRequiredPercentage', 'rewardIconUrl', 'rewards'])
}

const PLACEMENT_ERROR_KEYS: readonly (keyof PlacementErrors)[] = [
  'placementTemplateId',
  'type',
  'theme',
  'url1',
  'url2',
]

/** True when any field on a placement carries a non-empty error message. */
export function placementHasError(e: PlacementErrors): boolean {
  return hasPresentMessageInFields(e, PLACEMENT_ERROR_KEYS)
}

const DETAIL_VIEW_ERROR_KEYS: readonly (keyof DetailViewErrors)[] = [
  'type',
  'listHeaderImageUrl',
  'listHeaderImageUrlUserLost',
  'completedHeaderUrl',
  'linkBackToSelectedQuestlineTemplateCode',
  'figmaImages',
]

/** True when any field on the detail-view error map carries a message. */
export function detailViewHasError(e: DetailViewErrors): boolean {
  return hasPresentMessageInFields(e, DETAIL_VIEW_ERROR_KEYS)
}
