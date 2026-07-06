import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BOPaymentSidebar } from '@/backoffice/components/layout/BOPaymentSidebar'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'

describe('BOPaymentSidebar', () => {
  beforeEach(() => {
    useBoPaymentNavigationStore.getState().setActiveView('OfferTemplateView')
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=account&boat=creator&boag=Address&bov=tournamentinstances&lp=features&rp=chainoffer&r=/game/sweet-bonanza&w=414&vm=mobile',
    )
  })

  it('syncs Payment sidebar selections into canonical payment URLs', () => {
    render(<BOPaymentSidebar />)

    fireEvent.click(screen.getByRole('button', { name: 'Redemption Queues' }))
    fireEvent.click(screen.getByRole('button', { name: 'Risk Redemption Queue' }))

    const params = new URLSearchParams(window.location.search)
    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('payment')
    expect(params.get('bop')).toBe('RiskRedemptionView')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
    expect(params.get('boat')).toBeNull()
    expect(params.get('boag')).toBeNull()
    expect(params.get('bov')).toBeNull()
    expect(params.get('lp')).toBeNull()
    expect(params.get('rp')).toBeNull()
    expect(params.get('r')).toBeNull()
  })

  it('filters Payment Backoffice navigation and opens matched groups', () => {
    render(<BOPaymentSidebar />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Payment Backoffice navigation' }), {
      target: { value: 'risk' },
    })

    expect(screen.getByRole('button', { name: 'Redemption Queues' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Risk Redemption Queue' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Offer Templates' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Risk Redemption Queue' }))

    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RiskRedemptionView')
    expect(new URLSearchParams(window.location.search).get('bop')).toBe('RiskRedemptionView')
  })

  it('clears an unmatched Payment Backoffice navigation search', () => {
    render(<BOPaymentSidebar />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Payment Backoffice navigation' }), {
      target: { value: 'missing queue' },
    })

    expect(screen.getByTestId('bopayment-sidebar-empty')).toHaveTextContent('No Payment views match this search.')
    expect(screen.queryByRole('button', { name: 'Offer Templates' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear Payment Backoffice navigation search' }))

    expect(screen.getByRole('button', { name: 'Offer Templates' })).toBeInTheDocument()
    expect(screen.queryByTestId('bopayment-sidebar-empty')).not.toBeInTheDocument()
  })

  it('scrolls a restored active standalone payment view into sight', async () => {
    const scrollIntoView = vi.fn()
    const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    useBoPaymentNavigationStore.getState().setActiveView('PaymentEventsView')

    try {
      render(<BOPaymentSidebar />)

      expect(screen.getByRole('button', { name: 'Events' })).toHaveAttribute('data-active', 'true')
      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' })
      })
    } finally {
      if (originalScrollIntoViewDescriptor === undefined) {
        delete HTMLElement.prototype.scrollIntoView
      } else {
        Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoViewDescriptor)
      }
    }
  })
})
