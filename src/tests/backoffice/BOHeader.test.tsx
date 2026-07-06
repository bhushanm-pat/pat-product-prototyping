import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { BOHeader } from '@/backoffice/components/layout/BOHeader'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'
import { useLayoutStore } from '@/stores/layoutStore'

describe('BOHeader', () => {
  beforeEach(() => {
    useLayoutStore.setState({ activeMode: 'bo', boCategory: 'account' })
    useBoAccountNavigationStore.getState().reset()
    useBoAccountNavigationStore.getState().setActiveTab('GeneralInfo')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Address')
    useBoPaymentNavigationStore.getState().setActiveView('RiskRedemptionView')
    useBoNavigationStore.getState().setActiveView('TournamentInstancesView')
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=account&boat=creator&boag=Address&bov=chainofferstemplates&bop=OfferTemplateView&lp=features&rp=chainoffer&r=/game/sweet-bonanza&w=414&vm=mobile',
    )
  })

  it('syncs category switches into canonical Backoffice URLs', () => {
    render(<BOHeader />)

    expect(screen.getByRole('navigation', { name: 'Backoffice categories' })).toHaveClass('min-w-0', 'overflow-x-auto')
    expect(screen.getByTestId('boheader-user-actions')).toHaveClass('shrink-0')
    expect(screen.getByTestId('boheader-category-gaming-features')).toHaveAccessibleName('Gaming Features')

    fireEvent.click(screen.getByRole('button', { name: 'Payment' }))

    let params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('payment')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('payment')
    expect(params.get('bop')).toBe('RiskRedemptionView')
    expect(params.get('boat')).toBeNull()
    expect(params.get('boag')).toBeNull()
    expect(params.get('bov')).toBeNull()
    expect(params.get('r')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Gaming Features' }))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('gaming-features')
    expect(params.get('boc')).toBe('gaming')
    expect(params.get('bov')).toBe('tournamentinstances')
    expect(params.get('bop')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Account' }))

    params = new URLSearchParams(window.location.search)
    expect(useLayoutStore.getState().boCategory).toBe('account')
    expect(params.get('boc')).toBe('account')
    expect(params.get('boat')).toBe('generalinfo')
    expect(params.get('boag')).toBe('Address')
    expect(params.get('bov')).toBeNull()
  })
})
