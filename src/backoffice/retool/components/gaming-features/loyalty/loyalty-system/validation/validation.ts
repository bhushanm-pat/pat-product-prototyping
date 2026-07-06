/**
 * Loyalty System — pure validators. Mirrors the rules in prod
 * `validateLoyalty*` helpers (see retool prod `lib/validateLoyalty*.js`).
 *
 * Each validator returns a plain errors object so the editor can render
 * inline messages under each field. `hasErrors(errors)` returns `true` when
 * any leaf message is populated.
 *
 * Extracted modules to stay under per-file line caps:
 *   * `validation-types.ts`  — the shape interfaces
 *   * `rtpValidation.ts`     — the per-currency RTP rules (default + overlap)
 *   * `levelValidation.ts`   — benefit/level row validation + uniqueness
 *   * `urlValidation.ts`     — loyalty-specific URL message wrappers
 */

import type {
  LoyaltyEvent,
  LoyaltyPlacement,
  LoyaltySystem,
  ProgressEncouragement,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import type { EncouragementErrors, EventErrors, PlacementErrors, SystemErrors } from './validation-types'
import { hasAnyErrorField, hasRowErrors } from './errorFields'
import { validateLevels } from './levelValidation'
import { validateRtps } from './rtpValidation'
import { checkImageUrl, checkUrl } from './urlValidation'

// Re-export types so callers keep importing from './validation'.
export type {
  BenefitErrors,
  EncouragementErrors,
  EventErrors,
  LevelErrors,
  PlacementErrors,
  RtpErrors,
  SystemErrors,
} from './validation-types'
export { validateBenefit, validateLevel, validateLevels } from './levelValidation'
export { validateRtps } from './rtpValidation'

// Length & range constants — all verified against prod retool files.
const NAME_MIN = 3
const NAME_MAX = 128
const DETAILS_URL_MAX = 256
const DESCRIPTION_MAX = 2048
const ICON_URL_MAX = 256
const XP_PER_BASE_UNIT_MIN = 0.0000000001
const POPUP_REMINDER_MIN = 1
const POPUP_REMINDER_MAX = 128
const PROGRESS_MIN = 0
const PROGRESS_MAX = 1

/** Valid currencies per prod `loyaltyEventCurrencyOptions.js`. */
function expectedCurrencies(eventType: LoyaltyEvent['type']): readonly string[] {
  if (eventType === 'purchase_trigger') return ['USD']
  return ['GC', 'SC']
}

/** Validate a single event in isolation. */
export function validateEvent(event: LoyaltyEvent): EventErrors {
  const errors: EventErrors = {}
  const nameLen = event.name.trim().length
  if (nameLen < NAME_MIN || nameLen > NAME_MAX) {
    errors.name = `Event name must be ${String(NAME_MIN)}–${String(NAME_MAX)} chars.`
  }
  if (event.type !== 'purchase_trigger' && event.type !== 'play_trigger' && event.type !== 'contest_join_trigger') {
    errors.type = 'Event type is invalid.'
  }
  if (!(event.threshold >= 0)) errors.threshold = 'Threshold must be ≥ 0.'
  if (!(event.xpPerBaseUnit >= XP_PER_BASE_UNIT_MIN)) {
    errors.xpPerBaseUnit = `XP per unit must be ≥ ${String(XP_PER_BASE_UNIT_MIN)}.`
  }
  const allowed = expectedCurrencies(event.type)
  if (!allowed.includes(event.currency)) {
    errors.currency = `Currency must be one of: ${allowed.join(', ')}.`
  }
  return errors
}

/** Validate the events array. */
export function validateEvents(events: readonly LoyaltyEvent[]): SystemErrors['events'] {
  const rows = events.map(validateEvent)
  const result: SystemErrors['events'] = { rows }
  if (events.length === 0) {
    result.list = 'At least one event is required.'
    return result
  }
  const seenName = new Set<string>()
  for (let i = 0; i < events.length; i += 1) {
    const event = events[i]
    const row = rows[i]
    if (event === undefined || row === undefined) continue
    const trim = event.name.trim()
    if (trim.length > 0) {
      if (seenName.has(trim)) row.name = 'Event name must be unique.'
      seenName.add(trim)
    }
  }
  return result
}

/** Validate placements. */
export function validatePlacements(placements: readonly LoyaltyPlacement[]): SystemErrors['placements'] {
  const rows: PlacementErrors[] = placements.map((p) => {
    const errors: PlacementErrors = {}
    if (!(p.placementTemplateId > 0)) {
      errors.placementTemplateId = 'Placement template is required.'
    }
    if (p.theme.trim().length === 0) errors.theme = 'Theme is required.'
    return errors
  })
  return { rows }
}

/** Validate the progress-encouragements array (prod shape: threshold + message). */
export function validateEncouragements(list: readonly ProgressEncouragement[]): SystemErrors['encouragements'] {
  const rows: EncouragementErrors[] = list.map(validateEncouragement)
  const result: SystemErrors['encouragements'] = { rows }
  if (list.length > 1 && hasDuplicateThresholds(list)) {
    result.list = 'Encouragements must have unique thresholds.'
  }
  return result
}

/** Validate a single encouragement row's threshold range (message is optional in prod). */
function validateEncouragement(enc: ProgressEncouragement): EncouragementErrors {
  const errors: EncouragementErrors = {}
  if (
    !Number.isFinite(enc.progressThreshold) ||
    enc.progressThreshold < PROGRESS_MIN ||
    enc.progressThreshold > PROGRESS_MAX
  ) {
    errors.progressThreshold = `Threshold must be ${String(PROGRESS_MIN)}–${String(PROGRESS_MAX)} (0%–100%).`
  }
  // Prod validateLoyaltyEncouragements.js only checks threshold uniqueness,
  // threshold range, and LevelUpToastIconUrlInput validity — it does NOT
  // require message. ProgressEncouragementsTable column 183d8 for `message`
  // has no `required` flag. Match prod: message is optional.
  return errors
}

/** Returns true when any two encouragements share the same `progressThreshold`. */
function hasDuplicateThresholds(list: readonly ProgressEncouragement[]): boolean {
  const seen = new Set<number>()
  for (const item of list) {
    if (seen.has(item.progressThreshold)) return true
    seen.add(item.progressThreshold)
  }
  return false
}

/** Validate top-level system fields: name, type, xpVariantId, popup interval. */
function validateCoreBasics(s: LoyaltySystem, out: Partial<SystemErrors>): void {
  const nameLen = s.name.trim().length
  if (nameLen < NAME_MIN || nameLen > NAME_MAX) {
    out.name = `Program name must be ${String(NAME_MIN)}–${String(NAME_MAX)} chars.`
  }
  if (!(s.type === 'named' || s.type === 'numbered' || s.type === 'time_boxed')) {
    out.type = 'Level type is invalid.'
  }
  if (!(s.xpVariantId > 0)) out.xpVariantId = 'XP variant is required.'
  // NB: `xpExpirationDays` is NOT validated here — it is not editable from the
  // loyalty-system editor in prod (it lives on the XP variant). The DB column
  // is round-tripped losslessly via coerceLoadedSystem/buildPayload.
  if (s.popupReminderIntervalDays === null) {
    if (s.type !== 'time_boxed') out.popupReminderIntervalDays = 'Popup frequency is required.'
  } else {
    const d = s.popupReminderIntervalDays
    if (!Number.isInteger(d)) {
      out.popupReminderIntervalDays = 'Popup frequency must be an integer.'
    } else if (d < POPUP_REMINDER_MIN || d > POPUP_REMINDER_MAX) {
      out.popupReminderIntervalDays = `Popup frequency must be ${String(POPUP_REMINDER_MIN)}–${String(POPUP_REMINDER_MAX)} days.`
    }
  }
}

/** Validate XP first/next goal values when `giveXpGoals` is enabled. */
function validateXpGoals(s: LoyaltySystem, out: Partial<SystemErrors>): void {
  if (!s.giveXpGoals || s.type === 'time_boxed') return
  if (s.xpFirstGoal === null || !(s.xpFirstGoal > 0)) {
    out.xpFirstGoal = 'First goal must be > 0 when XP goals are enabled.'
  }
  if (s.xpEveryNextGoal === null || !(s.xpEveryNextGoal >= 0)) {
    out.xpEveryNextGoal = 'Next goal must be ≥ 0 when XP goals are enabled.'
  }
}

/** Validate all system-level URL/icon fields and the description length cap. */
function validateSystemUrls(s: LoyaltySystem, out: Partial<SystemErrors>): void {
  const du = checkUrl(s.detailsUrl, 'Details URL', DETAILS_URL_MAX)
  if (du !== undefined) out.detailsUrl = du
  const is = checkImageUrl(s.iconUrlSm, 'Small icon URL', false, ICON_URL_MAX)
  if (is !== undefined) out.iconUrlSm = is
  const il = checkImageUrl(s.iconUrlLg, 'Large icon URL', false, ICON_URL_MAX)
  if (il !== undefined) out.iconUrlLg = il
  const lu = checkImageUrl(s.levelUpToastIconUrl, 'Level-up toast icon URL', false, ICON_URL_MAX)
  if (lu !== undefined) out.levelUpToastIconUrl = lu
  if (s.description !== null && s.description.length > DESCRIPTION_MAX) {
    out.description = `Description must be ≤ ${String(DESCRIPTION_MAX)} chars.`
  }
}

/** Validate the complete system — top-level and every nested collection. */
export function validateSystem(system: LoyaltySystem): SystemErrors {
  const core: Partial<SystemErrors> = {}
  validateCoreBasics(system, core)
  validateXpGoals(system, core)
  validateSystemUrls(system, core)
  return {
    ...core,
    levels: validateLevels(system.levels, system.type),
    events: validateEvents(system.events),
    placements: validatePlacements(system.placements),
    rtps: validateRtps(system.loyaltySystemRtps),
    encouragements: validateEncouragements(system.progressEncouragements),
  }
}

/** True when any validation rule is violated. */
export function hasErrors(errors: SystemErrors): boolean {
  if (hasPresentMessageInFields(errors, SYSTEM_ERROR_KEYS)) return true
  if (errors.levels.list !== undefined || hasRowErrors(errors.levels.rows)) return true
  if (errors.events.list !== undefined || hasRowErrors(errors.events.rows)) return true
  if (errors.placements.list !== undefined || hasRowErrors(errors.placements.rows)) return true
  if (errors.rtps.list !== undefined || hasRowErrors(errors.rtps.rows)) return true
  if (errors.encouragements.list !== undefined || hasRowErrors(errors.encouragements.rows)) return true
  return false
}

const SYSTEM_ERROR_KEYS: readonly (keyof SystemErrors)[] = [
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
  'levelUpToastIconUrl',
]
