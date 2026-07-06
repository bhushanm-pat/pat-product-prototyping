import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the random-reward prize-table picker. */
export type RandomRewardPrizeTableSortColumn = 'id' | 'catalogCode' | 'name'

/** Ascending / descending — re-exported for picker consumers. */
export type RandomRewardPrizeTableSortDir = SortDir

/** No extra catalog filter; SQL already brand-scopes via configVar_BRAND_NAME. */
export type RandomRewardPrizeTablePickerFilter = null

/** Exact short prize-table row returned by `prizeTablesPicker`. */
export interface RandomRewardPrizeTableRow {
  id: number
  code: string
  name: string
}

/** Picker option keyed by stringified prize-table id. */
export interface RandomRewardPrizeTableOption {
  id: number
  code: string
  catalogCode: string
  name: string
  isAvailable: boolean
}

/** Server-side query parameters for the prize-table picker catalog. */
export type RandomRewardPrizeTablePickerParams = BasePickerParams<RandomRewardPrizeTableSortColumn>

/** React-facing bridge consumed by `CatalogPicker`. */
export type RandomRewardPrizeTablePickerBridge = PickerBridge<
  RandomRewardPrizeTableOption,
  RandomRewardPrizeTablePickerFilter,
  RandomRewardPrizeTablePickerParams
>

/** Visual classification for a selected prize-table id. */
export type SelectionAvailability = GenericSelectionAvailability<RandomRewardPrizeTableOption>
