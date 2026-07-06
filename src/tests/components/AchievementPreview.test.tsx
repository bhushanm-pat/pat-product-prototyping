import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { type BrandId, useBrandStore } from '@/app/brands'
import { AchievementPreview } from '@/app/components/achievements/AchievementPreview'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { usePlayPaceStore } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { useReturnTicketStore } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import { useLuckyDropStore } from '@/app/stores/offers/useLuckyDropStore'
import { usePlayerIdentityStore } from '@/app/stores/profile/usePlayerIdentityStore'
import { useAchievementStore } from '@/app/stores/features/prototypes/useAchievementStore'

function resetAchievementPreviewStores() {
  localStorage.clear()
  useBrandStore.setState({ activeBrandId: 'megabonanza' })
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
    sessionCrossings: [],
  })
}

function renderPreview(brandId: BrandId) {
  useBrandStore.setState({ activeBrandId: brandId })

  return render(
    <LazyMotion features={domAnimation}>
      <div data-app>
        <AchievementPreview brandId={brandId} />
      </div>
    </LazyMotion>,
  )
}

describe('AchievementPreview', () => {
  beforeEach(() => {
    resetAchievementPreviewStores()
  })

  it('renders top badges with MegaBonanza badge art', () => {
    renderPreview('megabonanza')

    expect(screen.getByTestId('achievement-preview')).toHaveTextContent('Top Badges')
    expect(screen.getByTestId('achievement-preview-item-collections.album-progress')).toHaveTextContent(
      'Frontier Collector',
    )
    expect(screen.getByTestId('achievement-preview-item-collections.pack-ready')).toHaveTextContent('Treasure Hoarder')
    expect(
      screen
        .getAllByTestId('achievement-badge-art')
        .some((image) => image.getAttribute('src')?.includes('badge-album-builder') === true),
    ).toBe(true)
  })

  it('opens the full collection panel without duplicating inline detail cards', () => {
    renderPreview('megabonanza')

    fireEvent.click(screen.getByRole('button', { name: /View all/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByTestId('achievement-full-panel')).toBeInTheDocument()
    expect(screen.getByTestId('achievement-panel-row-collections.pack-ready')).toHaveTextContent('Treasure Hoarder')
    expect(screen.getByTestId('achievement-panel-row-events.series-rank')).toHaveTextContent('Series Sharpshooter')
    expect(screen.queryByTestId('achievement-panel-row-collections.album-progress')).not.toBeInTheDocument()
    expect(screen.queryByTestId('achievement-preview-item-collections.album-progress')).not.toBeInTheDocument()
    expect(screen.queryByTestId('achievement-detail-panel')).not.toBeInTheDocument()
  })

  it('shows recent unlock notice copy', () => {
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

    renderPreview('megabonanza')

    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Achievement unlocked')
    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Series Sharpshooter')
    expect(screen.getByTestId('achievement-unlock-notice')).toHaveTextContent('Series badge')
  })

  it('returns nothing for unsupported brands', () => {
    renderPreview('playfame')

    expect(screen.queryByTestId('achievement-preview')).not.toBeInTheDocument()
  })
})
