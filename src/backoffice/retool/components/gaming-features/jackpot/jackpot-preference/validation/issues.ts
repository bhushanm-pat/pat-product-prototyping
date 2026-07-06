import {
  buildRoutedFieldIssues,
  countRoutedFieldErrorsByGroup,
  type RoutedFieldIssueSpec,
} from '@/backoffice/retool/shared/editor'
import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { PreferenceErrors } from './validation'

/** Tab keys for the JackpotPreferenceEditor. */
export type TabKey = 'general' | 'tags-suppliers' | 'tiers'

/** Tab keys in display order — General → Tags & Suppliers → Tiers. */
export const TAB_KEYS: readonly TabKey[] = ['general', 'tags-suppliers', 'tiers']

/** Display labels per editor tab key. */
export const TAB_LABELS: Readonly<Record<TabKey, string>> = {
  general: 'General',
  'tags-suppliers': 'Tags & Suppliers',
  tiers: 'Tiers',
}

/** One row of the field manifest — owns the (key, tab, testid) triple. */
export type FieldSpec = RoutedFieldIssueSpec<keyof PreferenceErrors, TabKey>

/**
 * Single source of truth: every editable field maps to its tab and the
 * `data-testid` to scroll to on click. `enabled` and `tiers` errors live
 * on the Tiers tab since they're driven by the tier-row state.
 */
export const FIELD_SPECS: readonly FieldSpec[] = [
  { key: 'currency', group: 'general', testid: 'jackpot-preference-currency' },
  { key: 'type', group: 'general', testid: 'jackpot-preference-type' },
  { key: 'title', group: 'general', testid: 'jackpot-preference-title' },
  { key: 'name', group: 'general', testid: 'jackpot-preference-name' },
  { key: 'rank', group: 'general', testid: 'jackpot-preference-rank' },
  { key: 'chance', group: 'general', testid: 'jackpot-preference-chance' },
  {
    key: 'minContribution',
    group: 'general',
    testid: 'jackpot-preference-min-contribution',
  },
  {
    key: 'maxContribution',
    group: 'general',
    testid: 'jackpot-preference-max-contribution',
  },
  {
    key: 'minMultiplier',
    group: 'general',
    testid: 'jackpot-preference-min-multiplier',
  },
  {
    key: 'maxMultiplier',
    group: 'general',
    testid: 'jackpot-preference-max-multiplier',
  },
  { key: 'enabled', group: 'tiers', testid: 'jackpot-preference-enabled' },
  { key: 'tiers', group: 'tiers', testid: 'jackpot-preference-tiers-section' },
]

/** Flatten every populated error into a ValidationSummary-friendly row. */
export function buildPreferenceIssues(errors: PreferenceErrors): ValidationIssue[] {
  return buildRoutedFieldIssues(errors, FIELD_SPECS)
}

/** Per-tab error counts — drive the Tabs `hasError` / `badgeCount` hooks. */
export function countPreferenceTabErrors(errors: PreferenceErrors): Readonly<Record<TabKey, number>> {
  return countRoutedFieldErrorsByGroup(errors, FIELD_SPECS, {
    general: 0,
    'tags-suppliers': 0,
    tiers: 0,
  })
}
