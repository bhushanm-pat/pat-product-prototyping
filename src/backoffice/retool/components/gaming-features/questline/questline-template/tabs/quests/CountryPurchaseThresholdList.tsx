/**
 * CountryPurchaseThresholdList — per-currency purchase threshold rows for
 * PURCHASE / PURCHASE_COUNT quest events. Mirrors prod
 * QLQuestsFormQuestContainer.rsx `countryPurchaseThresholds` UI (currency
 * dropdown + min-amount input + add/remove buttons).
 */

import { type FC, useMemo } from 'react'
import { InlineTableEditor, Input, Select, type InlineTableColumn } from '@/backoffice/retool/shared/ui'
import type { CountryPurchaseThreshold } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'

/** Prod QLQuestsFormPurchaseCurrencyDropdown exposes only these currencies.
 *  The base purchaseCurrency field already covers USD; additional thresholds
 *  let operators set per-country minimums in other currencies. */
const CURRENCY_OPTIONS = [
  { value: 'CAD', label: 'CAD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
  { value: 'AUD', label: 'AUD' },
  { value: 'NZD', label: 'NZD' },
]

/** Props for CountryPurchaseThresholdList. */
export interface CountryPurchaseThresholdListProps {
  thresholds: readonly CountryPurchaseThreshold[]
  onChange: (next: CountryPurchaseThreshold[]) => void
  slug: string
}

/** Columns for the inline threshold table. */
const THRESHOLD_COLUMNS: readonly InlineTableColumn<CountryPurchaseThreshold>[] = [
  {
    key: 'currency',
    header: 'Currency',
    colWidth: '8rem',
    render: (row, _i, onPatch) => (
      <Select
        data-testid={`threshold-currency-${String(_i)}`}
        value={row.currency}
        options={CURRENCY_OPTIONS}
        placeholder='Select'
        onChange={(e) => onPatch({ currency: e.target.value })}
      />
    ),
  },
  {
    key: 'minAmount',
    header: 'Min amount',
    colWidth: '10rem',
    render: (row, _i, onPatch) => (
      <Input
        data-testid={`threshold-amount-${String(_i)}`}
        type='text'
        inputMode='decimal'
        value={row.minAmount}
        placeholder='0.00'
        onChange={(e) => onPatch({ minAmount: e.target.value })}
      />
    ),
  },
]

/** Inline-editable list of per-currency purchase thresholds for a quest.
 *  Visible only when progressEvent is PURCHASE or PURCHASE_COUNT. */
export const CountryPurchaseThresholdList: FC<CountryPurchaseThresholdListProps> = ({ thresholds, onChange, slug }) => {
  const mutableRows = useMemo(() => thresholds.map((t) => ({ ...t })), [thresholds])
  return (
    <InlineTableEditor<CountryPurchaseThreshold>
      data-testid={`${slug}-thresholds`}
      columns={THRESHOLD_COLUMNS}
      rows={mutableRows}
      title='Country purchase thresholds'
      hint='Per-currency minimum purchase amounts. The base currency/amount is merged on save.'
      addLabel='Add threshold'
      emptyLabel='No country-specific thresholds.'
      max={20}
      numbered={false}
      onAdd={() => onChange([...mutableRows, { currency: '', minAmount: '1.00' }])}
      onRemove={(i) => onChange(mutableRows.filter((_, idx) => idx !== i))}
      onPatch={(i, patch) => onChange(mutableRows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))}
      rowKey={(_row, i) => i}
    />
  )
}
