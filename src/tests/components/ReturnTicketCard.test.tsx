import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { ReturnTicketCard } from '@/app/components/return-ticket'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { useFavoriteGamesStore } from '@/app/stores/features/useFavoriteGamesStore'
import { useLastGameReentryStore } from '@/app/stores/features/useLastGameReentryStore'
import { useReturnTicketStore } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { renderWithProviders } from '@/tests/test-utils'

const T0 = new Date('2026-06-06T21:30:00').getTime()

function resetStores() {
  localStorage.clear()
  useBrandStore.setState({ activeBrandId: 'megabonanza' })
  useUIStore.getState().closeDialog('dailyBonus')
  useDailyBonusStore.getState().reset()
  useFavoriteGamesStore.getState().reset()
  useLastGameReentryStore.getState().reset()
  useReturnTicketStore.getState().reset()
  useStyleSeriesStore.getState().reset()
}

describe('ReturnTicketCard', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
    resetStores()
  })

  afterEach(() => {
    resetStores()
    vi.useRealTimers()
  })

  it('plans a daily bonus ticket, readies it honestly, and opens the existing daily bonus dialog', () => {
    renderWithProviders(<ReturnTicketCard />)

    fireEvent.click(screen.getByTestId('return-ticket-option-daily-bonus'))

    expect(screen.getByText('Next visit is set')).toBeInTheDocument()
    expect(screen.getByText('Ready next visit')).toBeInTheDocument()

    act(() => {
      useReturnTicketStore.getState().setTicketDueAt('megabonanza', T0 - 1)
    })

    expect(screen.getByText('Return ticket ready')).toBeInTheDocument()
    expect(screen.getByTestId('return-ticket-ready-cta')).toHaveTextContent('Claim bonus')

    fireEvent.click(screen.getByTestId('return-ticket-ready-cta'))

    expect(useUIStore.getState().dialogs.dailyBonus).toBe(true)
    expect(useReturnTicketStore.getState().ticketsByBrand.megabonanza?.fulfilledAt).toBe(T0)
  })

  it('repairs a ready ticket when selected destination is no longer eligible', () => {
    useStyleSeriesStore.getState().setQualified('megabonanza', false)
    useReturnTicketStore.getState().planTicket('megabonanza', 'style-series', 'Style Series', T0 - 86_400_000)
    useReturnTicketStore.getState().setTicketDueAt('megabonanza', T0 - 1)

    renderWithProviders(<ReturnTicketCard />)

    expect(screen.getByText('Pick a new ticket')).toBeInTheDocument()
    expect(screen.queryByTestId('return-ticket-ready-cta')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('return-ticket-repair'))

    expect(screen.getByTestId('return-ticket-option-daily-bonus')).toBeInTheDocument()
  })

  it('fails closed on unsupported PlayFame brand', () => {
    useBrandStore.setState({ activeBrandId: 'playfame' })

    renderWithProviders(<ReturnTicketCard />)

    expect(screen.queryByTestId('return-ticket-card')).not.toBeInTheDocument()
  })
})
