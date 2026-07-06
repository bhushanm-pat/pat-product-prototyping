import type { BasePickerParams, PickerBridge, SortDir } from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the loyalty-system picker. */
export type LoyaltySystemSortColumn = 'id' | 'code' | 'name' | 'levelType' | 'variantName'

/** Ascending / descending sort direction for loyalty systems. */
export type LoyaltySystemSortDir = SortDir

/** No caller-specific filter; host data already applies account/brand scope. */
export type LoyaltySystemPickerFilter = null

/** Picker option keyed by loyalty system code. */
export interface LoyaltySystemOption {
  id: string
  code: string
  name: string
  levelType: string
  variantCode: string
  variantName: string
  active: boolean
  testOnly: boolean
  isAvailable: boolean
}

/** Client-side query parameters for loyalty-system selection. */
export type LoyaltySystemPickerParams = BasePickerParams<LoyaltySystemSortColumn>

/** React-facing bridge consumed by the loyalty-system picker. */
export type LoyaltySystemPickerBridge = PickerBridge<
  LoyaltySystemOption,
  LoyaltySystemPickerFilter,
  LoyaltySystemPickerParams
>
