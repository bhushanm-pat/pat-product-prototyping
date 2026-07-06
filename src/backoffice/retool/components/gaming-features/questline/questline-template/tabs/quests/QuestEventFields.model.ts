import type { OfferPickerFilter } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import type { XpVariantPickerFilter } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import {
  CURRENCY_FILTER_VALUES,
  type ProgressEvent,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'

/** Active-only filter for the EARN_LOYALTY_XP quest progress event picker. */
export const XP_VARIANT_FILTER: XpVariantPickerFilter = { active: true }

/** Filter imposed on the quest purchase-offer picker. */
export const PURCHASE_OFFER_FILTER: OfferPickerFilter = {
  type: 'reward',
  active: true,
}

/** Currency filter select options for wager/contest events. */
export const CURRENCY_FILTER_OPTIONS = CURRENCY_FILTER_VALUES.map((value) => ({
  value,
  label: value === 'GC' ? 'Gold Coins (GC)' : 'Sweeps Coins (SC)',
}))

/** Prod `QLQuestsFormPurchaseCurrencyDropdown` exposes only `USD`. */
export const PURCHASE_CURRENCY_OPTIONS = [{ value: 'USD', label: 'USD' }]

/** Union of Quest field keys that can be conditionally rendered per event. */
export type VisibleField =
  | 'unitsToCompletion'
  | 'xpVariantCode'
  | 'purchaseCurrency'
  | 'minAmount'
  | 'countryPurchaseThresholds'
  | 'purchaseOfferTemplateCode'
  | 'currencyFilter'
  | 'minWager'
  | 'minEntryFee'
  | 'maxRank'
  | 'gameCodes'
  | 'suppliers'
  | 'gameTypes'

/**
 * Per-event set of Quest field keys visible in the form (mirrors the
 * `hidden="{{ ... }}"` expressions in prod).
 */
export function visibleFieldsForEvent(event: ProgressEvent): ReadonlySet<VisibleField> {
  switch (event) {
    case 'PLAY':
    case 'WAGER':
    case 'WIN':
      return new Set<VisibleField>([
        'unitsToCompletion',
        'currencyFilter',
        'minWager',
        'gameCodes',
        'suppliers',
        'gameTypes',
      ])
    case 'PURCHASE':
    case 'PURCHASE_COUNT':
      return new Set<VisibleField>([
        'unitsToCompletion',
        'purchaseCurrency',
        'minAmount',
        'countryPurchaseThresholds',
        'gameCodes',
        'suppliers',
      ])
    case 'CREDIT_PACK_PURCHASE_SUM':
    case 'CREDIT_PACK_PURCHASE_COUNT':
      return new Set<VisibleField>(['unitsToCompletion', 'gameCodes', 'suppliers'])
    case 'PURCHASE_OFFER':
      return new Set<VisibleField>(['unitsToCompletion', 'purchaseOfferTemplateCode', 'gameCodes', 'suppliers'])
    case 'EARN_LOYALTY_XP':
      return new Set<VisibleField>(['unitsToCompletion', 'xpVariantCode', 'gameCodes', 'suppliers'])
    case 'DAILY_ACTIVITY_STREAK':
      return new Set<VisibleField>(['unitsToCompletion'])
    case 'CONTEST_PARTICIPATION':
      return new Set<VisibleField>(['unitsToCompletion', 'currencyFilter', 'minEntryFee', 'gameCodes', 'suppliers'])
    case 'CONTEST_PRIZE_WON':
      return new Set<VisibleField>(['unitsToCompletion', 'currencyFilter', 'gameCodes', 'suppliers'])
    case 'CONTEST_RANK':
      return new Set<VisibleField>([
        'unitsToCompletion',
        'currencyFilter',
        'minEntryFee',
        'maxRank',
        'gameCodes',
        'suppliers',
        'gameTypes',
      ])
    case 'PASS_KYC':
    case 'OPT_INTO_SC_JACKPOT':
    case 'SUBSCRIBE_TO_NEWSLETTER':
      // Prod `QLQuestsFormProvidersGamesFilters` container is hidden only for
      // DAILY_ACTIVITY_STREAK, so suppliers+gameCodes stay visible. Other
      // per-event fields are hidden by their own selectors.
      return new Set<VisibleField>(['gameCodes', 'suppliers'])
  }
}

/** True when the selected progress event needs the game-types catalog. */
export function shouldEnsureGameTypes(event: ProgressEvent): boolean {
  return event === 'PLAY' || event === 'WAGER' || event === 'WIN' || event === 'CONTEST_RANK'
}

/** True when the selected progress event needs quest supplier options. */
export function shouldEnsureQuestSuppliers(event: ProgressEvent): boolean {
  return event !== 'DAILY_ACTIVITY_STREAK'
}
