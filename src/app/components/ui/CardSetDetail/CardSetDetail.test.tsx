import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { selectActiveAlbumForBrand, useAlbumStore, type Album, type AlbumSet } from '@/app/stores/albums/useAlbumStore'
import { getEffectiveStarValue, useCardSelectionStore } from '@/app/stores/cards/useCardSelectionStore'
import { nth } from '@/tests/setup'
import { claimAnimationDurationMs } from './CardSetDetail.model'
import { CardSetDetail } from './CardSetDetail'

vi.mock('@/app/providers')

function getActiveAlbum(brandId: 'playfame' | 'megabonanza'): Album {
  const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, brandId)
  if (!album) throw new Error(`Expected active album for ${brandId}`)
  return album
}

function renderDetail(album: Album, set: AlbumSet) {
  return render(<CardSetDetail album={album} set={set} isOpen onClose={vi.fn()} />)
}

function setOwnedCards(entries: Array<{ cardId: string; count: number; isNew?: boolean }>) {
  useAlbumStore.setState({
    ownedCards: new Map(entries.map(({ cardId, count, isNew = false }) => [cardId, { cardId, count, isNew }] as const)),
  })
}

describe('CardSetDetail', () => {
  beforeEach(() => {
    vi.useRealTimers()
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useAlbumStore.getState().reset()
    useCardSelectionStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
    useCardSelectionStore.getState().reset()
    useAlbumStore.getState().reset()
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  it('opening marks the set viewed and renders incomplete progress copy and counts', async () => {
    const album = getActiveAlbum('playfame')
    const set = nth(album.sets, 1)

    renderDetail(album, set)

    expect(screen.getByText('Complete set to win')).toBeInTheDocument()
    expect(screen.getByText('6/9')).toBeInTheDocument()
    await waitFor(() => {
      expect(useAlbumStore.getState().viewedSetTimestamps.has(set.id)).toBe(true)
    })
  })

  it('recycles selected duplicates after the confirmation timer and exits recycle mode', () => {
    vi.useFakeTimers()
    const album = getActiveAlbum('playfame')
    const set = nth(album.sets, 0)
    const firstDuplicateCard = nth(set.cards, 1)

    renderDetail(album, set)

    fireEvent.click(screen.getByTestId('card-set-detail-enter-recycle'))
    expect(screen.getByText('Select cards to recycle')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('card-set-detail-select-all'))
    const { selections } = useCardSelectionStore.getState()
    const selectedCards = Array.from(selections.values()).reduce((sum, selection) => sum + selection.count, 0)
    const expectedStars = Array.from(selections.values()).reduce(
      (sum, selection) => sum + selection.count * getEffectiveStarValue(selection.rarity, album.id),
      0,
    )
    const confirmRecycle = screen.getByTestId('card-set-detail-confirm-recycle')

    expect(selections.size).toBe(6)
    expect(selectedCards).toBe(9)
    expect(confirmRecycle).toHaveTextContent(`Recycle ${String(selectedCards)} Cards → ${String(expectedStars)}`)
    expect(useAlbumStore.getState().ownedCards.get(firstDuplicateCard.id)?.count).toBe(2)

    fireEvent.click(confirmRecycle)
    expect(useCardSelectionStore.getState().mode).toBe('recycle')

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(useCardSelectionStore.getState().mode).toBe('idle')
    expect(useCardSelectionStore.getState().selections.size).toBe(0)
    expect(useAlbumStore.getState().stars).toBe(expectedStars)
    expect(useAlbumStore.getState().ownedCards.get(firstDuplicateCard.id)?.count).toBe(1)
  })

  it('claims rewards after the reward animation timer and keeps the claimed state disabled', () => {
    vi.useFakeTimers()
    const album = getActiveAlbum('playfame')
    const set = nth(album.sets, 0)

    renderDetail(album, set)

    const claimButton = screen.getByRole('button', { name: 'CLAIM REWARDS' })
    fireEvent.click(claimButton)

    expect(claimButton).toBeDisabled()
    expect(useAlbumStore.getState().claimedSets.has(set.id)).toBe(false)

    act(() => {
      vi.advanceTimersByTime(claimAnimationDurationMs(set.rewards.length))
    })

    expect(useAlbumStore.getState().claimedSets.has(set.id)).toBe(true)
    const claimedButton = screen.getByRole('button', { name: 'REWARDS CLAIMED' })
    expect(claimedButton).toBeDisabled()
    expect(screen.getAllByLabelText('Claimed')).toHaveLength(set.rewards.length)
  })

  it('lets a MegaBonanza Frontier wild card redeem a missing card', () => {
    useBrandStore.setState({ activeBrandId: 'megabonanza' })
    const album = getActiveAlbum('megabonanza')
    const set = nth(album.sets, 1)
    const missingCard = nth(set.cards, 8)
    setOwnedCards(set.cards.slice(0, 8).map((card) => ({ cardId: card.id, count: 1 })))
    useAlbumStore.setState({ wildCards: 1 })

    renderDetail(album, set)

    expect(screen.getByTestId('set-detail-wild-hint')).toHaveTextContent('Wild Horseshoe ready — pick a missing card')
    expect(screen.getByTestId('wild-cell-badge')).toBeInTheDocument()

    expect(screen.getByAltText(missingCard.name)).toBeInTheDocument()
    const missingCell = nth(screen.getAllByTestId('album-card-cell-click'), 8)
    fireEvent.click(missingCell)
    fireEvent.click(screen.getByTestId('wild-use-button'))

    expect(screen.getByTestId('wild-redeem-confirm')).toHaveTextContent(missingCard.name)
    fireEvent.click(screen.getByTestId('wild-redeem-do'))

    expect(useAlbumStore.getState().wildCards).toBe(0)
    expect(useAlbumStore.getState().ownedCards.get(missingCard.id)).toEqual({
      cardId: missingCard.id,
      count: 1,
      isNew: true,
    })
  })
})
