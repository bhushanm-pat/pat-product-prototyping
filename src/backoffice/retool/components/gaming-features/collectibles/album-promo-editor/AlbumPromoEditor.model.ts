import { albumFactsForPromo } from '@/backoffice/data'
import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import {
  getPromoStatus,
  validateAlbumPromo,
  type AlbumPromoConfig,
  type AlbumPromoErrors,
} from '@/shared/gamification/albumPromos'

export interface PromoEditorErrors extends AlbumPromoErrors {
  code?: string
  owner?: string
  endsAtExtended?: string
}

/**
 * Validate shared promo authoring rules plus editor-only identity and live-window rules.
 *
 * A live promo's end can move earlier, but not later, because players may
 * already have seen the countdown.
 */
export function validatePromoEdit(
  promo: AlbumPromoConfig,
  loaded: AlbumPromoConfig | null,
  nowMs: number,
): PromoEditorErrors {
  const errors: PromoEditorErrors = validateAlbumPromo(promo, albumFactsForPromo(promo.albumCode))
  if (promo.code.trim().length === 0) errors.code = 'Code is required.'
  if (promo.owner.trim().length === 0) errors.owner = 'Owner is required.'

  if (loaded && getPromoStatus(loaded, nowMs) === 'live') {
    const loadedEnd = Date.parse(loaded.endsAt)
    const editedEnd = Date.parse(promo.endsAt)
    if (!Number.isNaN(loadedEnd) && !Number.isNaN(editedEnd) && editedEnd > loadedEnd) {
      errors.endsAtExtended =
        'Live events cannot be extended — players already saw the countdown. End early or let it run out.'
    }
  }
  return errors
}

/** Return true when any album-promo editor validation issue is present. */
export function hasPromoEditorErrors(errors: PromoEditorErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Convert album-promo editor validation errors into EditorChrome checklist issues. */
export function buildAlbumPromoIssues(errors: PromoEditorErrors): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (errors.code !== undefined) issues.push({ id: 'code', message: errors.code, targetTestId: 'album-promo-code' })
  if (errors.name !== undefined) issues.push({ id: 'name', message: errors.name, targetTestId: 'album-promo-name' })
  if (errors.albumCode !== undefined) {
    issues.push({ id: 'albumCode', message: errors.albumCode, targetTestId: 'album-promo-album' })
  }
  if (errors.setCode !== undefined) {
    issues.push({ id: 'setCode', message: errors.setCode, targetTestId: 'album-promo-set' })
  }
  if (errors.param !== undefined) issues.push({ id: 'param', message: errors.param, targetTestId: 'album-promo-param' })
  if (errors.owner !== undefined) issues.push({ id: 'owner', message: errors.owner, targetTestId: 'album-promo-owner' })
  if (errors.window !== undefined) {
    issues.push({ id: 'window', message: errors.window, targetTestId: 'album-promo-starts' })
  }
  if (errors.endsAtExtended !== undefined) {
    issues.push({ id: 'endsAtExtended', message: errors.endsAtExtended, targetTestId: 'album-promo-ends' })
  }
  return issues
}
