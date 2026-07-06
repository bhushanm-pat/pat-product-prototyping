import { type FC } from 'react'
import {
  buildStaticInitialPickerParams,
  CatalogPicker,
  compactMetaLine,
  Highlighted,
  nameOrCode,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  QuestlineTemplateOption,
  QuestlineTemplatePickerBridge,
  QuestlineTemplatePickerFilter,
  QuestlineTemplatePickerParams,
  QuestlineTemplateSortColumn,
} from './types'

/** Public API of the reusable questline-template picker. */
export interface QuestlineTemplatePickerProps {
  bridge: QuestlineTemplatePickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const FILTER: QuestlineTemplatePickerFilter = null

const COLUMNS: readonly ColumnDef<QuestlineTemplateOption, QuestlineTemplateSortColumn>[] = [
  {
    key: 'id',
    label: 'ID',
    className: `${pickerStyles.colId} ${pickerStyles.cellId}`,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'displayName',
    label: 'Display name',
    className: `${pickerStyles.colDisplayName} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.displayName.length > 0 ? <Highlighted text={row.displayName} q={q} /> : '—'),
  },
  {
    key: 'code',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
  },
]

/** Title for the questline-template picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No questline templates match your search.' : 'No questline templates found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, name, display name, or code.'
    : 'There are no active questline templates in the current brand.'
}

/** Build the meta-line under a template label. */
function getMetaLine(option: QuestlineTemplateOption): string {
  return compactMetaLine([option.displayName, `#${option.id}`, option.code])
}

/** Primary label for a questline template row. */
function getPrimaryLabel(option: QuestlineTemplateOption): string {
  if (option.displayName.length > 0) return option.displayName
  return nameOrCode(option)
}

const PICKER_CONFIG: CatalogPickerConfig<
  QuestlineTemplateOption,
  QuestlineTemplateSortColumn,
  QuestlineTemplatePickerParams,
  QuestlineTemplatePickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
  title: 'Select questline template',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'questline template',
  nounPlural: 'questline templates',
  searchPlaceholder: 'Search id, name, display name, code…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available questline templates',
  selectedAriaLabel: 'Selected questline templates',
  singleMode: 'replace',
  singlePlaceholder: 'Select a questline template…',
  showCapacityCopy: true,
}

/** Active questline-template selector backed by the generic catalog picker. */
export const QuestlineTemplatePicker: FC<QuestlineTemplatePickerProps> = ({
  bridge,
  max,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  return (
    <CatalogPicker<
      QuestlineTemplateOption,
      QuestlineTemplateSortColumn,
      QuestlineTemplatePickerParams,
      QuestlineTemplatePickerFilter
    >
      config={PICKER_CONFIG}
      max={max}
      value={value}
      onChange={onChange}
      filter={FILTER}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      data-testid={testId}
    />
  )
}
