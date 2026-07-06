/**
 * Validation rules for the Place-Puzzle Template editor.
 *
 * Mirrors the prod retool form rules:
 *   • homepageIcon, infoHeaderImage, infoDescription, wonImage,
 *     getMorePiecesImage, progressUnitIcon, progressUnitName, name —
 *     all required (PuzzleGameConfigContainer.rsx required={true}).
 *   • expiresAfterHours > 0 (NumberInput min="0.01").
 *   • Each level has 1..3 rewards, puzzleSize ∈ [2, 6] (Column 9d244).
 *   • commonBackgroundImage required when useCommonBackground is on.
 *   • At least one action target is required; every populated target must
 *     carry its discriminator-specific destination.
 *
 * The error map is flat — the per-tab issues helper reads paths.
 */

import type {
  ActionTargetType,
  PlacePuzzleTemplate,
  PuzzleLevel,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import {
  duplicateActionTargetTypes,
  hasActionTargetValue,
  normalizeActionTargets,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/actionTargets'
import { hasPresentMessageInFields, hasPresentMessages } from '@/backoffice/retool/shared/validation'

/** Per-level error shape. Optional — only set when the level has issues. */
export interface LevelErrors {
  size?: string
  titleImage?: string
  backgroundImage?: string
  puzzleImage?: string
  progressIconActive?: string
  progressIconClaimed?: string
  rewards?: string
}

/** Per-action-target error shape. */
export interface ActionTargetErrors {
  type?: string
  url?: string
  templateCode?: string
  offerCode?: string
}

/** Top-level error map. Keys map 1:1 to the editor form fields. */
export interface TemplateErrors {
  name?: string
  homePageIcon?: string
  expiresAfterHours?: string
  infoHeaderImage?: string
  infoDescription?: string
  wonImage?: string
  getMorePiecesImage?: string
  progressUnitIcon?: string
  progressUnitName?: string
  commonBackgroundImage?: string
  levels?: string
  actionTargets?: string
  perLevel: Record<number, LevelErrors>
  perActionTarget: Record<number, ActionTargetErrors>
}

const TOP_LEVEL_ERROR_KEYS: readonly (keyof TemplateErrors)[] = [
  'name',
  'homePageIcon',
  'expiresAfterHours',
  'infoHeaderImage',
  'infoDescription',
  'wonImage',
  'getMorePiecesImage',
  'progressUnitIcon',
  'progressUnitName',
  'commonBackgroundImage',
  'levels',
  'actionTargets',
]

/** True when the template has any error present. */
export function hasTemplateErrors(errors: TemplateErrors): boolean {
  if (hasPresentMessageInFields(errors, TOP_LEVEL_ERROR_KEYS)) return true
  if (recordHasIssue(errors.perLevel)) return true
  if (recordHasIssue(errors.perActionTarget)) return true
  return false
}

/** True when any value in a per-row error map carries a present field. */
function recordHasIssue(rec: Record<number, object>): boolean {
  for (const k in rec) {
    const row = rec[k]
    if (row === undefined) continue
    if (hasPresentMessages(Object.values(row))) return true
  }
  return false
}

/** Run validation against a `PlacePuzzleTemplate` and return the error map. */
export function validateTemplate(t: PlacePuzzleTemplate): TemplateErrors {
  const errors: TemplateErrors = {
    perLevel: {},
    perActionTarget: {},
  }

  if (t.name.trim().length === 0) errors.name = 'Name is required'
  if (t.homePageIcon.length === 0) errors.homePageIcon = 'Homepage icon URL is required'
  if (t.expiresAfterHours <= 0) errors.expiresAfterHours = 'Must be greater than 0'
  if (t.infoHeaderImage.length === 0) errors.infoHeaderImage = 'Info header image URL is required'
  if (t.infoDescription.length === 0) errors.infoDescription = 'Instructions image URL is required'
  if (t.wonImage.length === 0) errors.wonImage = 'Completion overlay image URL is required'
  if (t.getMorePiecesImage.length === 0) errors.getMorePiecesImage = 'Out-of-pieces overlay image URL is required'
  if (t.progressUnitIcon.length === 0) errors.progressUnitIcon = 'Progress unit icon URL is required'
  if (t.progressUnitName.trim().length === 0) errors.progressUnitName = 'Progress unit name is required'
  if (t.useCommonBackground && t.commonBackgroundImage.length === 0)
    errors.commonBackgroundImage = 'Common background image URL is required'

  if (t.levels.length === 0) {
    errors.levels = 'At least one level is required'
  } else {
    t.levels.forEach((level, idx) => {
      const lerr = validateLevel(level, t.useCommonBackground)
      if (Object.keys(lerr).length > 0) errors.perLevel[idx] = lerr
    })
  }

  validateActionTargets(t, errors)

  return errors
}

/** Validate the action-target list and write findings into `errors`.
 *  Duplicate-type detection takes priority over the target-count rule so
 *  users see the most actionable message when both fail. */
function validateActionTargets(t: PlacePuzzleTemplate, errors: TemplateErrors): void {
  const duplicateTypes = duplicateActionTargetTypes(t.actionTargets)
  if (duplicateTypes.length > 0) {
    errors.actionTargets = 'Only one fallback per target type is allowed'
  }

  const targets = normalizeActionTargets(t.actionTargets)
  if (!targets.some(hasActionTargetValue) && duplicateTypes.length === 0) {
    errors.actionTargets = 'At least one action target is required'
  }
  targets.forEach((target, idx) => {
    if (!hasActionTargetValue(target)) {
      return
    }
    const terr = validateActionTarget(target.type, target)
    if (Object.keys(terr).length > 0) errors.perActionTarget[idx] = terr
  })
}

/** Validate one level row. */
function validateLevel(level: PuzzleLevel, useCommonBackground: boolean): LevelErrors {
  const errors: LevelErrors = {}
  if (level.size < 2 || level.size > 6) errors.size = 'Size must be 2..6'
  if (level.titleImage.length === 0) errors.titleImage = 'Title image URL is required'
  if (!useCommonBackground && level.backgroundImage.length === 0)
    errors.backgroundImage = 'Background image URL is required'
  if (level.puzzleImage.length === 0) errors.puzzleImage = 'Puzzle image URL is required'
  if (level.progressIconActive.length === 0) errors.progressIconActive = 'Active icon URL is required'
  if (level.progressIconClaimed.length === 0) errors.progressIconClaimed = 'Claimed icon URL is required'
  const rewardCount = level.draftRewards.length + level.rewardCodes.length
  if (rewardCount < 1) errors.rewards = 'Add 1–3 rewards'
  else if (rewardCount > 3) errors.rewards = 'No more than 3 rewards'
  return errors
}

/** Validate one action target row. */
function validateActionTarget(
  type: ActionTargetType,
  target: {
    url: string | null
    templateCode: string | null
    offerCode: string | null
  },
): ActionTargetErrors {
  const errors: ActionTargetErrors = {}
  switch (type) {
    case 'URL':
      if (target.url === null || target.url.trim().length === 0) errors.url = 'URL is required'
      break
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      if (target.templateCode === null || target.templateCode.length === 0)
        errors.templateCode = 'Template code is required'
      break
    case 'PURCHASE_OFFER':
      if (target.offerCode === null || target.offerCode.length === 0) errors.offerCode = 'Offer code is required'
      break
  }
  return errors
}
