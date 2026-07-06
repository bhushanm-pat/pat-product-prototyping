import { type FC } from 'react'
import {
  buildInitialPickerParams,
  CatalogPicker,
  Highlighted,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import { formatPrice } from './helpers'
import type { OfferOption, OfferPickerBridge, OfferPickerFilter, OfferPickerParams, OfferSortColumn } from './types'

/** Public API of the reusable <PurchaseOfferPicker>. `max` caps the number
 *  of offers that can be staged at once; pass `1` for the common
 *  single-select case (one offer per reward / map item / quest event /
 *  action target). `value` / `onChange` are array-shaped in all modes so
 *  the component can expand to multi-select in-place without a v2. */
export interface PurchaseOfferPickerProps {
  filter: OfferPickerFilter
  bridge: OfferPickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const COLUMNS: readonly ColumnDef<OfferOption, OfferSortColumn>[] = [
  {
    key: 'code',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
  },
  { key: 'title', label: 'Title', className: pickerStyles.colTitle },
  {
    key: 'type',
    label: 'Type',
    className: `${pickerStyles.colType} ${pickerStyles.cellSubdued}`,
  },
  {
    key: 'price',
    label: 'Price',
    className: `${pickerStyles.colPrice} ${pickerStyles.cellPrice}`,
    render: (row, q) => <Highlighted text={`$${formatPrice(row.price)}`} q={q} />,
  },
]

/** Title for the offer-picker empty state, varying by whether a search is active. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No offers match your search.' : 'No offers found.'
}

/** Hint copy under the empty title, suggesting search refinements or filter changes. */
function emptyHint(query: string): string {
  return query.length > 0 ? 'Try a different code or title.' : 'There are no offers in the current filter.'
}

/** Build the meta-line under an offer's primary label (code · type · price). */
function getMetaLine(option: OfferOption): string {
  const parts: string[] = [option.code]
  if (option.type.length > 0) parts.push(option.type)
  if (option.price.length > 0) parts.push(`$${formatPrice(option.price)}`)
  return parts.join(' · ')
}

/** Primary label for an offer row — its title field. */
function getPrimaryLabel(option: OfferOption): string {
  return option.title
}

/** Initial query params for the offer picker keyed by the active filter. */
function buildInitialParams(filter: OfferPickerFilter): OfferPickerParams {
  return {
    ...buildInitialPickerParams('title'),
    type: filter.type,
    active: filter.active,
  }
}

const PICKER_CONFIG: CatalogPickerConfig<OfferOption, OfferSortColumn, OfferPickerParams, OfferPickerFilter> = {
  initialParams: buildInitialParams,
  title: 'Select purchase offers',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'offer',
  nounPlural: 'offers',
  searchPlaceholder: 'Search code or title…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available offers',
  selectedAriaLabel: 'Selected offers',
  singlePlaceholder: 'Select an offer…',
  showCapacityCopy: true,
}

/**
 * <PurchaseOfferPicker> — pop-up-modal purchase-offer selector with search,
 * sort, pagination, and a two-pane Selected / Available layout. Thin
 * adapter over the generic `CatalogPicker` foundation; all picker plumbing
 * (state machine, search-button commit, hydrate-on-open, capacity copy)
 * lives in `@/backoffice/retool/shared/pickers/common`.
 */
export const PurchaseOfferPicker: FC<PurchaseOfferPickerProps> = ({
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
    <CatalogPicker<OfferOption, OfferSortColumn, OfferPickerParams, OfferPickerFilter>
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
