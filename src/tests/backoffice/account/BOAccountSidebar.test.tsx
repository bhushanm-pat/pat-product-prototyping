import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BOAccountSidebar } from '@/backoffice/components/layout/BOAccountSidebar'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'

describe('BOAccountSidebar', () => {
  beforeEach(() => {
    useBoAccountNavigationStore.getState().reset()
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=gaming&bov=tournamentinstances&bop=RiskRedemptionView&lp=features&rp=chainoffer&r=/game/sweet-bonanza&w=414&vm=mobile',
    )
  })

  it('syncs Account sidebar selections into canonical account URLs', () => {
    render(<BOAccountSidebar />)

    fireEvent.click(screen.getByRole('button', { name: 'Creator' }))

    const params = new URLSearchParams(window.location.search)
    expect(useBoAccountNavigationStore.getState().activeTab).toBe('Creator')
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('creator')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
    expect(params.get('bov')).toBeNull()
    expect(params.get('bop')).toBeNull()
    expect(params.get('lp')).toBeNull()
    expect(params.get('rp')).toBeNull()
    expect(params.get('r')).toBeNull()
  })

  it('filters Account Backoffice navigation and clears unmatched searches', () => {
    render(<BOAccountSidebar />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Account Backoffice navigation' }), {
      target: { value: 'creator' },
    })

    expect(screen.getByRole('button', { name: 'Creator' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Details' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Creator' }))

    expect(useBoAccountNavigationStore.getState().activeTab).toBe('Creator')
    expect(new URLSearchParams(window.location.search).get('boat')).toBe('creator')

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Account Backoffice navigation' }), {
      target: { value: 'missing tab' },
    })

    expect(screen.getByTestId('boaccount-sidebar-empty')).toHaveTextContent('No Account views match this search.')

    fireEvent.click(screen.getByRole('button', { name: 'Clear Account Backoffice navigation search' }))

    expect(screen.getByRole('button', { name: 'General Info' })).toBeInTheDocument()
    expect(screen.queryByTestId('boaccount-sidebar-empty')).not.toBeInTheDocument()
  })

  it('scrolls a restored active standalone account tab into sight', async () => {
    const scrollIntoView = vi.fn()
    const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    useBoAccountNavigationStore.getState().setActiveTab('Creator')

    try {
      render(<BOAccountSidebar />)

      expect(screen.getByRole('button', { name: 'Creator' })).toHaveAttribute('data-active', 'true')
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
