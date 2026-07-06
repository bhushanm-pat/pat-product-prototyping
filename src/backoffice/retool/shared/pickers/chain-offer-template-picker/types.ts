import type { BasePickerParams, PickerBridge, SortDir } from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the chain-offer-template picker. */
export type ChainOfferTemplateSortColumn = 'id' | 'name' | 'displayName' | 'code'

/** Ascending / descending — re-exported for picker consumers. */
export type ChainOfferTemplateSortDir = SortDir

/** No caller-specific filter; the picker SQL is always active-only. */
export type ChainOfferTemplatePickerFilter = null

/** Picker option keyed by chain offer template code. */
export interface ChainOfferTemplateOption {
  id: string
  code: string
  name: string
  displayName: string
  isActive: boolean
  isAvailable: boolean
}

/** Server-side query parameters for chainOfferTemplatesPicker. */
export type ChainOfferTemplatePickerParams = BasePickerParams<ChainOfferTemplateSortColumn>

/** React-facing bridge consumed by `CatalogPicker`. */
export type ChainOfferTemplatePickerBridge = PickerBridge<
  ChainOfferTemplateOption,
  ChainOfferTemplatePickerFilter,
  ChainOfferTemplatePickerParams
>
