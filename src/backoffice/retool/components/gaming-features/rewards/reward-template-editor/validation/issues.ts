/**
 * Pure flatteners: BundleErrors → ValidationIssue rows. Kept pure
 * so tests run without rendering and so the editor body stays focused on
 * layout. Mirrors the FIELD_SPECS manifest pattern from random-reward.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { BundleErrors } from '@/backoffice/retool/shared/pickers/rewards-picker'

/** Build issue rows for the editor footer checklist. */
export function buildBundleIssues(errors: BundleErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  if (isPresentMessage(errors.name)) {
    out.push({
      id: 'bundle-name',
      message: errors.name,
      targetTestId: 'bundle-name',
    })
  }
  if (isPresentMessage(errors.rewards.list)) {
    out.push({
      id: 'rewards-list',
      message: errors.rewards.list,
      targetTestId: 'editor-section-rewards',
    })
  }
  const perRewardCount = errors.rewards.perReward.size
  if (perRewardCount > 0) {
    const noun = perRewardCount === 1 ? 'reward needs' : 'rewards need'
    out.push({
      id: 'rewards-invalid',
      message: `${String(perRewardCount)} ${noun} attention.`,
      targetTestId: 'editor-section-rewards',
    })
  }
  return out
}
