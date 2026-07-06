import { type FC } from 'react'
import {
  buildInitialPickerParams,
  CatalogPicker,
  Highlighted,
  nameOrCode,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import { cx } from '@/backoffice/retool/shared/ui'
import type {
  RandomRewardOption,
  RandomRewardPickerBridge,
  RandomRewardPickerFilter,
  RandomRewardPickerParams,
  RandomRewardSortColumn,
} from './types'

/** Public API of the reusable <RandomRewardPicker>. `max` caps the number of
 *  templates that can be staged at once; pass `1` for the common
 *  single-select case (one template per prize item / map item). `value` /
 *  `onChange` are array-shaped in all modes so the component can expand to
 *  multi-select in place without a v2. */
export interface RandomRewardPickerProps {
  filter: RandomRewardPickerFilter
  bridge: RandomRewardPickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const COLUMNS: readonly ColumnDef<RandomRewardOption, RandomRewardSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  { key: 'code', label: 'Code', className: pickerStyles.colCode },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'displayName',
    label: 'Display name',
    className: pickerStyles.colName,
    render: (row, q) => <Highlighted text={row.displayName} q={q} />,
  },
  {
    key: 'available',
    label: 'Available',
    className: cx(pickerStyles.colStatus, pickerStyles.cellSubdued),
    render: (row) => boolLabel(row.available === true),
  },
  {
    key: 'active',
    label: 'Active',
    className: cx(pickerStyles.colStatus, pickerStyles.cellSubdued),
    render: (row) => boolLabel(row.active),
  },
]

/** Title for the random-reward-template picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No templates match your search.' : 'No templates found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, name, or display name.'
    : 'There are no random reward templates in the current filter.'
}

/** Build the meta-line under a template's primary label (display · id · code). */
function getMetaLine(option: RandomRewardOption): string {
  return [option.displayName, `#${option.id}`, option.code].filter((s) => s.length > 0).join(' · ')
}

/** Primary label for a random-reward-template row — name when present, else code. */
function getPrimaryLabel(option: RandomRewardOption): string {
  return nameOrCode(option)
}

/** Initial query params for the random-reward-template picker keyed by filter. */
function buildInitialParams(filter: RandomRewardPickerFilter): RandomRewardPickerParams {
  return {
    ...buildInitialPickerParams('name'),
    active: filter.active,
  }
}

const PICKER_CONFIG: CatalogPickerConfig<
  RandomRewardOption,
  RandomRewardSortColumn,
  RandomRewardPickerParams,
  RandomRewardPickerFilter
> = {
  initialParams: buildInitialParams,
  title: 'Select random reward template',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'template',
  nounPlural: 'templates',
  searchPlaceholder: 'Search id, code, name, display name…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available random reward templates',
  selectedAriaLabel: 'Selected random reward templates',
  singleMode: 'replace',
  showCapacityCopy: true,
}

/** Render booleans the way prod Retool boolean table columns read to users. */
function boolLabel(value: boolean): string {
  return value ? 'Yes' : 'No'
}

/**
 * <RandomRewardPicker> — pop-up-modal random-reward-template selector with
 * search, sort, pagination, and a two-pane Selected / Available layout.
 * Thin adapter over the generic `PickerShell` foundation; all picker
 * plumbing (state machine, search-button commit, hydrate-on-open) lives in
 * `@/backoffice/retool/shared/pickers/common`.
 */
export const RandomRewardPicker: FC<RandomRewardPickerProps> = ({
  filter,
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
    <CatalogPicker<RandomRewardOption, RandomRewardSortColumn, RandomRewardPickerParams, RandomRewardPickerFilter>
      config={PICKER_CONFIG}
      max={max}
      value={value}
      onChange={onChange}
      filter={filter}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      data-testid={testId}
    />
  )
}
