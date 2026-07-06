/**
 * Pure flatteners: ThemeErrors → ValidationSummary issues + per-tab error
 * counts. Kept outside React so tests run without rendering, and so the
 * editor body stays focused on layout.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { ThemeTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type { OfferErrors, ThemeErrors } from './validation'

/** Metadata for one offer-level validation message target. */
interface OfferErrorField {
  key: keyof OfferErrors
  suffix: string
  targetSuffix: string
}

const OFFER_ERROR_FIELDS: readonly OfferErrorField[] = [
  { key: 'lockedUrl', suffix: 'locked', targetSuffix: 'locked-url' },
  { key: 'unlockedUrl', suffix: 'unlocked', targetSuffix: 'unlocked-url' },
  { key: 'claimedUrl', suffix: 'claimed', targetSuffix: 'claimed-url' },
  {
    key: 'foregroundLockedUrl',
    suffix: 'fg-locked',
    targetSuffix: 'fg-locked-url',
  },
  {
    key: 'foregroundUnlockedUrl',
    suffix: 'fg-unlocked',
    targetSuffix: 'fg-unlocked-url',
  },
  {
    key: 'foregroundClaimedUrl',
    suffix: 'fg-claimed',
    targetSuffix: 'fg-claimed-url',
  },
  {
    key: 'buttonDefaultIconUrl',
    suffix: 'btn-default',
    targetSuffix: 'btn-default-url',
  },
  {
    key: 'buttonHoverIconUrl',
    suffix: 'btn-hover',
    targetSuffix: 'btn-hover-url',
  },
  {
    key: 'buttonActiveIconUrl',
    suffix: 'btn-active',
    targetSuffix: 'btn-active-url',
  },
  {
    key: 'buttonDisabledIconUrl',
    suffix: 'btn-disabled',
    targetSuffix: 'btn-disabled-url',
  },
  {
    key: 'buttonClaimedIconUrl',
    suffix: 'btn-claimed',
    targetSuffix: 'btn-claimed-url',
  },
  { key: 'gcIconUrl', suffix: 'gc', targetSuffix: 'gc-url' },
  { key: 'scIconUrl', suffix: 'sc', targetSuffix: 'sc-url' },
  { key: 'freeSpinsIconUrl', suffix: 'fs', targetSuffix: 'fs-url' },
  {
    key: 'purchaseIconUrl',
    suffix: 'purchase',
    targetSuffix: 'purchase-url',
  },
]

/** Per-tab error counts — feed the Tabs `hasError` / `badgeCount` hooks. */
export interface TabErrorCounts {
  basic: number
  global: number
  offers: number
}

/** Flatten every populated error into a click-to-focus row. */
export function buildThemeIssues(errors: ThemeErrors, offerKeyAt: (index: number) => string): ValidationIssue[] {
  const out: ValidationIssue[] = []
  if (errors.name !== null) {
    out.push({
      id: 'name',
      message: errors.name,
      targetTestId: 'theme-name-input',
    })
  }
  if (errors.positionsJson !== null) {
    out.push({
      id: 'positionsJson',
      message: errors.positionsJson,
      targetTestId: 'theme-positions-json',
    })
  }
  if (errors.backgroundImageUrl !== null) {
    out.push({
      id: 'backgroundImageUrl',
      message: errors.backgroundImageUrl,
      targetTestId: 'theme-background-url',
    })
  }
  if (errors.headerActiveUrl !== null) {
    out.push({
      id: 'headerActiveUrl',
      message: errors.headerActiveUrl,
      targetTestId: 'theme-header-active-url',
    })
  }
  if (errors.headerSuccessUrl !== null) {
    out.push({
      id: 'headerSuccessUrl',
      message: errors.headerSuccessUrl,
      targetTestId: 'theme-header-success-url',
    })
  }
  if (errors.headerFailUrl !== null) {
    out.push({
      id: 'headerFailUrl',
      message: errors.headerFailUrl,
      targetTestId: 'theme-header-fail-url',
    })
  }
  if (errors.offersEmpty !== null) {
    out.push({
      id: 'offersEmpty',
      message: errors.offersEmpty,
      targetTestId: 'theme-tab-offers',
    })
  }
  for (const [index, offerErrors] of errors.offers) {
    const key = offerKeyAt(index)
    appendOfferIssues(out, key, offerErrors)
  }
  return out
}

/** Append offer-level image URL errors mirroring retool/GameFeatures OfferValidationRules. */
function appendOfferIssues(out: ValidationIssue[], key: string, offerErrors: OfferErrors): void {
  for (const field of OFFER_ERROR_FIELDS) {
    const message = offerErrors[field.key]
    if (message !== null) {
      out.push({
        id: `offer-${key}-${field.suffix}`,
        message: `${key}: ${message}`,
        targetTestId: `offer-${key}-${field.targetSuffix}`,
      })
    }
  }
}

/** Count errors per tab — drives per-tab red dot + badge count. */
export function countTabErrors(errors: ThemeErrors): Readonly<Record<ThemeTab, number>> {
  const basic = (errors.name !== null ? 1 : 0) + (errors.positionsJson !== null ? 1 : 0)
  const global =
    (errors.backgroundImageUrl !== null ? 1 : 0) +
    (errors.headerActiveUrl !== null ? 1 : 0) +
    (errors.headerSuccessUrl !== null ? 1 : 0) +
    (errors.headerFailUrl !== null ? 1 : 0)
  let offers = 0
  for (const [, e] of errors.offers) {
    offers += countOfferErrors(e)
  }
  if (errors.offersEmpty !== null) offers += 1
  return { basic, global, offers }
}

/** Count populated validation messages on one theme offer. */
function countOfferErrors(e: OfferErrors): number {
  return OFFER_ERROR_FIELDS.reduce((count, field) => count + (e[field.key] !== null ? 1 : 0), 0)
}
