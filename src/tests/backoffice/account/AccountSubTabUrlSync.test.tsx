import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AccountGeneralInfoPage } from '@/backoffice/components/pages/account/AccountGeneralInfoPage'
import { AccountIntegrationsPage } from '@/backoffice/components/pages/account/AccountIntegrationsPage'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'

describe('Account sub-tab URL sync', () => {
  beforeEach(() => {
    useBoAccountNavigationStore.getState().reset()
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=account&boat=creator&bov=tournamentinstances&bop=RiskRedemptionView&lp=features&rp=chainoffer&r=/game/sweet-bonanza&w=414&vm=mobile',
    )
  })

  it('syncs General Info sub-tabs into canonical account URLs', () => {
    render(<AccountGeneralInfoPage />)

    fireEvent.click(screen.getByRole('tab', { name: /Address/ }))

    const params = new URLSearchParams(window.location.search)
    expect(useBoAccountNavigationStore.getState().generalInfoSubTab).toBe('Address')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')
    expect(params.get('bov')).toBeNull()
    expect(params.get('bop')).toBeNull()
    expect(params.get('r')).toBeNull()
  })

  it('syncs Integrations sub-tabs into canonical account URLs', () => {
    useBoAccountNavigationStore.getState().setActiveTab('Integrations')

    render(<AccountIntegrationsPage />)

    fireEvent.click(screen.getByRole('tab', { name: /TrustPilot/ }))

    const params = new URLSearchParams(window.location.search)
    expect(useBoAccountNavigationStore.getState().integrationsSubTab).toBe('TrustPilot')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('integrations')
    expect(params.get('boai')).toBe('TrustPilot')
    expect(params.get('boag')).toBeNull()
    expect(params.get('bov')).toBeNull()
    expect(params.get('bop')).toBeNull()
  })

  it('scrolls a restored General Info sub-tab into the account sub-tab rail', async () => {
    const scrollIntoView = vi.fn()
    const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('LinkedAccounts')

    render(<AccountGeneralInfoPage />)

    expect(screen.getByRole('tablist', { name: 'General info sections' })).toHaveClass('overflow-x-auto')
    const linkedAccountsTab = screen.getByRole('tab', { name: 'Linked Accounts' })
    expect(linkedAccountsTab).toHaveAttribute('data-active', 'true')
    expect(linkedAccountsTab).toHaveTextContent('Linked')
    await waitFor(() => {
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'center' })
    })

    if (originalScrollIntoViewDescriptor === undefined) {
      delete HTMLElement.prototype.scrollIntoView
    } else {
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoViewDescriptor)
    }
  })
})
