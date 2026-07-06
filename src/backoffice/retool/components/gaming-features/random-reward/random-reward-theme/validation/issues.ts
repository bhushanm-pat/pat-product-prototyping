/**
 * Pure flatteners — turn a `ThemeErrors` bag into two projections:
 *
 *   1. A flat `ValidationIssue[]` for the Save-Checklist banner in the
 *      editor footer (driven by `<Banner tone="checklist">`).
 *   2. A per-tab count used by `<Tabs>` to render error dots and badges on
 *      whichever tab hosts the offending field.
 * Kept pure so tests run without rendering. The field → tab router lives
 * here only — changing the tab layout means editing this file and nothing
 * else.
 */

import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import { FIGMA_WHEEL_IMAGE_FIELDS } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import type { TabKey } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import type { FigmaWheelErrors, ThemeErrors } from './validation'

/** Per-tab error counts — drive `<Tabs>` `hasError` / `badgeCount`. */
export type ThemeTabErrorCounts = Readonly<Record<TabKey, number>>

/** Count Figma-wheel image-slot validation errors. */
function countFigmaImages(f: FigmaWheelErrors): number {
  let n = 0
  for (const v of Object.values(f.images)) if (isPresentMessage(v)) n += 1
  return n
}

/** Count Figma-wheel JSON-config validation errors. */
function countFigmaConfig(f: FigmaWheelErrors): number {
  return isPresentMessage(f.figmaWheelThemeJson) ? 1 : 0
}

/** Count errors per tab. */
export function countThemeTabErrors(errors: ThemeErrors): ThemeTabErrorCounts {
  let general = 0
  if (isPresentMessage(errors.name)) general += 1
  if (isPresentMessage(errors.featureKey)) general += 1
  if (isPresentMessage(errors.miniGameTypeFeatureKey)) general += 1
  if (isPresentMessage(errors.branch)) general += 1

  let images = 0
  let configuration = 0

  if (errors.figmaWheel !== null) {
    images += countFigmaImages(errors.figmaWheel)
    configuration += countFigmaConfig(errors.figmaWheel)
  }
  if (isPresentMessage(errors.detailsJson)) configuration += 1

  return { general, images, configuration }
}

/** Append identity-section issues (name / featureKey / miniGame / branch). */
function pushIdentityIssues(out: ValidationIssue[], errors: ThemeErrors): void {
  if (isPresentMessage(errors.name)) {
    out.push({
      id: 'name',
      message: errors.name,
      targetTestId: 'theme-name',
    })
  }
  if (isPresentMessage(errors.featureKey)) {
    out.push({
      id: 'feature-key',
      message: errors.featureKey,
      targetTestId: 'theme-feature-key',
    })
  }
  if (isPresentMessage(errors.miniGameTypeFeatureKey)) {
    out.push({
      id: 'mini-game',
      message: errors.miniGameTypeFeatureKey,
      targetTestId: 'theme-mini-game',
    })
  }
  if (isPresentMessage(errors.branch)) {
    out.push({ id: 'branch', message: errors.branch })
  }
}

/** Append Figma-wheel section issues (theme JSON + image-slot errors). */
function pushFigmaIssues(out: ValidationIssue[], f: FigmaWheelErrors): void {
  if (isPresentMessage(f.figmaWheelThemeJson)) {
    out.push({
      id: 'fw-json',
      message: `Theme JSON — ${f.figmaWheelThemeJson}`,
      targetTestId: 'figma-wheel-theme-json',
    })
  }
  const firstBadImage = FIGMA_WHEEL_IMAGE_FIELDS.find((field) => isPresentMessage(f.images[field.key]))
  if (firstBadImage !== undefined) {
    const count = countFigmaImages(f)
    out.push({
      id: 'fw-images',
      message: `Images — ${String(count)} URL(s) to fix.`,
      targetTestId: firstBadImage.testId,
    })
  }
}

/** Flatten a `ThemeErrors` bag into a stable list of `ValidationIssue`s. */
export function buildThemeIssues(errors: ThemeErrors): ValidationIssue[] {
  const out: ValidationIssue[] = []
  pushIdentityIssues(out, errors)
  if (isPresentMessage(errors.detailsJson)) {
    out.push({
      id: 'details-json',
      message: `Details JSON — ${errors.detailsJson}`,
      targetTestId: 'details-json',
    })
  }
  if (errors.figmaWheel !== null) pushFigmaIssues(out, errors.figmaWheel)
  return out
}
