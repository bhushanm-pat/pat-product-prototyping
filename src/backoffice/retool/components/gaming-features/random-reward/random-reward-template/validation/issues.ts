/**
 * Pure flatteners: TemplateErrors → ValidationSummary issues + per-tab
 * error-dot flags. Kept pure so tests run without rendering and so the
 * editor body stays focused on layout.
 */

import {
  buildRoutedFieldIssues,
  countRoutedFieldErrorsByGroup,
  type RoutedFieldIssueSpec,
} from '@/backoffice/retool/shared/editor'
import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { TabKey } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { TemplateErrors } from './validation'

/** One row of the field manifest — owns the (key, tab, testid) triple. */
export type FieldSpec = RoutedFieldIssueSpec<keyof TemplateErrors, TabKey>

/**
 * Single source of truth: every editable field maps to its tab and the
 * `data-testid` to scroll-to on click. Adding a field is a one-line edit;
 * `GENERAL_KEYS` / `AVAILABILITY_KEYS` / `IMAGES_KEYS` and the testid lookup
 * derive from this. The companion drift test in `issues.test.ts` mounts the
 * editor in error-everywhere mode and asserts every `spec.testid` resolves
 * to a real DOM element so JSX and manifest don't silently diverge.
 */
export const FIELD_SPECS: readonly FieldSpec[] = [
  { key: 'name', group: 'general', testid: 'rrt-name' },
  { key: 'displayName', group: 'general', testid: 'rrt-display-name' },
  {
    key: 'displayNameShort',
    group: 'general',
    testid: 'rrt-display-name-short',
  },
  { key: 'displayTagline', group: 'general', testid: 'rrt-display-tagline' },
  { key: 'miniGameTypeId', group: 'general', testid: 'rrt-mini-game-type' },
  { key: 'miniGameThemeId', group: 'general', testid: 'rrt-mini-game-theme' },
  { key: 'prizeTableId', group: 'general', testid: 'rrt-prize-table' },
  { key: 'placements', group: 'general', testid: 'rrt-placements-section' },
  { key: 'availableFrom', group: 'availability', testid: 'rrt-available-from' },
  { key: 'availableTo', group: 'availability', testid: 'rrt-available-to' },
  {
    key: 'expirationDurationMs',
    group: 'availability',
    testid: 'rrt-expires-after-hours',
  },
  { key: 'limitPerDay', group: 'availability', testid: 'rrt-limit-per-day' },
  { key: 'limitTotal', group: 'availability', testid: 'rrt-limit-total' },
  { key: 'termUrl', group: 'availability', testid: 'rrt-term-url' },
  { key: 'iconSmallClosed', group: 'images', testid: 'rrt-icon-small-closed' },
  { key: 'iconLargeClosed', group: 'images', testid: 'rrt-icon-large-closed' },
  { key: 'iconSmallOpen', group: 'images', testid: 'rrt-icon-small-open' },
  { key: 'iconLargeOpen', group: 'images', testid: 'rrt-icon-large-open' },
  { key: 'shopIconSmall', group: 'images', testid: 'rrt-shop-icon-small' },
  { key: 'shopIconLarge', group: 'images', testid: 'rrt-shop-icon-large' },
  {
    key: 'rewardDrawerIconSmall',
    group: 'images',
    testid: 'rrt-drawer-icon-small',
  },
  {
    key: 'rewardDrawerIconLarge',
    group: 'images',
    testid: 'rrt-drawer-icon-large',
  },
]

/** Flatten every populated error into a ValidationSummary-friendly row. */
export function buildTemplateIssues(errors: TemplateErrors): ValidationIssue[] {
  return buildRoutedFieldIssues(errors, FIELD_SPECS)
}

/** Per-tab error counts — drive the Tabs `hasError` / `badgeCount` hooks. */
export interface TabErrorCounts {
  general: number
  availability: number
  images: number
}

/** Compute error counts per tab from a TemplateErrors bag. */
export function countTemplateTabErrors(errors: TemplateErrors): Readonly<Record<TabKey, number>> {
  return countRoutedFieldErrorsByGroup(errors, FIELD_SPECS, {
    general: 0,
    availability: 0,
    images: 0,
  })
}
