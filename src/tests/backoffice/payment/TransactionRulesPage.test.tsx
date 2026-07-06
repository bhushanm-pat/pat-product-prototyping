import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TransactionRulesPage } from '@/backoffice/components/pages/payment/TransactionRulesPage'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'

const transactionLimitFilterIndex = {
  limitType: 0,
} as const

const redeemPolicyFilterIndex = {
  provider: 0,
} as const

type TransactionLimitFilterKey = keyof typeof transactionLimitFilterIndex
type RedeemPolicyFilterKey = keyof typeof redeemPolicyFilterIndex

const selectFilterOption = (index: number, option: string) => {
  const combobox = screen.getAllByRole('combobox')[index]

  if (combobox === undefined) {
    throw new Error(`Unable to find filter at index ${String(index)}`)
  }

  fireEvent.click(combobox)
  fireEvent.click(screen.getByRole('option', { name: option }))
}

const selectTransactionLimitFilterOption = (filter: TransactionLimitFilterKey, option: string) => {
  selectFilterOption(transactionLimitFilterIndex[filter], option)
}

const selectRedeemPolicyFilterOption = (filter: RedeemPolicyFilterKey, option: string) => {
  selectFilterOption(redeemPolicyFilterIndex[filter], option)
}

const getActionButton = (name: string) => {
  const buttons = screen.getAllByRole('button', { name })
  const button = buttons[buttons.length - 1]

  if (button === undefined) {
    throw new Error(`Unable to find action button: ${name}`)
  }

  return button
}

describe('TransactionRulesPage', () => {
  it('renders transaction limits, filters by limit type, and clears the filter', () => {
    render(<TransactionRulesPage view='TransactionLimitsView' />)

    expect(screen.getByRole('heading', { name: 'Transaction Limits' })).toBeInTheDocument()
    expect(screen.getByText('Configure transaction amount limits by type and period')).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '500' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2,000' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '10,000' })).toBeInTheDocument()

    selectTransactionLimitFilterOption('limitType', 'Daily')

    expect(screen.queryByRole('cell', { name: '500' })).not.toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2,000' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: '10,000' })).not.toBeInTheDocument()

    fireEvent.click(getActionButton('Clear'))

    expect(screen.getByRole('cell', { name: '500' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2,000' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '10,000' })).toBeInTheDocument()
  })

  it('renders redeem policy, filters by provider, and clears the filter', () => {
    render(<TransactionRulesPage view='RedeemPolicyView' />)

    expect(screen.getByRole('heading', { name: 'Redeem Policy' })).toBeInTheDocument()
    expect(screen.getByText('Configure maximum redemption amounts by provider')).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'trustly' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'paypal' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'skrill' })).toBeInTheDocument()

    selectRedeemPolicyFilterOption('provider', 'PayPal')

    expect(screen.queryByRole('cell', { name: 'trustly' })).not.toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'paypal' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: 'skrill' })).not.toBeInTheDocument()

    fireEvent.click(getActionButton('Clear'))

    expect(screen.getByRole('cell', { name: 'trustly' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'paypal' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'skrill' })).toBeInTheDocument()
  })

  it('filters currency rates by search', () => {
    render(<TransactionRulesPage view='CurrencyRateView' />)

    expect(screen.getByRole('heading', { name: 'Currency Rates' })).toBeInTheDocument()
    expect(screen.getByText('Configure currency exchange rates')).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'USD' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'GBP' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'EUR' })).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('Search currency code...'), { target: { value: 'gb' } })

    expect(screen.queryByRole('cell', { name: 'USD' })).not.toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'GBP' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: 'EUR' })).not.toBeInTheDocument()
  })

  it('falls back to transaction limits for unknown views', () => {
    render(<TransactionRulesPage view={'UnknownTransactionRulesView' as PaymentFeatureView} />)

    expect(screen.getByRole('heading', { name: 'Transaction Limits' })).toBeInTheDocument()
    expect(screen.getByText('Configure transaction amount limits by type and period')).toBeInTheDocument()
  })
})
