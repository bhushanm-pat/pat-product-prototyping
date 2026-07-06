/**
 * Builds the `<Tabs>` definitions for the loyalty-system editor. Exposes per
 * tab `hasError` (red dot) and `badgeCount` so the user can see at a glance
 * which section needs attention without navigating there.
 */

import type { TabDefinition } from '@/backoffice/retool/shared/ui'
import type { LoyaltySystem } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { SystemErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import { hasNestedStringError } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/errorFields'
import { hasPresentMessageInFields, isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { LoyaltyTabId } from './tabs'

const GENERAL_KEYS: readonly (keyof SystemErrors)[] = [
  'name',
  'type',
  'xpVariantId',
  'popupReminderIntervalDays',
  'xpFirstGoal',
  'xpEveryNextGoal',
  'detailsUrl',
  'iconUrlSm',
  'iconUrlLg',
  'description',
]

/**
 * Build the tab-bar definitions. Counts mirror the length of each collection;
 * error dots fire when any leaf message in the matching errors subtree is set.
 */
export function buildLoyaltyTabs(value: LoyaltySystem, errors: SystemErrors): readonly TabDefinition<LoyaltyTabId>[] {
  return [
    {
      id: 'general',
      label: 'General',
      hasError: anyScalarError(errors, GENERAL_KEYS),
    },
    {
      id: 'placements',
      label: 'Placements',
      badgeCount: value.placements.length,
      hasError: hasCollectionError(errors.placements),
    },
    {
      id: 'levels',
      label: 'Levels',
      badgeCount: value.levels.length,
      hasError: hasCollectionError(errors.levels),
    },
    {
      id: 'events',
      label: 'Events',
      badgeCount: value.events.length,
      hasError: hasCollectionError(errors.events) || hasCollectionError(errors.rtps),
    },
    {
      id: 'encouragements',
      label: 'Encouragements',
      badgeCount: value.progressEncouragements.length,
      hasError: hasCollectionError(errors.encouragements) || isPresentMessage(errors.levelUpToastIconUrl),
    },
  ]
}

/** Returns true if any of the given scalar error keys carries a non-empty message. */
function anyScalarError(errors: SystemErrors, keys: readonly (keyof SystemErrors)[]): boolean {
  return hasPresentMessageInFields(errors, keys)
}

/** Returns true if a collection has either a top-level list error or any per-row error. */
function hasCollectionError(entry: { list?: string; rows: readonly object[] }): boolean {
  if (isPresentMessage(entry.list)) return true
  return entry.rows.some(hasNestedStringError)
}
