// Per-quest validators (extracted from validation.ts to keep each file
// under the 500-line limit). Mirrors prod QuestAdminDto validators +
// ValidActionTargetsValidator + XpVariantRequiredValidator.

import { hasPresentMessageInFields, isHttpsUrl } from '@/backoffice/retool/shared/validation'
import {
  type ActionTarget,
  type ProgressEvent,
  type Quest,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import {
  NAME_REGEX,
  requireHttpsUrl,
  requireLength,
  requireLengthAndPattern,
  rewardCount,
  type ActionTargetErrors,
  type QuestErrors,
} from './validation.shared'

const ACTION_TARGET_ERROR_KEYS: readonly (keyof ActionTargetErrors)[] = ['templateCode', 'offerCode', 'url', 'game']

/** Options for validateQuest. */
export interface ValidateQuestOptions {
  requireOwnReward?: boolean
}

/** Validate a single quest (mirrors QuestAdminDto + ValidActionTargets). */
export function validateQuest(q: Quest, opts: ValidateQuestOptions = {}): QuestErrors {
  const e: QuestErrors = { actionTargetsPerIndex: new Map() }
  assignQuestStringFields(e, q)
  assignQuestNumericFields(e, q)
  assignQuestUrlFields(e, q)
  Object.assign(e, validateQuestEventFields(q))
  assignXpVariantRequired(e, q)
  if (opts.requireOwnReward !== false && rewardCount(q) === 0) {
    e.rewards = 'At least one reward is required.'
  }
  assignActionTargets(e, q)
  return e
}

/** Validate name, displayName, and description string fields. */
function assignQuestStringFields(e: QuestErrors, q: Quest): void {
  const nameErr = requireLengthAndPattern(q.name, 3, 128, NAME_REGEX, 'Quest name')
  if (nameErr !== undefined) e.name = nameErr
  const dn = requireLength(q.displayName, 3, 128, 'Quest display name')
  if (dn !== undefined) e.displayName = dn
  if (q.displayDescription !== null && q.displayDescription.length > 2048) {
    e.displayDescription = 'Description must be at most 2048 characters.'
  }
}

/** Validate the quest's unitsToCompletion bounds. */
function assignQuestNumericFields(e: QuestErrors, q: Quest): void {
  if (!Number.isFinite(q.unitsToCompletion)) {
    e.unitsToCompletion = 'Units to completion must be a valid number.'
  } else if (q.unitsToCompletion < 0) {
    e.unitsToCompletion = 'Units to completion must be ≥ 0.'
  } else if (q.unitsToCompletion > 2_147_483_647) {
    e.unitsToCompletion = 'Units to completion is too large.'
  }
}

/** Validate the quest's optional actionUrl and rewardIconUrl https fields. */
function assignQuestUrlFields(e: QuestErrors, q: Quest): void {
  if (q.actionUrl !== null && q.actionUrl.length > 0) {
    const aErr = requireHttpsUrl(q.actionUrl, 'Action URL', false)
    if (aErr !== undefined) e.actionUrl = aErr
  }
  if (q.rewardIconUrl !== null && q.rewardIconUrl.length > 0) {
    const rErr = requireHttpsUrl(q.rewardIconUrl, 'Reward icon URL', false)
    if (rErr !== undefined) e.rewardIconUrl = rErr
  }
}

/** Require xpVariantCode when the quest's progress event is EARN_LOYALTY_XP. */
function assignXpVariantRequired(e: QuestErrors, q: Quest): void {
  if (q.progressEvent === 'EARN_LOYALTY_XP' && (q.xpVariantCode === null || q.xpVariantCode.length === 0)) {
    e.xpVariantCode = 'XP variant is required for EARN_LOYALTY_XP quests.'
  }
}

/** Validate the action-target list as a whole and per-row. */
function assignActionTargets(e: QuestErrors, q: Quest): void {
  const atListErr = validateActionTargetList(q.actionTargets)
  if (atListErr !== undefined) e.actionTargets = atListErr
  q.actionTargets.forEach((at, i) => {
    const ae = validateActionTarget(at)
    if (actionTargetHasError(ae)) e.actionTargetsPerIndex.set(i, ae)
  })
}

/** Validate the event-specific fields of a quest. */
export function validateQuestEventFields(q: Quest): Partial<QuestErrors> {
  switch (q.progressEvent) {
    case 'PLAY':
    case 'WAGER':
    case 'WIN':
      return validatePlayEvent(q)
    case 'DAILY_ACTIVITY_STREAK':
    case 'CREDIT_PACK_PURCHASE_SUM':
    case 'CREDIT_PACK_PURCHASE_COUNT':
      return validateUnitsOnly(q)
    case 'PURCHASE':
    case 'PURCHASE_COUNT':
      return validatePurchaseEvent(q)
    case 'PURCHASE_OFFER':
      return validatePurchaseOfferEvent(q)
    case 'EARN_LOYALTY_XP':
      return validateXpEvent(q)
    case 'PASS_KYC':
    case 'OPT_INTO_SC_JACKPOT':
    case 'SUBSCRIBE_TO_NEWSLETTER':
      return {}
    case 'CONTEST_PARTICIPATION':
    case 'CONTEST_PRIZE_WON':
      return validateContestEntry(q)
    case 'CONTEST_RANK':
      return validateContestRank(q)
  }
}

/** Validate an action-target. */
export function validateActionTarget(t: ActionTarget): ActionTargetErrors {
  const e: ActionTargetErrors = {}
  switch (t.type) {
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      if (t.templateCode.length === 0) e.templateCode = 'Template is required.'
      return e
    case 'PURCHASE_OFFER':
      if (t.offerCode.length === 0) e.offerCode = 'Offer is required.'
      return e
    case 'URL':
      if (t.url.length === 0 || !isHttpsUrl(t.url)) {
        e.url = 'A valid https:// URL is required.'
      }
      return e
    case 'GAME':
      if (t.gameCodes.length === 0 && t.supplierCodes.length === 0 && t.gameTypes.length === 0) {
        e.game = 'Select at least one game, supplier, or type.'
      }
      return e
  }
}

/** Validate the action-target list as a whole (ValidActionTargetsValidator). */
export function validateActionTargetList(targets: readonly ActionTarget[]): string | undefined {
  if (targets.length === 0) return undefined
  const counts = new Map<string, number>()
  for (const t of targets) counts.set(t.type, (counts.get(t.type) ?? 0) + 1)
  for (const [type, n] of counts) {
    if (n > 1) return `Only one ${type} action target is allowed.`
  }
  if (counts.has('URL') && targets.length === 1) {
    return 'URL target requires at least one additional target.'
  }
  return undefined
}

// ── Per-event ──────────────────────────────────────────────────────────────

/** Prod enforces unitsToCompletion ≥ 0.01 for most events and ≥ 1 for
 *  PURCHASE_OFFER (QLTemplateValidateAndSave.js:317-337). */
const MIN_UNITS_DEFAULT = 0.01
const MIN_UNITS_PURCHASE_OFFER = 1

/** Validate the unitsToCompletion floor for events with no other fields. */
function validateUnitsOnly(q: Quest): Partial<QuestErrors> {
  if (q.unitsToCompletion < MIN_UNITS_DEFAULT) {
    return {
      unitsToCompletion: `Units to completion must be at least ${String(MIN_UNITS_DEFAULT)}.`,
    }
  }
  return {}
}

/** Validate PLAY/WAGER/WIN fields. Prod renders minWager as NumberInput; local
 *  stores it as a string only to preserve BigDecimal round-trip formatting. */
function validatePlayEvent(q: Quest): Partial<QuestErrors> {
  const e = validateUnitsOnly(q)
  const minWager = optionalFiniteDecimal(q.minWager)
  if (minWager === 'invalid') {
    e.minWager = 'Minimum wager must be a valid number.'
  }
  return e
}

/** Validate the PURCHASE event. Prod `QLQuestsFormMinAmountInput` shows
 *  `min="1"` with no required flag; `unitsToCompletion` floor is 0.01
 *  per `QLTemplateValidateAndSave.js:317` (only PURCHASE_OFFER floors at 1). */
function validatePurchaseEvent(q: Quest): Partial<QuestErrors> {
  const e: Partial<QuestErrors> = {}
  if (q.unitsToCompletion < MIN_UNITS_DEFAULT) {
    e.unitsToCompletion = `Units to completion must be at least ${String(MIN_UNITS_DEFAULT)}.`
  }
  const minAmount = optionalFiniteDecimal(q.minAmount)
  if (minAmount === 'invalid') {
    e.minAmount = 'Minimum amount must be a valid number.'
  } else if (typeof minAmount === 'number' && minAmount < 1) {
    e.minAmount = 'Minimum amount must be at least 1.'
  }
  return e
}

/** Validate the PURCHASE_OFFER event. Prod requires `purchaseOfferTemplateCode`
 *  and floors `unitsToCompletion` at 1 (QLTemplateValidateAndSave.js:317). Prod
 *  does NOT render `minAmount` for this event, so it is not validated here. */
function validatePurchaseOfferEvent(q: Quest): Partial<QuestErrors> {
  const e: Partial<QuestErrors> = {}
  if (q.purchaseOfferTemplateCode === null || q.purchaseOfferTemplateCode.length === 0) {
    e.purchaseOfferTemplateCode = 'Purchase offer is required.'
  }
  if (q.unitsToCompletion < MIN_UNITS_PURCHASE_OFFER) {
    e.unitsToCompletion = `Units to completion must be at least ${String(MIN_UNITS_PURCHASE_OFFER)}.`
  }
  return e
}

/** Validate the EARN_LOYALTY_XP event's units-required floor. */
function validateXpEvent(q: Quest): Partial<QuestErrors> {
  const e: Partial<QuestErrors> = {}
  if (q.unitsToCompletion < MIN_UNITS_DEFAULT) {
    e.unitsToCompletion = `XP required must be at least ${String(MIN_UNITS_DEFAULT)}.`
  }
  return e
}

/** Validate the CONTEST_PARTICIPATION / CONTEST_PRIZE_WON event fields. */
function validateContestEntry(q: Quest): Partial<QuestErrors> {
  const e: Partial<QuestErrors> = {}
  if (q.unitsToCompletion < MIN_UNITS_DEFAULT) {
    e.unitsToCompletion = `Units to completion must be at least ${String(MIN_UNITS_DEFAULT)}.`
  }
  const minEntryFee = optionalFiniteDecimal(q.minEntryFee)
  if (minEntryFee === 'invalid') {
    e.minEntryFee = 'Minimum entry fee must be a valid number.'
  } else if (typeof minEntryFee === 'number' && minEntryFee < 0) {
    e.minEntryFee = 'Minimum entry fee must be non-negative.'
  }
  return e
}

/** Validate the CONTEST_RANK event's required maxRank and entry-fee bounds. */
function validateContestRank(q: Quest): Partial<QuestErrors> {
  const e: Partial<QuestErrors> = {}
  if (q.unitsToCompletion < MIN_UNITS_DEFAULT) {
    e.unitsToCompletion = `Units to completion must be at least ${String(MIN_UNITS_DEFAULT)}.`
  }
  if (q.maxRank === null || !Number.isInteger(q.maxRank) || q.maxRank < 1) {
    e.maxRank = 'Max rank must be a positive integer.'
  }
  const minEntryFee = optionalFiniteDecimal(q.minEntryFee)
  if (minEntryFee === 'invalid') {
    e.minEntryFee = 'Minimum entry fee must be a valid number.'
  } else if (typeof minEntryFee === 'number' && minEntryFee < 0) {
    e.minEntryFee = 'Minimum entry fee must be non-negative.'
  }
  return e
}

const DECIMAL_NUMBER = /^[+-]?(?:(?:\d+(?:\.\d*)?)|(?:\.\d+))(?:[eE][+-]?\d+)?$/

/** Parse optional decimal strings accepted by JSON/NumberInput-style numeric
 *  entry. `invalid` means the local text field could emit a value prod's
 *  NumberInput would not send. */
function optionalFiniteDecimal(value: string | null): number | 'invalid' | null {
  if (value === null || value.length === 0) return null
  const trimmed = value.trim()
  if (trimmed.length === 0 || !DECIMAL_NUMBER.test(trimmed)) return 'invalid'
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : 'invalid'
}

/** True when any field on an action target carries a non-empty error. */
function actionTargetHasError(e: ActionTargetErrors): boolean {
  return hasPresentMessageInFields(e, ACTION_TARGET_ERROR_KEYS)
}

/** Set of Quest field keys kept on the save-payload wire for each
 *  ProgressEvent. Mirrors prod `QLTemplateFormsTransformer.js` omit rules
 *  (L107-138) intersected with UI visibility per
 *  `QLQuestsFormQuestContainer.rsx` + `QLQuestsFormProvidersGamesFilters.rsx`. */
export function applicableQuestFields(e: ProgressEvent): readonly (keyof Quest)[] {
  switch (e) {
    case 'PLAY':
    case 'WAGER':
    case 'WIN':
      return ['unitsToCompletion', 'currencyFilter', 'minWager', 'gameCodes', 'suppliers', 'gameTypes']
    case 'PURCHASE':
    case 'PURCHASE_COUNT':
      return [
        'unitsToCompletion',
        'purchaseCurrency',
        'minAmount',
        'countryPurchaseThresholds',
        'gameCodes',
        'suppliers',
      ]
    case 'CREDIT_PACK_PURCHASE_SUM':
    case 'CREDIT_PACK_PURCHASE_COUNT':
      return ['unitsToCompletion', 'gameCodes', 'suppliers']
    case 'PURCHASE_OFFER':
      return ['unitsToCompletion', 'purchaseOfferTemplateCode', 'gameCodes', 'suppliers']
    case 'EARN_LOYALTY_XP':
      return ['unitsToCompletion', 'xpVariantCode', 'gameCodes', 'suppliers']
    case 'DAILY_ACTIVITY_STREAK':
      return ['unitsToCompletion']
    case 'PASS_KYC':
    case 'OPT_INTO_SC_JACKPOT':
    case 'SUBSCRIBE_TO_NEWSLETTER':
      // Prod `QLQuestsFormProvidersGamesFilters` container is hidden only for
      // DAILY_ACTIVITY_STREAK (rsx:5), so suppliers+gameCodes are visible for
      // these three events. Prod `QLTemplateFormsTransformer` never strips
      // `gameCodes`/`suppliers` here (only for CONTEST_PARTICIPATION /
      // CONTEST_PRIZE_WON, lines 136-138). `gameTypes` is hidden by its own
      // select (rsx:612 restricts to PLAY/WAGER/WIN/CONTEST_RANK).
      return ['gameCodes', 'suppliers']
    case 'CONTEST_PARTICIPATION':
      return ['unitsToCompletion', 'currencyFilter', 'minEntryFee']
    case 'CONTEST_PRIZE_WON':
      return ['unitsToCompletion', 'currencyFilter']
    case 'CONTEST_RANK':
      return ['unitsToCompletion', 'currencyFilter', 'minEntryFee', 'maxRank', 'gameCodes', 'suppliers', 'gameTypes']
  }
}
