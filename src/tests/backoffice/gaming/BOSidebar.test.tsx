import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BOSidebar } from '@/backoffice/components/layout/BOSidebar'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'

describe('BOSidebar', () => {
  beforeEach(() => {
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
  })

  it('filters Gaming Backoffice navigation and opens matched groups', () => {
    window.history.replaceState(
      null,
      '',
      '/?m=bo&boc=gaming&bov=chainofferstemplates&bop=RiskRedemptionView&lp=features&rp=chainoffer&r=/game/sweet-bonanza&w=414&vm=mobile',
    )

    render(<BOSidebar />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Gaming Backoffice navigation' }), {
      target: { value: 'tournament' },
    })

    expect(screen.getByRole('button', { name: 'Tournaments' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Templates' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Instances' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Random Rewards' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Instances' }))

    const params = new URLSearchParams(window.location.search)
    expect(useBoNavigationStore.getState().activeView).toBe('TournamentInstancesView')
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('bo')
    expect(params.get('boc')).toBe('gaming')
    expect(params.get('bov')).toBe('tournamentinstances')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
    expect(params.get('bop')).toBeNull()
    expect(params.get('lp')).toBeNull()
    expect(params.get('rp')).toBeNull()
    expect(params.get('r')).toBeNull()
  })

  it('clears an unmatched Gaming Backoffice navigation search', () => {
    render(<BOSidebar />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Gaming Backoffice navigation' }), {
      target: { value: 'missing view' },
    })

    expect(screen.getByTestId('bogaming-sidebar-empty')).toHaveTextContent('No Backoffice views match this search.')
    expect(screen.queryByRole('button', { name: 'Random Rewards' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear Gaming Backoffice navigation search' }))

    expect(screen.getByRole('button', { name: 'Random Rewards' })).toBeInTheDocument()
    expect(screen.queryByTestId('bogaming-sidebar-empty')).not.toBeInTheDocument()
  })

  it('scrolls a restored active grouped view into sight', async () => {
    const scrollIntoView = vi.fn()
    const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    useBoNavigationStore.setState({
      activeView: 'GamificationAudioView',
      expandedGroups: new Set(['gamification-suite']),
    })

    try {
      render(<BOSidebar />)

      expect(screen.getByRole('button', { name: 'Audio Events' })).toHaveAttribute('data-active', 'true')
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
