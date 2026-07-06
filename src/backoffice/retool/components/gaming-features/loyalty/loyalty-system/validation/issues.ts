/**
 * Flattens `SystemErrors` into the compact `ValidationIssue[]` rendered by
 * `<ValidationSummary>` above the editor's action bar. Each issue points at
 * either a failing field's testid (click-to-focus) or at the owning tab so
 * the user can jump even when another tab is active.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { SystemErrors } from './validation'
import { hasNestedStringError } from './errorFields'

/** Single-row spec mapping an error field key to its testid + display label. */
interface FieldSpec {
  key: keyof SystemErrors
  testid: string
  label: string
}

const GENERAL_FIELDS: readonly FieldSpec[] = [
  { key: 'name', testid: 'loyalty-name', label: 'Program name' },
  { key: 'type', testid: 'loyalty-type', label: 'Level type' },
  { key: 'xpVariantId', testid: 'loyalty-xp-variant', label: 'XP variant' },
  {
    key: 'popupReminderIntervalDays',
    testid: 'loyalty-popup-days',
    label: 'Popup frequency',
  },
  {
    key: 'xpFirstGoal',
    testid: 'loyalty-xp-first-goal',
    label: 'XP first goal',
  },
  {
    key: 'xpEveryNextGoal',
    testid: 'loyalty-xp-every-next-goal',
    label: 'XP every next goal',
  },
  { key: 'detailsUrl', testid: 'loyalty-details-url', label: 'Details URL' },
  { key: 'iconUrlSm', testid: 'loyalty-icon-sm', label: 'Small icon URL' },
  { key: 'iconUrlLg', testid: 'loyalty-icon-lg', label: 'Large icon URL' },
  { key: 'description', testid: 'loyalty-description', label: 'Description' },
]

/** Build the flat issue list for the action bar's `<ValidationSummary>`. */
export function buildLoyaltyIssues(errors: SystemErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  pushFieldIssues(out, errors, GENERAL_FIELDS, 'general')
  pushEncouragementTopIssue(out, errors)
  pushCollectionIssues(out, 'levels', 'Levels', errors.levels, 'loyalty-tab-levels')
  pushCollectionIssues(out, 'events', 'Events', errors.events, 'loyalty-tab-events')
  pushCollectionIssues(out, 'placements', 'Placements', errors.placements, 'loyalty-tab-placements')
  pushCollectionIssues(out, 'rtps', 'RTP tables', errors.rtps, 'loyalty-tab-events')
  pushCollectionIssues(out, 'encouragements', 'Encouragements', errors.encouragements, 'loyalty-tab-encouragements')
  return out
}

/** Append issues for every populated scalar field in `fields` into `out`. */
function pushFieldIssues(
  out: ValidationIssue[],
  errors: SystemErrors,
  fields: readonly FieldSpec[],
  slug: string,
): void {
  for (const f of fields) {
    const msg = errors[f.key]
    if (typeof msg !== 'string' || msg.length === 0) continue
    out.push({
      id: `${slug}-${String(f.key)}`,
      message: `${f.label} — ${msg}`,
      targetTestId: f.testid,
    })
  }
}

/** Append the level-up toast icon issue (encouragements tab top-level field). */
function pushEncouragementTopIssue(out: ValidationIssue[], errors: SystemErrors): void {
  const msg = errors.levelUpToastIconUrl
  if (typeof msg !== 'string' || msg.length === 0) return
  out.push({
    id: 'level-up-toast-icon',
    message: `Level-Up toast icon — ${msg}`,
    targetTestId: 'loyalty-level-up-toast-icon',
  })
}

/** Shape of an array-error entry: top-level list message plus per-row error objects. */
interface CollectionErr {
  list?: string
  rows: readonly object[]
}

/** Append list-level + row-count issues for a collection (levels, events, RTPs, …). */
function pushCollectionIssues(
  out: ValidationIssue[],
  id: string,
  label: string,
  entry: CollectionErr,
  targetTestId: string,
): void {
  if (typeof entry.list === 'string' && entry.list.length > 0) {
    out.push({
      id: `${id}-list`,
      message: `${label} — ${entry.list}`,
      targetTestId,
    })
  }
  const broken = entry.rows.reduce((acc, row) => acc + (hasNestedStringError(row) ? 1 : 0), 0)
  if (broken > 0) {
    const noun = broken === 1 ? 'item needs' : 'items need'
    out.push({
      id: `${id}-rows`,
      message: `${label} — ${String(broken)} ${noun} attention.`,
      targetTestId,
    })
  }
}
