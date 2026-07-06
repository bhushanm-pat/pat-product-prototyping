/**
 * Pure builders for the PlacePuzzleTemplate editor footer issues. Lifted
 * out of `PlacePuzzleTemplateEditor.tsx` so the editor body stays focused
 * on layout and the checklist rules are easy to test without rendering.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages, isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { TemplateErrors } from './validation'

/** Input for the place-puzzle footer issue builder. */
export interface BuildPlacePuzzleIssuesInput {
  errors: TemplateErrors
  showErrors: boolean
  isAssignedLocked: boolean
  instanceCount: number
}

/** Build actionable "before save" rows for long place-puzzle forms. */
export function buildPlacePuzzleIssues(input: BuildPlacePuzzleIssuesInput): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (input.isAssignedLocked) {
    issues.push({
      id: 'instance-lock',
      message: `${String(input.instanceCount)} existing instance(s) block editing. Duplicate this template instead.`,
    })
  }
  if (!input.showErrors) return issues
  pushTopLevelIssues(issues, input.errors)
  pushLevelIssues(issues, input.errors)
  pushTargetIssues(issues, input.errors)
  return issues
}

/** Add top-level template field issues to the checklist. */
function pushTopLevelIssues(issues: ValidationIssue[], errors: TemplateErrors): void {
  const specs = [
    ['name', errors.name, 'Template basics — name', 'ppt-name'],
    ['home-page-icon', errors.homePageIcon, 'Launcher artwork — homepage icon', 'ppt-home-page-icon'],
    ['expires', errors.expiresAfterHours, 'Template basics — expiry', 'ppt-expires-after-hours'],
    ['info-header', errors.infoHeaderImage, 'How to play — info header image', 'ppt-info-header-image'],
    ['info-description', errors.infoDescription, 'How to play — instructions image', 'ppt-info-description'],
    ['won-image', errors.wonImage, 'Overlay artwork — completion', 'ppt-won-image'],
    ['more-image', errors.getMorePiecesImage, 'Overlay artwork — out-of-pieces', 'ppt-get-more-pieces-image'],
    ['unit-icon', errors.progressUnitIcon, 'Progress artwork — unit icon', 'ppt-progress-unit-icon'],
    ['unit-name', errors.progressUnitName, 'Progress fields — unit name', 'ppt-progress-unit-name'],
    ['common-bg', errors.commonBackgroundImage, 'Progress artwork — common background', 'ppt-common-background-image'],
  ] as const
  specs.forEach(([id, message, label, target]) => {
    if (!isPresentMessage(message)) return
    issues.push({
      id,
      message: `${label}: ${message}`,
      targetTestId: target,
    })
  })
}

/** Add per-level issues to the checklist. */
function pushLevelIssues(issues: ValidationIssue[], errors: TemplateErrors): void {
  if (isPresentMessage(errors.levels)) {
    issues.push({
      id: 'levels',
      message: `Levels: ${errors.levels}`,
      targetTestId: 'ppt-level-add',
    })
  }
  Object.entries(errors.perLevel).forEach(([rawIndex, rowErrors]) => {
    if (!hasPresentMessages(Object.values(rowErrors))) return
    const index = Number(rawIndex)
    issues.push({
      id: `level-${rawIndex}`,
      message: `Level ${String(index + 1)} needs size, artwork, or reward fixes`,
      targetTestId: `ppt-level-row-${rawIndex}`,
    })
  })
}

/** Add per-target issues to the checklist. */
function pushTargetIssues(issues: ValidationIssue[], errors: TemplateErrors): void {
  if (isPresentMessage(errors.actionTargets)) {
    issues.push({
      id: 'action-targets',
      message: `Action targets: ${errors.actionTargets}`,
      targetTestId: 'ppt-section-action-targets',
    })
  }
  Object.entries(errors.perActionTarget).forEach(([rawIndex, rowErrors]) => {
    if (!hasPresentMessages(Object.values(rowErrors))) return
    const index = Number(rawIndex)
    issues.push({
      id: `target-${rawIndex}`,
      message: `Action target ${String(index + 1)} needs a destination`,
      targetTestId: `ppt-target-row-${rawIndex}`,
    })
  })
}
