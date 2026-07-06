import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { nth } from '@/tests/setup'
import { useAlbumStore } from '../albums/useAlbumStore'
import type { AlbumSet } from '../albums/useAlbumStore'

/** Returns the active album's set at the given index, seeded as fully owned when requested. */
function getActiveSet(index: number, { complete }: { complete: boolean }): AlbumSet {
  const { albums, ownedCards } = useAlbumStore.getState()
  const active = albums.find((a) => a.status === 'active')!
  const albumSet = nth(active.sets, index)

  const newOwned = new Map(ownedCards)
  for (const card of albumSet.cards) {
    if (complete) {
      newOwned.set(card.id, { cardId: card.id, count: 1, isNew: false })
    } else {
      newOwned.delete(card.id)
    }
  }
  useAlbumStore.setState({ ownedCards: newOwned })
  return albumSet
}

describe('useAlbumStore — claimSetRewards crediting', () => {
  beforeEach(() => {
    useAlbumStore.getState().reset()
    useWalletStore.getState().setGC(0)
    useWalletStore.getState().setSC(0)
    useLoyaltyStore.getState().setXP(0)
    useFreeSpinsStore.getState().setOffer(null)
  })

  afterEach(() => {
    useAlbumStore.getState().reset()
    useFreeSpinsStore.getState().setOffer(null)
  })

  it('credits all declared rewards exactly once for a completed set', () => {
    // Active-album set index 3 declares the full generated pool:
    // 20K GC, 3 Free SC, 12 free spins, 200 XP (albumData.generateSetRewards).
    const albumSet = getActiveSet(3, { complete: true })
    expect(albumSet.rewards.map((r) => r.type)).toEqual(['gc', 'sc', 'free_spins', 'xp'])

    useAlbumStore.getState().claimSetRewards(albumSet.id)

    expect(useAlbumStore.getState().claimedSets.has(albumSet.id)).toBe(true)
    expect(useWalletStore.getState().gc).toBe(20_000)
    expect(useWalletStore.getState().sc).toBe(3)
    expect(useLoyaltyStore.getState().xp).toBe(200)
    const offer = useFreeSpinsStore.getState().currentOffer
    expect(offer?.id).toBe(`fs-set-${albumSet.id}`)
    expect(offer?.spinsCount).toBe(12)
  })

  it('does not credit again on a second claim of the same set', () => {
    const albumSet = getActiveSet(3, { complete: true })

    useAlbumStore.getState().claimSetRewards(albumSet.id)
    useAlbumStore.getState().claimSetRewards(albumSet.id)

    expect(useWalletStore.getState().gc).toBe(20_000)
    expect(useWalletStore.getState().sc).toBe(3)
    expect(useLoyaltyStore.getState().xp).toBe(200)
  })

  it('refuses to claim or credit an incomplete set', () => {
    const albumSet = getActiveSet(3, { complete: false })

    useAlbumStore.getState().claimSetRewards(albumSet.id)

    expect(useAlbumStore.getState().claimedSets.has(albumSet.id)).toBe(false)
    expect(useWalletStore.getState().gc).toBe(0)
    expect(useWalletStore.getState().sc).toBe(0)
    expect(useLoyaltyStore.getState().xp).toBe(0)
    expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
  })

  it('ignores unknown set ids', () => {
    useAlbumStore.getState().claimSetRewards('no-such-set')

    expect(useAlbumStore.getState().claimedSets.size).toBe(0)
    expect(useWalletStore.getState().gc).toBe(0)
  })
})
