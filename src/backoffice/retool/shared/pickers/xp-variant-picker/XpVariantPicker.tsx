import { type FC } from 'react'
import {
  buildInitialPickerParams,
  CatalogPicker,
  Highlighted,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  XpVariantOption,
  XpVariantPickerBridge,
  XpVariantPickerFilter,
  XpVariantPickerParams,
  XpVariantSortColumn,
} from './types'

/** Public API of the reusable <XpVariantPicker>. `max` caps the number of
 *  variants that can be staged at once; pass `1` for the common
 *  single-select case (one variant per XP reward / per quest progress
 *  event). `value` / `onChange` are array-shaped in all modes so the
 *  component can expand to multi-select in place without a v2. */
export interface XpVariantPickerProps {
  filter: XpVariantPickerFilter
  bridge: XpVariantPickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

/** Pick the human-readable label for an XP-variant — display, name, then code. */
function pickPrimaryLabel(option: XpVariantOption): string {
  if (option.displayName.length > 0) return option.displayName
  if (option.name.length > 0) return option.name
  return option.code
}

const COLUMNS: readonly ColumnDef<XpVariantOption, XpVariantSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  { key: 'code', label: 'Code', className: pickerStyles.colCode },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'displayName',
    label: 'Display name',
    className: `${pickerStyles.colDisplayName} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.displayName.length > 0 ? <Highlighted text={row.displayName} q={q} /> : '—'),
  },
  {
    key: 'abbreviation',
    label: 'Abbr',
    className: `${pickerStyles.colAbbreviation} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.abbreviation.length > 0 ? <Highlighted text={row.abbreviation} q={q} /> : '—'),
  },
]

/** Title for the XP-variant picker empty state, varying by search activity. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No variants match your search.' : 'No variants found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, name, display name, or abbreviation.'
    : 'There are no XP variants in the current filter.'
}

/** Build the meta-line under an XP variant's primary label (abbr · code · id). */
function getMetaLine(option: XpVariantOption): string {
  return [option.abbreviation, option.code, `#${option.id}`].filter((s) => s.length > 0 && s !== '#').join(' · ')
}

/** Initial query params for the XP-variant picker keyed by the active filter. */
function buildInitialParams(filter: XpVariantPickerFilter): XpVariantPickerParams {
  return {
    ...buildInitialPickerParams('name'),
    active: filter.active,
  }
}

const PICKER_CONFIG: CatalogPickerConfig<
  XpVariantOption,
  XpVariantSortColumn,
  XpVariantPickerParams,
  XpVariantPickerFilter
> = {
  initialParams: buildInitialParams,
  title: 'Select XP variant',
  columns: COLUMNS,
  getPrimaryLabel: pickPrimaryLabel,
  getMetaLine,
  getSummaryLabel: pickPrimaryLabel,
  nounSingular: 'variant',
  nounPlural: 'variants',
  searchPlaceholder: 'Search id, code, name, display name, abbreviation…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available XP variants',
  selectedAriaLabel: 'Selected XP variants',
  singleMode: 'replace',
  showCapacityCopy: true,
}

/**
 * <XpVariantPicker> — pop-up-modal XP-variant selector with search, sort,
 * pagination, and a two-pane Selected / Available layout. Thin adapter
 * over the generic `CatalogPicker` foundation; all picker plumbing
 * (state machine, search-button commit, hydrate-on-open) lives in
 * `@/backoffice/retool/shared/pickers/common`.
 */
export const XpVariantPicker: FC<XpVariantPickerProps> = ({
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
    <CatalogPicker<XpVariantOption, XpVariantSortColumn, XpVariantPickerParams, XpVariantPickerFilter>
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
