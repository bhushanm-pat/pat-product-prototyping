/**
 * Pure flatteners: TierErrors → ValidationSummary issues. Tier editor is
 * single-pane (no tabs) so per-tab counts are trivial. The FIELD_SPECS
 * manifest still owns the (key, testid) mapping so the checklist click
 * scrolls to the offending field — same convention as the other editors.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { TierErrors } from './validation'

/** One row of the tier-field manifest — owns the (key, testid) pair. */
export interface FieldSpec {
  key: keyof TierErrors
  testid: string
}

/**
 * Single source of truth for the tier-editor field set. Adding a field is
 * a one-line edit. The companion drift test mounts the editor in
 * error-everywhere mode and asserts every `spec.testid` resolves to a
 * real DOM element so JSX and manifest don't silently diverge.
 */
export const FIELD_SPECS: readonly FieldSpec[] = [
  { key: 'code', testid: 'jackpot-tier-code' },
  { key: 'rank', testid: 'jackpot-tier-rank' },
  { key: 'seed', testid: 'jackpot-tier-seed' },
  { key: 'distributionType', testid: 'jackpot-tier-distribution-type' },
  {
    key: 'communityPoolPercentage',
    testid: 'jackpot-tier-community-pool-percentage',
  },
  {
    key: 'communityWinnerCount',
    testid: 'jackpot-tier-community-winner-count',
  },
  { key: 'contributionWindow', testid: 'jackpot-tier-contribution-window' },
  { key: 'maxWinAmount', testid: 'jackpot-tier-max-win-amount' },
  { key: 'mustDropAmount', testid: 'jackpot-tier-must-drop-amount' },
]

/** Flatten every populated error into a ValidationSummary-friendly row. */
export function buildTierIssues(errors: TierErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  for (const spec of FIELD_SPECS) {
    const msg = errors[spec.key]
    if (isPresentMessage(msg)) {
      out.push({
        id: String(spec.key),
        message: msg,
        targetTestId: spec.testid,
      })
    }
  }
  return out
}
