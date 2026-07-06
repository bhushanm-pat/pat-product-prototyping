import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RedemptionQueuesPage } from '@/backoffice/components/pages/payment/RedemptionQueuesPage'

describe('RedemptionQueuesPage', () => {
  it('renders the selected queue view and manual-only controls', () => {
    const { rerender } = render(<RedemptionQueuesPage view='ManualConfirmRedemptionView' />)

    expect(screen.getByRole('heading', { name: 'Manual Confirm Queue' })).toBeInTheDocument()
    expect(screen.getByText('Redemptions requiring manual confirmation before processing')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bulk Approve' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Manual' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Comments' })).toBeInTheDocument()

    rerender(<RedemptionQueuesPage view='PaymentRedemptionView' />)

    expect(screen.getByRole('heading', { name: 'Payment Redemption Queue' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bulk Approve' })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Manual' })).not.toBeInTheDocument()
  })

  it('filters queue rows by account and clears the shared filter state', () => {
    render(<RedemptionQueuesPage view='RiskRedemptionView' />)

    expect(screen.getByRole('heading', { name: 'Risk Redemption Queue' })).toBeInTheDocument()
    expect(screen.getByText('John Smith')).toBeInTheDocument()
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('Account ID...'), { target: { value: 'acc_12346' } })

    expect(screen.queryByText('John Smith')).not.toBeInTheDocument()
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(screen.getByText('John Smith')).toBeInTheDocument()
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
  })
})
