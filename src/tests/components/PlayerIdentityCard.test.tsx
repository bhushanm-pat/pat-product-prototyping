import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import { BrandProvider, useBrandStore } from '@/app/brands'
import { PlayerIdentityCard } from '@/app/components/profile-gamification'
import { useAchievementStore } from '@/app/stores/features/prototypes/useAchievementStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { usePlayPaceStore } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { useReturnTicketStore } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { usePlayerIdentityStore } from '@/app/stores/profile/usePlayerIdentityStore'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import { useLuckyDropStore } from '@/app/stores/offers/useLuckyDropStore'

function renderCard(brandId: 'megabonanza' | 'jackpota', presentation: 'standard' | 'badge-first' = 'standard') {
  useBrandStore.setState({ activeBrandId: brandId })
  return render(
    <MemoryRouter>
      <BrandProvider>
        <div data-app>
          <PlayerIdentityCard presentation={presentation} />
        </div>
      </BrandProvider>
    </MemoryRouter>,
  )
}

describe('PlayerIdentityCard', () => {
  beforeEach(() => {
    usePlayerIdentityStore.getState().reset()
    useAchievementStore.getState().reset()
    useCosmeticsStore.getState().reset()
    usePlayPaceStore.getState().reset()
    useReturnTicketStore.getState().reset()
    useUserAvatarStore.getState().resetAvatarState()
    useLuckyDropStore.getState().reset()
    useCardPackStore.setState({
      queue: [],
      activePack: null,
      phase: 'closed',
      showToast: false,
    })
  })

  it('renders MegaBonanza identity, card collections, and achievements entry points', () => {
    renderCard('megabonanza', 'badge-first')

    expect(screen.getByTestId('player-identity-card')).toBeInTheDocument()
    expect(screen.getByText('Mega Player')).toBeInTheDocument()
    expect(screen.getByLabelText('Profile progress summary')).toHaveTextContent('Album')
    expect(screen.queryByRole('button', { name: /Collections/i })).not.toBeInTheDocument()
    expect(screen.queryByText('Audio ready')).not.toBeInTheDocument()
    expect(screen.getByTestId('profile-frame-toggle')).toHaveTextContent('No frame equipped')
    expect(screen.getAllByTestId('series-framed-avatar')[0]).toHaveAttribute('data-frame', 'none')
    expect(screen.getByTestId('achievement-preview')).toBeInTheDocument()
    expect(screen.getByTestId('achievement-preview')).toHaveTextContent('Top Badges')
    expect(screen.getByTestId('achievement-preview')).toHaveTextContent('Frontier Collector')
  })

  it('opens a full achievement sheet without duplicating inline detail cards', () => {
    renderCard('megabonanza', 'badge-first')

    fireEvent.click(screen.getByRole('button', { name: /View all/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByTestId('achievement-full-panel')).toBeInTheDocument()
    expect(screen.queryByTestId('achievement-panel-row-collections.album-progress')).not.toBeInTheDocument()
    expect(screen.getByTestId('achievement-panel-row-events.series-rank')).toHaveTextContent('Series Sharpshooter')
    expect(screen.queryByTestId('achievement-detail-panel')).not.toBeInTheDocument()
  })

  it('shows durable achievement unlocks without contradictory zero-progress copy', () => {
    useAchievementStore.setState({
      unlockedByBrand: {
        megabonanza: {
          'events.series-rank': {
            unlockedAt: '2026-06-07T00:00:00.000Z',
            highestTier: 1,
          },
        },
      },
      rewardedByBrand: {},
      recentUnlocksByBrand: {
        megabonanza: ['events.series-rank'],
      },
    })

    renderCard('megabonanza', 'badge-first')

    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Achievement unlocked')
    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Series Sharpshooter')
    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Series badge')

    fireEvent.click(screen.getByRole('button', { name: /View all/i }))

    expect(screen.getByTestId('achievement-sheet')).toHaveTextContent('Series Sharpshooter')
    expect(screen.getByTestId('achievement-sheet')).toHaveTextContent('Earned')
    expect(screen.queryByText('0/3 milestones')).not.toBeInTheDocument()
  })

  it('renders MegaBonanza Lucky Strike badge art after a strike', () => {
    useLuckyDropStore.setState({ bestMultiplier: 3, strikeCount: 2 })

    renderCard('megabonanza', 'badge-first')

    expect(screen.getByTestId('achievement-preview-item-events.lucky-strike')).toHaveTextContent('Lucky Strike')
    expect(
      screen
        .getAllByTestId('achievement-badge-art')
        .some((image) => image.getAttribute('src')?.includes('badge-lucky-strike') === true),
    ).toBe(true)
  })

  it('connects Return Ticket and Play Pace facts into the achievement panel', () => {
    const now = new Date('2026-06-07T08:00:00.000Z').getTime()
    useReturnTicketStore.getState().planTicket('jackpota', 'daily-bonus', 'Claim daily bonus', now)
    useReturnTicketStore.getState().setTicketDueAt('jackpota', now - 1)
    useReturnTicketStore.getState().fulfillTicket('jackpota', now)
    usePlayPaceStore.getState().recordRoute('jackpota', '/game/wolf-gold', now)
    usePlayPaceStore.getState().recordRoute('jackpota', '/game/fire-stampede', now + 1)
    usePlayPaceStore.getState().recordRoute('jackpota', '/game/mega-moolah', now + 2)

    renderCard('jackpota')
    fireEvent.click(screen.getByRole('button', { name: /View all/i }))

    expect(screen.getByTestId('achievement-panel-row-habits.return-ticket')).toHaveTextContent('Comeback Rider')
    expect(screen.getByTestId('achievement-panel-row-habits.return-ticket')).toHaveTextContent('Ticket completed')
    expect(screen.getByTestId('achievement-panel-row-session.play-pace')).toHaveTextContent('Trailblazer')
    expect(screen.getByTestId('achievement-panel-row-session.play-pace')).toHaveTextContent('3 of 3 games')
  })

  it('saves a Jackpota nickname through the shared identity store', () => {
    renderCard('jackpota')

    fireEvent.click(screen.getByRole('button', { name: 'Edit nickname' }))
    fireEvent.change(screen.getByLabelText('Nickname'), { target: { value: 'JackpotPilot' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save nickname' }))

    expect(screen.getByText('JackpotPilot')).toBeInTheDocument()
    expect(usePlayerIdentityStore.getState().nicknamesByBrand.jackpota).toBe('JackpotPilot')
  })

  it('equips earned avatar frames through the existing frame picker', () => {
    useCosmeticsStore.getState().noteSeriesFacts('megabonanza', { bankedResult: true })

    renderCard('megabonanza', 'badge-first')

    expect(screen.getByTestId('profile-frame-toggle')).toHaveTextContent('1/3 unlocked')

    fireEvent.click(screen.getByTestId('profile-frame-toggle'))
    fireEvent.click(screen.getByTestId('series-frame-option-finisher'))

    expect(useCosmeticsStore.getState().equippedFrame).toBe('finisher')
    expect(screen.getAllByTestId('series-framed-avatar')[0]).toHaveAttribute('data-frame', 'finisher')
    expect(screen.getByTestId('profile-frame-toggle')).toHaveTextContent('Series Finisher')
  })
})
