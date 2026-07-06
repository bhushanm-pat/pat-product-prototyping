/**
 * Flattens `ChainOfferTemplateErrors` into the compact issue list rendered by
 * `<ValidationSummary>` at the bottom of the editor. Each issue points at the
 * failing field's testid (for click-to-focus) or at the owning tab's error
 * dot so the user can jump even when the tab is collapsed.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { ChainOfferTemplateErrors } from './validation'

/** Tab ids mirror the `ChainTab` discriminator in `ChainOfferTemplateEditor`. */
type TabId = 'general' | 'items' | 'placements' | 'images' | 'availability'

const GENERAL_FIELDS: readonly {
  key: keyof ChainOfferTemplateErrors
  testid: string
  label: string
}[] = [
  { key: 'name', testid: 'chain-name', label: 'Internal name' },
  { key: 'displayName', testid: 'chain-display-name', label: 'Display name' },
  {
    key: 'displayNameShort',
    testid: 'chain-display-name-short',
    label: 'Display name (short)',
  },
  { key: 'displayTagline', testid: 'chain-tagline', label: 'Tagline' },
  {
    key: 'displayDescription',
    testid: 'chain-description',
    label: 'Description',
  },
  {
    key: 'displayDescriptionShort',
    testid: 'chain-description-short',
    label: 'Description (short)',
  },
  { key: 'iconSmall', testid: 'chain-icon-small', label: 'Icon small' },
  { key: 'iconLarge', testid: 'chain-icon-large', label: 'Icon large' },
  { key: 'iconInbox', testid: 'chain-icon-inbox', label: 'Icon inbox' },
  { key: 'termUrl', testid: 'chain-term-url', label: 'Terms URL' },
]

const AVAILABILITY_FIELDS: readonly {
  key: keyof ChainOfferTemplateErrors
  testid: string
  label: string
}[] = [
  {
    key: 'availableFrom',
    testid: 'chain-available-from',
    label: 'Available from',
  },
  { key: 'availableTo', testid: 'chain-available-to', label: 'Available to' },
  {
    key: 'expirationDurationMs',
    testid: 'chain-expires-hours',
    label: 'Expiration window',
  },
]

const ITEMS_FIELDS: readonly {
  key: keyof ChainOfferTemplateErrors
  testid: string
  label: string
}[] = [{ key: 'mapType', testid: 'chain-map-type', label: 'Map type' }]

const IMAGES_FIELDS: readonly {
  key: keyof ChainOfferTemplateErrors
  testid: string
  label: string
}[] = [
  { key: 'arrowImgUrl', testid: 'chain-arrow-img', label: 'Arrow image URL' },
  {
    key: 'mapListItemBackgrounds',
    testid: 'chain-bg-banner',
    label: 'Map-list backgrounds',
  },
  { key: 'figmaTheme', testid: 'chain-figma', label: 'Figma theme' },
  {
    key: 'dynamicFigmaThemeId',
    testid: 'chain-dynamic-figma-theme',
    label: 'Dynamic Figma theme',
  },
]

/**
 * Build a flat issue list for the editor's `<ValidationSummary>`. Each issue
 * includes a `targetTestId` so the summary row can scroll-focus the offender.
 */
export function buildChainOfferIssues(errors: ChainOfferTemplateErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  pushFieldIssues(out, errors, GENERAL_FIELDS, 'general')
  pushTabLevelIssue(out, errors.items, 'items', 'Map items')
  pushFieldIssues(out, errors, ITEMS_FIELDS, 'items')
  pushItemIssues(out, errors)
  pushTabLevelIssue(out, errors.placements, 'placements', 'Placements')
  pushPlacementIssues(out, errors)
  pushFieldIssues(out, errors, IMAGES_FIELDS, 'images')
  pushFieldIssues(out, errors, AVAILABILITY_FIELDS, 'availability')
  return out
}

/** Push one ValidationIssue per failing field in the given tab list. */
function pushFieldIssues(
  out: ValidationIssue[],
  errors: ChainOfferTemplateErrors,
  fields: readonly {
    key: keyof ChainOfferTemplateErrors
    testid: string
    label: string
  }[],
  tabId: TabId,
): void {
  for (const f of fields) {
    const msg = errors[f.key]
    if (typeof msg !== 'string' || msg.length === 0) continue
    out.push({
      id: `${tabId}-${String(f.key)}`,
      message: `${f.label} — ${msg}`,
      targetTestId: f.testid,
    })
  }
}

/** Push a tab-level issue when the entire tab carries an aggregate error. */
function pushTabLevelIssue(out: ValidationIssue[], message: string | undefined, tabId: TabId, label: string): void {
  if (typeof message !== 'string' || message.length === 0) return
  out.push({
    id: `${tabId}-tab`,
    message: `${label} — ${message}`,
    targetTestId: `chain-tab-${tabId}`,
  })
}

/** Add a single rolled-up issue for failing map items. */
function pushItemIssues(out: ValidationIssue[], errors: ChainOfferTemplateErrors): void {
  if (errors.itemErrors.size === 0) return
  const count = errors.itemErrors.size
  const suffix = count === 1 ? 'map item needs attention' : 'map items need attention'
  out.push({
    id: 'items-count',
    message: `${String(count)} ${suffix}.`,
    targetTestId: 'chain-tab-items',
  })
}

/** Add a single rolled-up issue for failing placements. */
function pushPlacementIssues(out: ValidationIssue[], errors: ChainOfferTemplateErrors): void {
  if (errors.placementErrors.size === 0) return
  const count = errors.placementErrors.size
  const suffix = count === 1 ? 'placement needs attention' : 'placements need attention'
  out.push({
    id: 'placement-count',
    message: `${String(count)} ${suffix}.`,
    targetTestId: 'chain-tab-placements',
  })
}
