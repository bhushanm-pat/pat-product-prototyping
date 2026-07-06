import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { FIVE_STAR_HOLD_MS, FLIP_INTERVAL_MS, buildFlipSchedule } from '@/app/components/card-pack/flipSchedule'
import { selectActiveAlbumForBrand, useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'

function wildAlbum() {
  const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'megabonanza')
  if (!album) throw new Error('expected the MB frontier album in seed data')
  return album
}

/** Marks every card of the album owned (the completion precondition). */
function completeAlbum(albumId: string) {
  const { albums, ownedCards } = useAlbumStore.getState()
  const album = albums.find((a) => a.id === albumId)
  if (!album) throw new Error('unknown album')
  const newOwned = new Map(ownedCards)
  for (const set of album.sets) {
    for (const card of set.cards) {
      if (!newOwned.has(card.id)) newOwned.set(card.id, { cardId: card.id, count: 1, isNew: false })
    }
  }
  useAlbumStore.setState({ ownedCards: newOwned })
}

describe('claimAlbumRewards', () => {
  beforeEach(() => {
    useAlbumStore.getState().reset()
    useWalletStore.getState().reset()
    useFreeSpinsStore.getState().reset()
    useBrandStore.getState().setBrand('megabonanza')
  })
  afterEach(() => {
    useAlbumStore.getState().reset()
    useWalletStore.getState().reset()
    useFreeSpinsStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
  })

  it('pays the authored rewards once on a completed album', () => {
    const album = wildAlbum()
    completeAlbum(album.id)
    const gcBefore = useWalletStore.getState().gc
    const scBefore = useWalletStore.getState().sc

    expect(useAlbumStore.getState().claimAlbumRewards(album.id)).toBe(true)

    expect(useWalletStore.getState().gc).toBe(gcBefore + 250_000)
    expect(useWalletStore.getState().sc).toBe(scBefore + 25)
    const offer = useFreeSpinsStore.getState().currentOffer
    expect(offer?.id).toBe(`fs-album-${album.id}`)
    expect(offer?.spinsCount).toBe(120)
    expect(useAlbumStore.getState().claimedAlbums.has(album.id)).toBe(true)
  })

  it('double-claim returns false and pays nothing the second time', () => {
    const album = wildAlbum()
    completeAlbum(album.id)
    useAlbumStore.getState().claimAlbumRewards(album.id)
    const gcAfterFirst = useWalletStore.getState().gc

    expect(useAlbumStore.getState().claimAlbumRewards(album.id)).toBe(false)
    expect(useWalletStore.getState().gc).toBe(gcAfterFirst)
  })

  it('fails closed on incomplete albums and unknown ids', () => {
    const album = wildAlbum()
    const gcBefore = useWalletStore.getState().gc
    expect(useAlbumStore.getState().claimAlbumRewards(album.id)).toBe(false)
    expect(useAlbumStore.getState().claimAlbumRewards('album-nope')).toBe(false)
    expect(useWalletStore.getState().gc).toBe(gcBefore)
  })

  it('reset clears the claimed-album guard', () => {
    const album = wildAlbum()
    completeAlbum(album.id)
    useAlbumStore.getState().claimAlbumRewards(album.id)
    useAlbumStore.getState().reset()
    expect(useAlbumStore.getState().claimedAlbums.size).toBe(0)
  })
})

describe('buildFlipSchedule (5★ hold timing)', () => {
  it('inserts a hold before each 5★ card and shifts later flips', () => {
    const schedule = buildFlipSchedule([1, 5, 2], false)
    expect(schedule[0]).toEqual({ flipAt: 0, holdFrom: null })
    expect(schedule[1]).toEqual({ flipAt: FLIP_INTERVAL_MS + FIVE_STAR_HOLD_MS, holdFrom: FLIP_INTERVAL_MS })
    expect(schedule[2]).toEqual({
      flipAt: FLIP_INTERVAL_MS * 2 + FIVE_STAR_HOLD_MS,
      holdFrom: null,
    })
  })

  it('holds each of two 5★ cards independently', () => {
    const schedule = buildFlipSchedule([5, 5], false)
    expect(schedule[0]).toEqual({ flipAt: FIVE_STAR_HOLD_MS, holdFrom: 0 })
    expect(schedule[1]).toEqual({
      flipAt: FIVE_STAR_HOLD_MS * 2 + FLIP_INTERVAL_MS,
      holdFrom: FIVE_STAR_HOLD_MS + FLIP_INTERVAL_MS,
    })
  })

  it('adds zero extra wait under reduced motion', () => {
    const schedule = buildFlipSchedule([5, 5, 5], true)
    expect(schedule.map((e) => e.flipAt)).toEqual([0, FLIP_INTERVAL_MS, FLIP_INTERVAL_MS * 2])
    expect(schedule.every((e) => e.holdFrom === null)).toBe(true)
  })
})
