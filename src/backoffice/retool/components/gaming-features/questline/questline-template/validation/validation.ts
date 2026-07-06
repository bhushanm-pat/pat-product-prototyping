// Top-level questline validator. Per-quest rules live in validation.quest.ts;
// shared helpers / constants / error shapes live in validation.shared.ts.
//
// Sources of truth (backend/engagement-crm-service/quest/admin/server-api/...):
//   models/quest/create/CreateOrUpdateQuestlineTemplateAdminRequest.java
//   models/quest/MilestoneAdminDto / PlacementsAdminDto / DetailViewAdminDto
//   validation/UniqueQuestNamesValidator.java
//   validation/SequentialQuestlineNotOptInRequiredValidator.java
//   validation/SequentialSlimQuestRewardsLimitValidator.java
//   validation/ValidTimerConfigValidator.java
//   validation/XpVariantRequiredValidator.java
//   validation/ValidActionTargetsValidator.java

import {
  type DetailView,
  type QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import {
  NAME_REGEX,
  requireHttpsUrl,
  requireLengthAndPattern,
  requireMinutes,
  type DetailViewErrors,
  type MilestoneErrors,
  type PlacementErrors,
  type QuestErrors,
} from './validation.shared'
import {
  detailViewHasError,
  isAllowedWithoutBonus,
  isSequentialType,
  milestoneHasError,
  milestoneMustBeComplete,
  milestoneRequiresOwnReward,
  milestoneRewardCount,
  placementHasError,
  purchaseOfferMixError,
  questHasError,
  questRequiresOwnReward,
  questRewardCount,
  validateCompleteMilestone,
  validateMilestone,
  validatePlacement,
  validateQuestCount,
} from './validation.helpers'
import { validateQuest as validateQuestImpl } from './validation.quest'

export {
  HTTPS_REGEX,
  MAX_MINUTES,
  MAX_QUESTS,
  NAME_REGEX,
  type ActionTargetErrors,
  type DetailViewErrors,
  type MilestoneErrors,
  type PlacementErrors,
  type QuestErrors,
  rewardCount,
} from './validation.shared'
export {
  applicableQuestFields,
  validateActionTarget,
  validateActionTargetList,
  validateQuestEventFields,
} from './validation.quest'
export {
  isAllowedWithoutBonus,
  isSequentialType,
  validateMilestone,
  validatePlacement,
  validateQuestCount,
} from './validation.helpers'
const DISPLAY_TEXT_REGEX = /^[a-zA-Z0-9_\-\s'.?!]+$/
/** Re-export so existing call-sites keep working. */
export { validateQuestImpl as validateQuest }

/** Top-level error map. */
export interface TemplateErrors {
  name?: string
  displayName?: string
  displayNameShort?: string
  displayTagline?: string
  displayDescription?: string
  displayDescriptionShort?: string
  questlineType?: string
  startTrigger?: string
  progressDisplayMode?: string
  minutesToStart?: string
  minutesToComplete?: string
  minutesToClaimRewards?: string
  availableFrom?: string
  availableTo?: string
  termUrl?: string
  initialUnlockedCount?: string
  optInRequired?: string
  detailViewErrors: DetailViewErrors
  quests?: string
  milestones?: string
  placements?: string
  questsPerIndex: Map<number, QuestErrors>
  milestonesPerIndex: Map<number, MilestoneErrors>
  placementsPerIndex: Map<number, PlacementErrors>
}

const TOP_LEVEL_SCALAR_KEYS: readonly (keyof TemplateErrors)[] = [
  'name',
  'displayName',
  'displayNameShort',
  'displayTagline',
  'displayDescription',
  'displayDescriptionShort',
  'questlineType',
  'startTrigger',
  'progressDisplayMode',
  'minutesToStart',
  'minutesToComplete',
  'minutesToClaimRewards',
  'availableFrom',
  'availableTo',
  'termUrl',
  'initialUnlockedCount',
  'optInRequired',
  'quests',
  'milestones',
  'placements',
]

/** True if any field is errored. */
export function hasTemplateErrors(e: TemplateErrors): boolean {
  if (hasPresentMessageInFields(e, TOP_LEVEL_SCALAR_KEYS)) return true
  if (detailViewHasError(e.detailViewErrors)) return true
  if (e.questsPerIndex.size > 0) return true
  if (e.milestonesPerIndex.size > 0) return true
  if (e.placementsPerIndex.size > 0) return true
  return false
}

/** Validate a QuestlineTemplate (mirrors prod Bean Validation). */
export function validateTemplate(t: QuestlineTemplate): TemplateErrors {
  const errors: TemplateErrors = {
    detailViewErrors: {},
    questsPerIndex: new Map(),
    milestonesPerIndex: new Map(),
    placementsPerIndex: new Map(),
  }

  assignTopLevelStrings(errors, t)
  assignTimers(errors, t)
  assignAvailability(errors, t)
  assignTermUrl(errors, t)
  assignTypeRules(errors, t)
  assignDetailView(errors.detailViewErrors, t.detailView)
  assignPlacements(errors, t)
  assignQuests(errors, t)
  assignMilestones(errors, t)

  return errors
}

/** Validate the questline's top-level identity / copy strings. */
function assignTopLevelStrings(errors: TemplateErrors, t: QuestlineTemplate): void {
  const nameErr = requireLengthAndPattern(t.name, 3, 128, NAME_REGEX, 'Name')
  if (nameErr !== undefined) errors.name = nameErr
  const dn = requireLengthAndPattern(t.displayName, 3, 128, DISPLAY_TEXT_REGEX, 'Display name')
  if (dn !== undefined) errors.displayName = dn
  const dns = requireLengthAndPattern(t.displayNameShort, 3, 96, DISPLAY_TEXT_REGEX, 'Display name (short)')
  if (dns !== undefined) errors.displayNameShort = dns
  if (t.displayTagline !== null && t.displayTagline.length > 16) {
    errors.displayTagline = 'Tagline must be at most 16 characters.'
  } else if (t.displayTagline !== null && t.displayTagline.length > 0 && !DISPLAY_TEXT_REGEX.test(t.displayTagline)) {
    errors.displayTagline = 'Tagline may contain only letters, digits, spaces, "_", "-", "\'", ".", "?" and "!".'
  }
  if (t.displayDescription !== null && t.displayDescription.length > 2048) {
    errors.displayDescription = 'Description must be at most 2048 characters.'
  }
  if (t.displayDescriptionShort !== null && t.displayDescriptionShort.length > 512) {
    errors.displayDescriptionShort = 'Short description must be at most 512 characters.'
  }
}

/** Validate the three minute timers (start / complete / claim). */
function assignTimers(errors: TemplateErrors, t: QuestlineTemplate): void {
  errors.minutesToStart = requireMinutes(t.minutesToStart, 'Minutes to start')
  errors.minutesToComplete = requireMinutes(t.minutesToComplete, 'Minutes to complete')
  errors.minutesToClaimRewards = requireMinutes(t.minutesToClaimRewards, 'Minutes to claim rewards')
}

/** Validate the time-limited availability window when enabled. */
function assignAvailability(errors: TemplateErrors, t: QuestlineTemplate): void {
  if (!t.timeLimited) return
  if (t.availableFrom === null || t.availableFrom.length === 0) {
    errors.availableFrom = 'Start date is required when time-limited.'
  }
  if (t.availableTo === null || t.availableTo.length === 0) {
    errors.availableTo = 'End date is required when time-limited.'
  }
  if (
    t.availableFrom !== null &&
    t.availableTo !== null &&
    t.availableFrom.length > 0 &&
    t.availableTo.length > 0 &&
    t.availableFrom >= t.availableTo
  ) {
    errors.availableTo = 'End date must be after start date.'
  }
}

/** Validate the optional termUrl https URL. */
function assignTermUrl(errors: TemplateErrors, t: QuestlineTemplate): void {
  if (t.termUrl === null) return
  const err = requireHttpsUrl(t.termUrl, 'Term URL', false)
  if (err !== undefined) errors.termUrl = err
}

/** Enforce questline-type rules (sequential opt-in, initial-unlocked count). */
function assignTypeRules(errors: TemplateErrors, t: QuestlineTemplate): void {
  if (isSequentialType(t.questlineType) && t.optInRequired) {
    errors.optInRequired = 'Sequential questlines cannot require opt-in.'
  }
  if (isSequentialType(t.questlineType)) {
    const n = t.initialUnlockedCount
    if (n === null || !Number.isInteger(n) || n < 1) {
      errors.initialUnlockedCount = 'Count of initially unlocked quests must be an integer ≥ 1.'
    } else if (n > t.quests.length) {
      errors.initialUnlockedCount = `Count of initially unlocked quests (${String(n)}) cannot exceed total quests (${String(t.quests.length)}).`
    }
  }
}

/** Validate every field on the detail-view sub-tree. */
function assignDetailView(errors: DetailViewErrors, d: DetailView): void {
  const lh = requireHttpsUrl(d.listHeaderImageUrl, 'List header image URL', true)
  if (lh !== undefined) errors.listHeaderImageUrl = lh
  if (d.listHeaderImageUrlUserLost !== null) {
    const lostErr = requireHttpsUrl(d.listHeaderImageUrlUserLost, 'List header (user lost)', false)
    if (lostErr !== undefined) errors.listHeaderImageUrlUserLost = lostErr
  }
  if (d.completedHeaderUrl !== null) {
    const c = requireHttpsUrl(d.completedHeaderUrl, 'Completed header URL', false)
    if (c !== undefined) errors.completedHeaderUrl = c
  }
  if (d.linkBackToSelectedQuestlineTemplateCode !== null && d.linkBackToSelectedQuestlineTemplateCode.length > 256) {
    errors.linkBackToSelectedQuestlineTemplateCode = 'Link back code must be at most 256 characters.'
  }
  if (d.type === 'FIGMA_SIMPLE_LIST') {
    const figmaErr = validateFigmaImages(d)
    if (figmaErr !== undefined) errors.figmaImages = figmaErr
  }
}

/** Validate the FIGMA_SIMPLE_LIST required image slots. */
function validateFigmaImages(d: DetailView): string | undefined {
  if (d.figmaImages === null) return 'Figma images required for FIGMA_SIMPLE_LIST.'
  if (d.figmaImages.backgroundImage === null || d.figmaImages.backgroundImage.length === 0) {
    return 'Background image is required.'
  }
  if (d.figmaImages.headerImages.active === null || d.figmaImages.headerImages.active.length === 0) {
    return 'Header active image is required.'
  }
  if (d.figmaImages.rewardsImages.active === null || d.figmaImages.rewardsImages.active.length === 0) {
    return 'Rewards active image is required.'
  }
  return undefined
}

/** Validate the placement list and per-row fields. */
function assignPlacements(errors: TemplateErrors, t: QuestlineTemplate): void {
  if (t.placements.length === 0) {
    errors.placements = 'At least one placement is required.'
  }
  t.placements.forEach((p, i) => {
    const pe = validatePlacement(p)
    if (placementHasError(pe)) errors.placementsPerIndex.set(i, pe)
  })
}

/** Validate the quest list (count rules, uniqueness, per-quest, mix rules). */
function assignQuests(errors: TemplateErrors, t: QuestlineTemplate): void {
  const countErr = validateQuestCount(t.questlineType, t.quests.length)
  if (countErr !== undefined) errors.quests = countErr

  const seen = new Set<string>()
  const dupIndexes = new Set<number>()
  t.quests.forEach((q, i) => {
    const lc = q.name.trim().toLowerCase()
    if (lc.length > 0 && seen.has(lc)) dupIndexes.add(i)
    seen.add(lc)
  })

  const enforceSlimLimit = t.questlineType === 'SEQUENTIAL_SLIM_QUEST'
  const isSimpleQuest = t.questlineType === 'SIMPLE_QUEST'
  const questRequiresReward = questRequiresOwnReward(t.questlineType)

  t.quests.forEach((q, i) => {
    const qe = validateQuestImpl(q, { requireOwnReward: questRequiresReward })
    if (dupIndexes.has(i)) qe.name = 'Quest name must be unique.'
    if (enforceSlimLimit && questRewardCount(q) > 3) {
      qe.rewards = 'Sequential Slim quests support up to 3 rewards.'
    }
    // SIMPLE_QUEST forbids quest-level rewards (milestone carries them).
    if (isSimpleQuest && questRewardCount(q) > 0) {
      qe.rewards = 'Simple Quest allows no quest-level rewards.'
    }
    // purchase_offer exclusivity (prod QLTemplateValidateAndSave.js:343-357).
    const purchaseMixErr = purchaseOfferMixError(q.draftRewards, q.randomRewardCodes.length)
    if (purchaseMixErr !== undefined) qe.rewards = purchaseMixErr
    if (questHasError(qe)) errors.questsPerIndex.set(i, qe)
  })

  // SIMPLE_LIST_WITH_BONUS / SEQUENTIAL_*: at least one reward somewhere
  // across quests+milestones (not per-quest). Prod lines 246-266.
  if (isAllowedWithoutBonus(t.questlineType)) {
    const anyQuestReward = t.quests.some((q) => questRewardCount(q) > 0)
    const anyMilestoneReward = t.milestones.some((m) => milestoneRewardCount(m) > 0)
    if (!anyQuestReward && !anyMilestoneReward) {
      errors.quests = 'At least one reward must exist on a quest or milestone.'
    }
  }
}

/** Validate the milestone list and per-row fields. */
function assignMilestones(errors: TemplateErrors, t: QuestlineTemplate): void {
  if (t.questlineType === 'SIMPLE_QUEST' && t.milestones.length !== 1) {
    errors.milestones = 'Simple Quest must have exactly one milestone.'
  }
  if (isAllowedWithoutBonus(t.questlineType) && t.milestones.length > 1) {
    errors.milestones = `${t.questlineType} supports at most one milestone.`
  }

  const milestoneRequiresReward = milestoneRequiresOwnReward(t.questlineType)
  t.milestones.forEach((m, i) => {
    const me = validateMilestone(m, {
      requireOwnReward: milestoneRequiresReward,
    })
    if (milestoneMustBeComplete(t.questlineType, t.milestones.length)) {
      validateCompleteMilestone(m, me)
    }
    const purchaseMixErr = purchaseOfferMixError(m.draftRewards, m.randomRewardCodes.length)
    if (purchaseMixErr !== undefined) me.rewards = purchaseMixErr
    if (milestoneHasError(me)) errors.milestonesPerIndex.set(i, me)
  })
}
