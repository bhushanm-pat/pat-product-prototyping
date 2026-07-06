import { useMemo, type FC } from 'react'
import {
  CatalogPicker,
  Highlighted,
  useHydrateMissingPickerCodes,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  RandomRewardThemeOption,
  RandomRewardThemePickerBridge,
  RandomRewardThemePickerFilter,
  RandomRewardThemePickerParams,
  RandomRewardThemeSortColumn,
} from './types'
import { buildRandomRewardThemePickerParams } from './params'

/** Public API of the reusable random-reward mini-game theme picker. */
export interface RandomRewardThemePickerProps {
  bridge: RandomRewardThemePickerBridge
  miniGameTypeId: number | null
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const COLUMNS: readonly ColumnDef<RandomRewardThemeOption, RandomRewardThemeSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  {
    key: 'catalogCode',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
    render: (row, q) => <Highlighted text={row.catalogCode} q={q} />,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
]

/** Title for the random-reward theme picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No themes match your search.' : 'No themes found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, or name.'
    : 'No themes are available for the selected mini-game type.'
}

/** Build the meta-line under a theme label. */
function getMetaLine(option: RandomRewardThemeOption): string {
  return [option.catalogCode, `#${String(option.id)}`].filter((part) => part.length > 0).join(' · ')
}

/** Primary label for a theme row — name when present, else code. */
function getPrimaryLabel(option: RandomRewardThemeOption): string {
  return option.name.length > 0 ? option.name : option.catalogCode
}

const PICKER_CONFIG: CatalogPickerConfig<
  RandomRewardThemeOption,
  RandomRewardThemeSortColumn,
  RandomRewardThemePickerParams,
  RandomRewardThemePickerFilter
> = {
  initialParams: buildRandomRewardThemePickerParams,
  title: 'Select mini-game theme',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'theme',
  nounPlural: 'themes',
  searchPlaceholder: 'Search id, code, name…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available mini-game themes',
  selectedAriaLabel: 'Selected mini-game themes',
  singleMode: 'replace',
}

/**
 * `<RandomRewardThemePicker>` — array-shaped mini-game-theme id picker.
 * Values are stringified ids so the generic picker can stage them; callers
 * convert back to numeric `miniGameThemeId` for the prod DTO.
 */
export const RandomRewardThemePicker: FC<RandomRewardThemePickerProps> = ({
  bridge,
  miniGameTypeId,
  max,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  const filter = useMemo<RandomRewardThemePickerFilter>(() => ({ miniGameTypeId }), [miniGameTypeId])
  // Themes are scoped per mini-game type — the picker is meaningless until
  // the host editor has resolved a concrete id, so block opening it.
  const isGated = miniGameTypeId === null || miniGameTypeId <= 0
  useHydrateMissingPickerCodes({
    enabled: !isGated && value.length > 0,
    triggerKey: `${String(miniGameTypeId ?? '')}:${value.join('|')}`,
    codes: value,
    filter,
    bridge,
  })
  return (
    <CatalogPicker<
      RandomRewardThemeOption,
      RandomRewardThemeSortColumn,
      RandomRewardThemePickerParams,
      RandomRewardThemePickerFilter
    >
      config={PICKER_CONFIG}
      max={max}
      value={value}
      onChange={onChange}
      filter={filter}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled === true || isGated}
      data-testid={testId}
    />
  )
}
