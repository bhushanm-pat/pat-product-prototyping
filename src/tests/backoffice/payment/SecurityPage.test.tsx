import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SecurityPage } from '@/backoffice/components/pages/payment/SecurityPage'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'

const dynamicFilterIndex = {
  action: 0,
} as const

type DynamicFilterKey = keyof typeof dynamicFilterIndex

const selectDynamicFilterOption = (filter: DynamicFilterKey, option: string) => {
  const combobox = screen.getAllByRole('combobox')[dynamicFilterIndex[filter]]

  if (combobox === undefined) {
    throw new Error(`Unable to find dynamic 3DS filter: ${filter}`)
  }

  fireEvent.click(combobox)
  fireEvent.click(screen.getByRole('option', { name: option }))
}

const getActionButton = (name: string) => {
  const buttons = screen.getAllByRole('button', { name })
  const button = buttons[buttons.length - 1]

  if (button === undefined) {
    throw new Error(`Unable to find action button: ${name}`)
  }

  return button
}

describe('SecurityPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('renders Dynamic 3DS summary and table, then filters and clears the action filter', () => {
    render(<SecurityPage view='Dynamic3dsCheckView' />)

    expect(screen.getByRole('heading', { name: 'Dynamic 3DS Checks' })).toBeInTheDocument()
    expect(screen.getByText('Configure dynamic 3D Secure authentication rules')).toBeInTheDocument()
    expect(screen.getByText('Total Rules')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: '3DS Action' })).toBeInTheDocument()
    expect(screen.getByText('{"amount_gte": 100}')).toBeInTheDocument()
    expect(screen.getByText('{"fraud_score_gte": 50}')).toBeInTheDocument()
    expect(screen.getByText('None')).toBeInTheDocument()
    expect(screen.getByText('Showing 1-3 of 3')).toBeInTheDocument()

    selectDynamicFilterOption('action', 'Challenge')

    expect(screen.queryByText('{"amount_gte": 100}')).not.toBeInTheDocument()
    expect(screen.getByText('{"fraud_score_gte": 50}')).toBeInTheDocument()
    expect(screen.queryByText('None')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 1-1 of 1')).toBeInTheDocument()

    fireEvent.click(getActionButton('Clear'))

    expect(screen.getByText('{"amount_gte": 100}')).toBeInTheDocument()
    expect(screen.getByText('{"fraud_score_gte": 50}')).toBeInTheDocument()
    expect(screen.getByText('None')).toBeInTheDocument()
    expect(screen.getByText('Showing 1-3 of 3')).toBeInTheDocument()
  })

  it('updates Mass Update Account 3DS form state and submits the formatted alert', () => {
    const alertSpy = vi.fn()
    vi.stubGlobal('alert', alertSpy)

    render(<SecurityPage view='MassUpdateAccount3dsView' />)

    expect(screen.getByRole('heading', { name: 'Mass Update Account 3DS' })).toBeInTheDocument()
    expect(screen.getByText('Bulk enable or disable 3D Secure for multiple accounts')).toBeInTheDocument()

    const accountIds = screen.getByLabelText('Account IDs')

    expect(screen.getByText('0 account(s) entered')).toBeInTheDocument()

    fireEvent.change(accountIds, { target: { value: 'A100\n\nA200' } })

    expect(accountIds).toHaveValue('A100\n\nA200')
    expect(screen.getByText('2 account(s) entered')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(accountIds).toHaveValue('')
    expect(screen.getByText('0 account(s) entered')).toBeInTheDocument()

    fireEvent.change(accountIds, { target: { value: 'A100\nA200' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Disable 3DS' }))

    expect(screen.getByRole('radio', { name: 'Disable 3DS' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Disable 3DS for Accounts' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Disable 3DS for Accounts' }))

    expect(alertSpy).toHaveBeenCalledWith('3DS disabled for 2 accounts')
  })

  it('falls back to Dynamic 3DS for unknown views', () => {
    render(<SecurityPage view={'UnknownSecurityView' as PaymentFeatureView} />)

    expect(screen.getByRole('heading', { name: 'Dynamic 3DS Checks' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Mass Update Account 3DS' })).not.toBeInTheDocument()
  })
})
