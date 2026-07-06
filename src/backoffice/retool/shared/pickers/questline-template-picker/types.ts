import type { BasePickerParams, PickerBridge, SortDir } from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the questline-template picker. */
export type QuestlineTemplateSortColumn = 'id' | 'name' | 'displayName' | 'code'

/** Ascending / descending — re-exported for picker consumers. */
export type QuestlineTemplateSortDir = SortDir

/** No caller-specific filter; the picker SQL is always active-only. */
export type QuestlineTemplatePickerFilter = null

/** Picker option keyed by questline template code. */
export interface QuestlineTemplateOption {
  id: string
  code: string
  name: string
  displayName: string
  active: boolean
  isAvailable: boolean
}

/** Server-side query parameters for questlineTemplatesPicker. */
export type QuestlineTemplatePickerParams = BasePickerParams<QuestlineTemplateSortColumn>

/** React-facing bridge consumed by `CatalogPicker`. */
export type QuestlineTemplatePickerBridge = PickerBridge<
  QuestlineTemplateOption,
  QuestlineTemplatePickerFilter,
  QuestlineTemplatePickerParams
>
