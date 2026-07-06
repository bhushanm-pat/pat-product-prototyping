/**
 * Chain-offer theme picker domain types. The picker stores the stringified
 * BIGINT id as its generic `code` so callers can keep persisting
 * `dynamicFigmaThemeId` as a numeric field.
 */

import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the <ChainOfferThemePicker> table. */
export type ChainOfferThemeSortColumn = 'id' | 'code' | 'name'

/** Ascending / descending — re-exported for consistency with sibling pickers. */
export type ChainOfferThemeSortDir = SortDir

/** The theme picker is already brand-scoped by its Retool SQL query. */
export type ChainOfferThemePickerFilter = 'brand'

/** One selectable Dynamic Figma theme row. */
export interface ChainOfferThemeOption {
  /** Stringified BIGINT id, used as the picker identity. */
  id: string
  /** Picker identity. Equal to `id` so selections map to dynamicFigmaThemeId. */
  code: string
  /** Theme UUID/code from the source table, rendered as metadata. */
  themeCode: string
  /** Admin-facing theme name. */
  name: string
  /** Hydrated rows can mark deleted themes unavailable; search rows default true. */
  isAvailable: boolean
}

/** Server-side query parameters for chainOfferThemesPicker. */
export type ChainOfferThemePickerParams = BasePickerParams<ChainOfferThemeSortColumn>

/** Visual classification for a selected theme id. */
export type SelectionAvailability = GenericSelectionAvailability<ChainOfferThemeOption>

/** React-facing view of the Retool bridge. */
export type ChainOfferThemePickerBridge = PickerBridge<
  ChainOfferThemeOption,
  ChainOfferThemePickerFilter,
  ChainOfferThemePickerParams
>
