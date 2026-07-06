import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the random-reward theme picker. */
export type RandomRewardThemeSortColumn = 'id' | 'catalogCode' | 'name'

/** Ascending / descending — re-exported for picker consumers. */
export type RandomRewardThemeSortDir = SortDir

/** Mini-game type filter sent to the server-side picker query. */
export interface RandomRewardThemePickerFilter {
  miniGameTypeId: number | null
}

/** Exact mini-game theme row returned by `miniGameThemesForTemplateList`. */
export interface RandomRewardThemeRow {
  id: number
  code: string
  name: string
  totalCount?: number | string | null
}

/** Picker option keyed by stringified mini-game theme id. */
export interface RandomRewardThemeOption {
  id: number
  code: string
  catalogCode: string
  name: string
  isAvailable: boolean
}

/** Server-side query parameters for the theme picker catalog. */
export interface RandomRewardThemePickerParams extends BasePickerParams<RandomRewardThemeSortColumn> {
  miniGameTypeId: number | null
}

/** React-facing bridge consumed by `CatalogPicker`. */
export type RandomRewardThemePickerBridge = PickerBridge<
  RandomRewardThemeOption,
  RandomRewardThemePickerFilter,
  RandomRewardThemePickerParams
>

/** Visual classification for a selected mini-game theme id. */
export type SelectionAvailability = GenericSelectionAvailability<RandomRewardThemeOption>
