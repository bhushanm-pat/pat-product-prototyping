/**
 * Purchase-offer-picker domain types. Composed on top of the generic
 * foundation in `@/backoffice/retool/shared/pickers/common`; only the bits specific to the
 * `payment.offer_templates` catalog (type enum, sortable columns, row
 * option shape, search params) live here.
 */

import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Allowed `offer_templates.type` values — mirrors prod
 *  `payment.offer_templates.type` enum. Re-declared here (rather than
 *  imported from `src/components/payments/offer-template/types.ts`) so
 *  `src/shared/**` does not depend on feature code. */
export type OfferType =
  | 'one_time'
  | 'subscription'
  | 'permanent'
  | 'personalized'
  | 'weekly'
  | 'daily'
  | 'fixed_daily'
  | 'fixed_weekly'
  | 'reward'

/** Sortable columns in the <PurchaseOfferPicker> table. Keep in sync with
 *  the offersListSearch.sql CASE branches. */
export type OfferSortColumn = 'code' | 'title' | 'price' | 'type'

/** Ascending / descending — re-exported for backward compatibility. */
export type OfferSortDir = SortDir

/** Filter the caller imposes on the picker's catalog. `active: true` returns
 *  only offers with `active = TRUE`; `active: false` returns every offer
 *  regardless of the active flag. */
export interface OfferPickerFilter {
  type: OfferType
  active: boolean
}

/** One row returned by offersListSearch / offersByCodes. Amounts come as
 *  BigDecimal-as-string to preserve trailing-zero formatting end-to-end —
 *  never coerce to `number`. */
export interface OfferOption {
  code: string
  title: string
  /** BigDecimal-as-string — preserves trailing zeros (e.g. `"1000.000"`). */
  price: string
  type: OfferType
  active: boolean
  /** Only set on offersByCodes rows — offersListSearch rows are always
   *  available by construction (server-filtered) and default to true in
   *  the bridge. */
  isAvailable: boolean
}

/** Server-side query parameters for offersListSearch. */
export interface OfferPickerParams extends BasePickerParams<OfferSortColumn> {
  type: OfferType
  active: boolean
}

/** Visual classification for a selected code. Aliases the generic
 *  `SelectionAvailability<OfferOption>` so existing consumers that
 *  imported the bare name keep compiling. */
export type SelectionAvailability = GenericSelectionAvailability<OfferOption>

/** React-facing view of the Retool bridge for the purchase-offer catalog.
 *  A direct alias of the generic `PickerBridge` — offer has no prefetch
 *  extension; editors trigger hydration explicitly on modal open. */
export type OfferPickerBridge = PickerBridge<OfferOption, OfferPickerFilter, OfferPickerParams>
