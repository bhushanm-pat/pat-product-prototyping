import { useMemo, useState } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge } from '@/backoffice/components/ui'
import { MOCK_TRANSACTION_LIMITS, MOCK_REDEEM_POLICIES, MOCK_CURRENCY_RATES } from '@/backoffice/data'
import {
  DEFAULT_LIMIT_FILTERS,
  DEFAULT_POLICY_FILTERS,
  filterCurrencyRates,
  filterRedeemPolicies,
  filterTransactionLimits,
  getCurrencyRateRows,
  getRedeemPolicyRows,
  getTransactionLimitRows,
} from '@/backoffice/components/pages/payment/view-models/transactionRulesViewModel'

/**
 * Renders the transaction-limit configuration subview.
 *
 * @returns JSX for the transaction-limit filters and table.
 */
export function TransactionLimitsView() {
  const [filters, setFilters] = useState(DEFAULT_LIMIT_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_LIMIT_FILTERS)
  }

  const limitTypeOptions = [
    { value: 'per_transaction', label: 'Per Transaction' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'lifetime', label: 'Lifetime' },
  ]

  const transactionTypeOptions = [
    { value: 'purchase', label: 'Purchase' },
    { value: 'redemption', label: 'Redemption' },
    { value: 'both', label: 'Both' },
  ]

  const currencyOptions = [
    { value: 'USD', label: 'USD' },
    { value: 'SC', label: 'SC' },
    { value: 'CAD', label: 'CAD' },
    { value: 'GBP', label: 'GBP' },
  ]

  const activeOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'limitType', label: 'Limit Type', sortable: true, alignment: 'center' as const },
    { key: 'transactionType', label: 'Transaction Type', sortable: true, alignment: 'center' as const },
    { key: 'currency', label: 'Currency', sortable: true },
    { key: 'minAmount', label: 'Min Amount', sortable: true, alignment: 'right' as const },
    { key: 'maxAmount', label: 'Max Amount', sortable: true, alignment: 'right' as const },
    { key: 'vipLevel', label: 'VIP Level', sortable: true, alignment: 'center' as const },
    { key: 'countries', label: 'Countries', sortable: false },
    { key: 'active', label: 'Active', sortable: true, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => filterTransactionLimits(MOCK_TRANSACTION_LIMITS, filters), [filters])

  const data = getTransactionLimitRows(filteredData).map((limit) => ({
    id: limit.id,
    limitType: <ModelBadge key={`limit-${limit.id}`} badge={limit.limitType} />,
    transactionType: <ModelBadge key={`txn-${limit.id}`} badge={limit.transactionType} />,
    currency: limit.currency,
    minAmount: limit.minAmount,
    maxAmount: limit.maxAmount,
    vipLevel: limit.vipLevel,
    countries: limit.countries,
    active: <ModelBadge key={`active-${limit.id}`} badge={limit.active} />,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Transaction Limits</h2>
        <p className='text-sm text-bo-text-secondary'>Configure transaction amount limits by type and period</p>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Limit Type'
          value={filters.limitType}
          onChange={(v) => {
            setFilters({ ...filters, limitType: v })
          }}
          options={limitTypeOptions}
          placeholder='All Types'
        />
        <FilterSelect
          label='Transaction Type'
          value={filters.transactionType}
          onChange={(v) => {
            setFilters({ ...filters, transactionType: v })
          }}
          options={transactionTypeOptions}
          placeholder='All Types'
        />
        <FilterSelect
          label='Currency'
          value={filters.currency}
          onChange={(v) => {
            setFilters({ ...filters, currency: v })
          }}
          options={currencyOptions}
          placeholder='All Currencies'
        />
        <FilterSelect
          label='Active'
          value={filters.active}
          onChange={(v) => {
            setFilters({ ...filters, active: v })
          }}
          options={activeOptions}
          placeholder='All'
        />

        <ButtonGroup
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'solid' },
            { text: 'Add Limit', icon: 'plus', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}

/**
 * Renders the redeem-policy configuration subview.
 *
 * @returns JSX for the redeem-policy filters and table.
 */
export function RedeemPolicyView() {
  const [filters, setFilters] = useState(DEFAULT_POLICY_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_POLICY_FILTERS)
  }

  const providerOptions = [
    { value: 'trustly', label: 'Trustly' },
    { value: 'paypal', label: 'PayPal' },
    { value: 'skrill', label: 'Skrill' },
    { value: 'ach', label: 'ACH' },
  ]

  const currencyOptions = [
    { value: 'USD', label: 'USD' },
    { value: 'GBP', label: 'GBP' },
    { value: 'EUR', label: 'EUR' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'currency', label: 'Currency', sortable: true },
    { key: 'maxAmount', label: 'Max Amount', sortable: true, alignment: 'right' as const },
  ]

  const filteredData = useMemo(() => filterRedeemPolicies(MOCK_REDEEM_POLICIES, filters), [filters])

  const data = getRedeemPolicyRows(filteredData).map((policy) => ({
    id: policy.id,
    provider: policy.provider,
    currency: policy.currency,
    maxAmount: policy.maxAmount,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Redeem Policy</h2>
        <p className='text-sm text-bo-text-secondary'>Configure maximum redemption amounts by provider</p>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Provider'
          value={filters.provider}
          onChange={(v) => {
            setFilters({ ...filters, provider: v })
          }}
          options={providerOptions}
          placeholder='All Providers'
        />
        <FilterSelect
          label='Currency'
          value={filters.currency}
          onChange={(v) => {
            setFilters({ ...filters, currency: v })
          }}
          options={currencyOptions}
          placeholder='All Currencies'
        />

        <ButtonGroup
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'solid' },
            { text: 'Add Policy', icon: 'plus', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}

/**
 * Renders the currency-rate configuration subview.
 *
 * @returns JSX for the currency-rate search and table.
 */
export function CurrencyRateView() {
  const [search, setSearch] = useState('')

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'currencyCode', label: 'Currency Code', sortable: true },
    { key: 'rate', label: 'Rate (to USD)', sortable: true, alignment: 'right' as const },
    { key: 'equivalent', label: '$1 USD Equivalent', sortable: false, alignment: 'right' as const },
  ]

  const filteredData = useMemo(() => filterCurrencyRates(MOCK_CURRENCY_RATES, search), [search])

  const data = getCurrencyRateRows(filteredData).map((rate) => ({
    id: rate.id,
    currencyCode: rate.currencyCode,
    rate: rate.rate,
    equivalent: rate.equivalent,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Currency Rates</h2>
        <p className='text-sm text-bo-text-secondary'>Configure currency exchange rates</p>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <SearchForm value={search} onChange={setSearch} placeholder='Search currency code...' label='Currency' />

        <ButtonGroup
          buttons={[
            { text: 'Refresh Rates', icon: 'refresh', variant: 'outline' },
            { text: 'Add Currency', icon: 'plus', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
