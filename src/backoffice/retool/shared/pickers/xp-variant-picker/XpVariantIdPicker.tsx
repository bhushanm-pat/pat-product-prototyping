import { type FC } from 'react'
import {
  buildStaticInitialPickerParams,
  CatalogPicker,
  Highlighted,
  useHydrateMissingPickerCodes,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type {
  XpVariantIdOption,
  XpVariantIdPickerBridge,
  XpVariantIdPickerFilter,
  XpVariantIdPickerParams,
  XpVariantSortColumn,
} from './types'

/** Public API for id-keyed XP variant selection. */
export interface XpVariantIdPickerProps {
  bridge: XpVariantIdPickerBridge
  value: string | null
  onChange: (next: string | null) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

/** Pick the human-readable label for an XP variant. */
function pickPrimaryLabel(option: XpVariantIdOption): string {
  if (option.displayName.length > 0) return option.displayName
  if (option.name.length > 0) return option.name
  return option.variantCode
}

const FILTER: XpVariantIdPickerFilter = null

const COLUMNS: readonly ColumnDef<XpVariantIdOption, XpVariantSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  {
    key: 'code',
    label: 'Code',
    className: pickerStyles.colCode,
    render: (row, q) => <Highlighted text={row.variantCode} q={q} />,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'displayName',
    label: 'Display name',
    className: `${pickerStyles.colDisplayName} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.displayName.length > 0 ? <Highlighted text={row.displayName} q={q} /> : '-'),
  },
  {
    key: 'abbreviation',
    label: 'Abbr',
    className: `${pickerStyles.colAbbreviation} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.abbreviation.length > 0 ? <Highlighted text={row.abbreviation} q={q} /> : '-'),
  },
]

/** Title for the id-keyed XP-variant picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No variants match your search.' : 'No variants found.'
}

/** Hint copy under the empty title, suggesting search refinements. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, name, display name, or abbreviation.'
    : 'There are no XP variants in the current catalog.'
}

/** Build the meta-line under an XP variant's primary label. */
function getMetaLine(option: XpVariantIdOption): string {
  return [option.abbreviation, option.variantCode, `#${option.id}`].filter((part) => part.length > 0).join(' · ')
}

const PICKER_CONFIG: CatalogPickerConfig<
  XpVariantIdOption,
  XpVariantSortColumn,
  XpVariantIdPickerParams,
  XpVariantIdPickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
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
  selectedAriaLabel: 'Selected XP variant',
  singleMode: 'replace',
  singlePlaceholder: 'Select an XP variant…',
}

/** Id-keyed XP variant picker for `loyalty.system.variant_id` consumers. */
export const XpVariantIdPicker: FC<XpVariantIdPickerProps> = ({
  bridge,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  const selectedId = value !== null && value.length > 0 ? value : ''
  useHydrateMissingPickerCodes({
    enabled: selectedId.length > 0,
    triggerKey: selectedId,
    codes: selectedId.length > 0 ? [selectedId] : [],
    filter: FILTER,
    bridge,
  })

  return (
    <CatalogPicker<XpVariantIdOption, XpVariantSortColumn, XpVariantIdPickerParams, XpVariantIdPickerFilter>
      config={PICKER_CONFIG}
      max={1}
      value={selectedId.length > 0 ? [selectedId] : []}
      onChange={(next) => onChange(next[0] ?? null)}
      filter={FILTER}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      data-testid={testId}
    />
  )
}
