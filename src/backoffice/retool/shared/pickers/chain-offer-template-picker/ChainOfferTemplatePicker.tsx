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
  ChainOfferTemplateOption,
  ChainOfferTemplatePickerBridge,
  ChainOfferTemplatePickerFilter,
  ChainOfferTemplatePickerParams,
  ChainOfferTemplateSortColumn,
} from './types'

/** Public API of the reusable chain-offer-template picker. */
export interface ChainOfferTemplatePickerProps {
  bridge: ChainOfferTemplatePickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const FILTER: ChainOfferTemplatePickerFilter = null

const COLUMNS: readonly ColumnDef<ChainOfferTemplateOption, ChainOfferTemplateSortColumn>[] = [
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

/** Title for the chain-offer-template picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No chain offer templates match your search.' : 'No chain offer templates found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, name, display name, or code.'
    : 'There are no active chain offer templates in the current brand.'
}

/** Build the meta-line under a template label. */
function getMetaLine(option: ChainOfferTemplateOption): string {
  return compactMetaLine([option.displayName, `#${option.id}`, option.code])
}

/** Primary label for a chain offer template row. */
function getPrimaryLabel(option: ChainOfferTemplateOption): string {
  if (option.displayName.length > 0) return option.displayName
  return nameOrCode(option)
}

const PICKER_CONFIG: CatalogPickerConfig<
  ChainOfferTemplateOption,
  ChainOfferTemplateSortColumn,
  ChainOfferTemplatePickerParams,
  ChainOfferTemplatePickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
  title: 'Select chain offer template',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'chain offer template',
  nounPlural: 'chain offer templates',
  searchPlaceholder: 'Search id, name, display name, code…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available chain offer templates',
  selectedAriaLabel: 'Selected chain offer templates',
  singleMode: 'replace',
  singlePlaceholder: 'Select a chain offer template…',
  showCapacityCopy: true,
}

/** Active chain-offer-template selector backed by the generic catalog picker. */
export const ChainOfferTemplatePicker: FC<ChainOfferTemplatePickerProps> = ({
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
      ChainOfferTemplateOption,
      ChainOfferTemplateSortColumn,
      ChainOfferTemplatePickerParams,
      ChainOfferTemplatePickerFilter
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
