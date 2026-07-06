import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProvidersPage } from '@/backoffice/components/pages/payment/ProvidersPage'

describe('ProvidersPage', () => {
  it('renders the selected payment-provider subview', () => {
    const { rerender } = render(<ProvidersPage view='RoutingRuleView' />)

    expect(screen.getByRole('heading', { name: 'Routing Rules' })).toBeInTheDocument()
    expect(screen.getByText('Configure payment routing rules and priorities')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Rule' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /priority/i })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Payment Providers' })).not.toBeInTheDocument()

    rerender(<ProvidersPage view='ProviderSecretView' />)

    expect(screen.getByRole('heading', { name: 'Secret Manager' })).toBeInTheDocument()
    expect(
      screen.getByText('Secrets are masked for security. Contact admin to view or modify values.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Secret' })).toBeInTheDocument()
  })

  it('filters provider rows by search and clears filters', () => {
    render(<ProvidersPage view='ProviderView' />)

    expect(screen.getByText('spreedly_stripe')).toBeInTheDocument()
    expect(screen.getByText('trustly_ach')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('Search code or name...'), { target: { value: 'trustly' } })

    expect(screen.queryByText('spreedly_stripe')).not.toBeInTheDocument()
    expect(screen.getByText('trustly_ach')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(screen.getByText('spreedly_stripe')).toBeInTheDocument()
    expect(screen.getByText('trustly_ach')).toBeInTheDocument()
  })
})
