import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { PlayPaceCard } from '@/app/components/play-pace'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { usePlayPaceStore } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { renderWithProviders } from '@/tests/test-utils'

const T0 = new Date('2026-06-06T21:30:00').getTime()

function resetStores() {
  useBrandStore.setState({ activeBrandId: 'megabonanza' })
  useWalletStore.getState().reset()
  usePlayPaceStore.getState().reset()
}

describe('PlayPaceCard', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
    resetStores()
  })

  afterEach(() => {
    resetStores()
    vi.useRealTimers()
  })

  it('renders current-visit facts for target brands', () => {
    usePlayPaceStore.getState().recordRoute('megabonanza', '/home', T0)
    usePlayPaceStore.getState().recordRoute('megabonanza', '/game/wolf-gold', T0 + 60_000)
    usePlayPaceStore.getState().syncWallet('megabonanza', { gc: 10000, sc: 1000 }, T0)
    usePlayPaceStore.getState().syncWallet('megabonanza', { gc: 10500, sc: 997.5 }, T0 + 120_000)
    useWalletStore.getState().setGC(10500)
    useWalletStore.getState().setSC(997.5)

    renderWithProviders(<PlayPaceCard />)

    expect(screen.getByTestId('play-pace-card')).toBeInTheDocument()
    expect(screen.getByText('Current visit')).toBeInTheDocument()
    expect(screen.getByText('Games')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('+500')).toBeInTheDocument()
    expect(screen.getByText('-2.50')).toBeInTheDocument()
  })

  it('resets current brand baseline without mutating wallet balances', () => {
    usePlayPaceStore.getState().recordRoute('megabonanza', '/game/wolf-gold', T0)
    usePlayPaceStore.getState().syncWallet('megabonanza', { gc: 10000, sc: 1000 }, T0)
    usePlayPaceStore.getState().syncWallet('megabonanza', { gc: 10500, sc: 990 }, T0 + 1)
    useWalletStore.getState().setGC(10500)
    useWalletStore.getState().setSC(990)

    renderWithProviders(<PlayPaceCard />)

    fireEvent.click(screen.getByTestId('play-pace-reset'))

    expect(useWalletStore.getState()).toMatchObject({ gc: 10500, sc: 990 })
    expect(usePlayPaceStore.getState().sessionsByBrand.megabonanza).toMatchObject({
      gameCodes: [],
      walletBaseline: { gc: 10500, sc: 990 },
      walletCurrent: { gc: 10500, sc: 990 },
    })
    expect(screen.getByTestId('play-pace-stat-games')).toHaveTextContent('0')
    expect(screen.getByTestId('play-pace-stat-gc-change')).toHaveTextContent('0')
    expect(screen.getByTestId('play-pace-stat-sc-change')).toHaveTextContent('0.00')
  })

  it('fails closed on unsupported PlayFame brand', () => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
    usePlayPaceStore.getState().recordRoute('playfame', '/game/ignored', T0)

    renderWithProviders(<PlayPaceCard />)

    expect(screen.queryByTestId('play-pace-card')).not.toBeInTheDocument()
  })
})
