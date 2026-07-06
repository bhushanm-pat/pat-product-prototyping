/**
 * Pure flatteners: XpVariantErrors → ValidationIssue rows. Mirrors
 * the FIELD_SPECS manifest pattern from random-reward — adding a field is a
 * one-line edit; the editor's checklist and tab-error counters derive from
 * the same source so JSX and validators can't silently diverge.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { XpVariantErrors } from './validation'

/** One row of the field manifest — owns the (key, testid) pair. */
export interface FieldSpec {
  key: keyof XpVariantErrors
  testid: string
}

/**
 * Single source of truth: every editable field maps to its `data-testid` so
 * checklist clicks scroll-and-focus the offending field.
 */
export const FIELD_SPECS: readonly FieldSpec[] = [
  { key: 'name', testid: 'xp-name' },
  { key: 'displayName', testid: 'xp-display-name' },
  { key: 'abbreviation', testid: 'xp-abbreviation' },
  { key: 'iconUrlSm', testid: 'xp-icon-sm' },
  { key: 'iconUrlLg', testid: 'xp-icon-lg' },
  { key: 'xpExpirationDays', testid: 'xp-expiration-days' },
  { key: 'tags', testid: 'xp-tags' },
]

/** Build the issue rows consumed by the editor footer checklist. */
export function buildXpVariantIssues(errors: XpVariantErrors): ValidationIssue[] {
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
