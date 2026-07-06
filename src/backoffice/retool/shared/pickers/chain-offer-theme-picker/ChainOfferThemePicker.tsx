import { type FC } from 'react'
import {
  buildStaticInitialPickerParams,
  CatalogPicker,
  compactMetaLine,
  Highlighted,
  useHydrateMissingPickerCodes,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import { parsePositiveInt } from '@/backoffice/retool/shared/numeric'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  ChainOfferThemeOption,
  ChainOfferThemePickerBridge,
  ChainOfferThemePickerFilter,
  ChainOfferThemePickerParams,
  ChainOfferThemeSortColumn,
} from './types'

/** Public API of the reusable Dynamic Figma theme picker. */
export interface ChainOfferThemePickerProps {
  bridge: ChainOfferThemePickerBridge
  value: number | null
  onChange: (next: number | null) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const FILTER: ChainOfferThemePickerFilter = 'brand'

const COLUMNS: readonly ColumnDef<ChainOfferThemeOption, ChainOfferThemeSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  {
    key: 'code',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
    render: (row, q) => <Highlighted text={row.themeCode} q={q} />,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
]

/** Title for the theme-picker empty state, varying by search activity. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No themes match your search.' : 'No themes found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, or name.'
    : 'There are no Dynamic Figma themes for the current brand.'
}

/** Placeholder text when no theme is selected in the selected pane. */
function selectedEmpty(_max: number | undefined): string {
  return 'No theme selected yet. Pick from the list on the right.'
}

/** Build the meta-line under a theme label. */
function getMetaLine(option: ChainOfferThemeOption): string {
  return compactMetaLine([option.themeCode, `#${option.id}`])
}

const PICKER_CONFIG: CatalogPickerConfig<
  ChainOfferThemeOption,
  ChainOfferThemeSortColumn,
  ChainOfferThemePickerParams,
  ChainOfferThemePickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
  title: 'Select Dynamic Figma theme',
  columns: COLUMNS,
  getPrimaryLabel: (option) => option.name,
  getMetaLine,
  getSummaryLabel: (option) => option.name,
  nounSingular: 'theme',
  nounPlural: 'themes',
  searchPlaceholder: 'Search id, code, name…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available Dynamic Figma themes',
  selectedAriaLabel: 'Selected Dynamic Figma theme',
  selectedEmptyLabel: selectedEmpty,
  singleMode: 'replace',
  singlePlaceholder: 'Select a theme…',
}

/** Dynamic Figma theme selector backed by the generic catalog picker. */
export const ChainOfferThemePicker: FC<ChainOfferThemePickerProps> = ({
  bridge,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  const selectedCode = value !== null && value > 0 ? String(value) : ''
  useHydrateMissingPickerCodes({
    enabled: selectedCode.length > 0,
    triggerKey: selectedCode,
    codes: selectedCode.length > 0 ? [selectedCode] : [],
    filter: FILTER,
    bridge,
  })

  return (
    <CatalogPicker<
      ChainOfferThemeOption,
      ChainOfferThemeSortColumn,
      ChainOfferThemePickerParams,
      ChainOfferThemePickerFilter
    >
      config={PICKER_CONFIG}
      max={1}
      value={value !== null ? [String(value)] : []}
      onChange={(next) => onChange(parseSelectedId(next))}
      filter={FILTER}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      data-testid={testId}
    />
  )
}

/** Parse the generic picker selection back into the persisted numeric id. */
function parseSelectedId(next: readonly string[]): number | null {
  return parsePositiveInt(next[0])
}
