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
  LoyaltySystemOption,
  LoyaltySystemPickerBridge,
  LoyaltySystemPickerFilter,
  LoyaltySystemPickerParams,
  LoyaltySystemSortColumn,
} from './types'

/** Public API of the reusable loyalty-system picker. */
export interface LoyaltySystemPickerProps {
  bridge: LoyaltySystemPickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const FILTER: LoyaltySystemPickerFilter = null

const COLUMNS: readonly ColumnDef<LoyaltySystemOption, LoyaltySystemSortColumn>[] = [
  {
    key: 'id',
    label: 'ID',
    className: `${pickerStyles.colId} ${pickerStyles.cellId}`,
  },
  {
    key: 'code',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'levelType',
    label: 'Level type',
    className: pickerStyles.cellSubdued,
  },
  {
    key: 'variantName',
    label: 'XP variant',
    className: `${pickerStyles.colDisplayName} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.variantName.length > 0 ? <Highlighted text={row.variantName} q={q} /> : '-'),
  },
]

/** Title for loyalty-system picker empty state. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No loyalty systems match your search.' : 'No loyalty systems found.'
}

/** Hint copy under loyalty-system picker empty state. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different id, code, name, level type, or XP variant.'
    : 'There are no assignable loyalty systems for this account.'
}

/** Build the meta-line under a loyalty-system label. */
function getMetaLine(option: LoyaltySystemOption): string {
  return compactMetaLine([option.levelType, option.variantName, option.code, `#${option.id}`], ' | ')
}

/** Primary label for a loyalty-system row. */
function getPrimaryLabel(option: LoyaltySystemOption): string {
  return nameOrCode(option)
}

const PICKER_CONFIG: CatalogPickerConfig<
  LoyaltySystemOption,
  LoyaltySystemSortColumn,
  LoyaltySystemPickerParams,
  LoyaltySystemPickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
  title: 'Select loyalty system',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'loyalty system',
  nounPlural: 'loyalty systems',
  searchPlaceholder: 'Search id, code, name, level type, XP variant...',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available loyalty systems',
  selectedAriaLabel: 'Selected loyalty system',
  singleMode: 'replace',
  singlePlaceholder: 'Select a loyalty system...',
  showCapacityCopy: true,
}

/** Assignable loyalty-system selector backed by the shared catalog picker. */
export const LoyaltySystemPicker: FC<LoyaltySystemPickerProps> = ({
  bridge,
  max,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => (
  <CatalogPicker<LoyaltySystemOption, LoyaltySystemSortColumn, LoyaltySystemPickerParams, LoyaltySystemPickerFilter>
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
