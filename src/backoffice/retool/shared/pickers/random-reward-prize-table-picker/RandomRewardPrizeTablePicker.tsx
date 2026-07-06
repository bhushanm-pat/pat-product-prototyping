import { type FC } from 'react'
import {
  CatalogPicker,
  Highlighted,
  useHydrateMissingPickerCodes,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  RandomRewardPrizeTableOption,
  RandomRewardPrizeTablePickerBridge,
  RandomRewardPrizeTablePickerFilter,
  RandomRewardPrizeTablePickerParams,
  RandomRewardPrizeTableSortColumn,
} from './types'
import { buildRandomRewardPrizeTablePickerParams } from './params'

/** Public API of the reusable random-reward prize-table picker. */
export interface RandomRewardPrizeTablePickerProps {
  bridge: RandomRewardPrizeTablePickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const FILTER: RandomRewardPrizeTablePickerFilter = null

const COLUMNS: readonly ColumnDef<RandomRewardPrizeTableOption, RandomRewardPrizeTableSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  {
    key: 'catalogCode',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
    render: (row, q) => <Highlighted text={row.catalogCode} q={q} />,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
]

/** Title for the prize-table picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No prize tables match your search.' : 'No prize tables found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0 ? 'Try a different id, code, or name.' : 'There are no prize tables in the current brand.'
}

/** Build the meta-line under a prize-table label. */
function getMetaLine(option: RandomRewardPrizeTableOption): string {
  return [option.catalogCode, `#${String(option.id)}`].filter((part) => part.length > 0).join(' · ')
}

/** Primary label for a prize table row — name when present, else code. */
function getPrimaryLabel(option: RandomRewardPrizeTableOption): string {
  return option.name.length > 0 ? option.name : option.catalogCode
}

const PICKER_CONFIG: CatalogPickerConfig<
  RandomRewardPrizeTableOption,
  RandomRewardPrizeTableSortColumn,
  RandomRewardPrizeTablePickerParams,
  RandomRewardPrizeTablePickerFilter
> = {
  initialParams: buildRandomRewardPrizeTablePickerParams,
  title: 'Select prize table',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'prize table',
  nounPlural: 'prize tables',
  searchPlaceholder: 'Search id, code, name…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available prize tables',
  selectedAriaLabel: 'Selected prize tables',
  singleMode: 'replace',
}

/**
 * `<RandomRewardPrizeTablePicker>` — array-shaped prize-table id picker.
 * Values are stringified ids so the generic picker can stage them; callers
 * convert back to numeric `prizeTableId` for the prod DTO.
 */
export const RandomRewardPrizeTablePicker: FC<RandomRewardPrizeTablePickerProps> = ({
  bridge,
  max,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  useHydrateMissingPickerCodes({
    enabled: value.length > 0,
    triggerKey: value.join('|'),
    codes: value,
    filter: FILTER,
    bridge,
  })
  return (
    <CatalogPicker<
      RandomRewardPrizeTableOption,
      RandomRewardPrizeTableSortColumn,
      RandomRewardPrizeTablePickerParams,
      RandomRewardPrizeTablePickerFilter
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
