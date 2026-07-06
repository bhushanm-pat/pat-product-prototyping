import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { VAULT_PACK_CAP, VAULT_STAR_RATE } from '@/app/data/prototypes/frontierTrail'
import { selectActiveAlbumForBrand } from '@/app/stores/albums/albumSelectors'
import { useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

const PAST = Date.parse('2026-08-01') // after frontier endDate 2026-07-31

function frontierAlbum() {
  const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'megabonanza')
  if (!album) throw new Error('no frontier album')
  return album
}

function ownAllCards(albumId: string) {
  const s = useAlbumStore.getState()
  const album = s.albums.find((a) => a.id === albumId)
  if (!album) throw new Error('album missing')
  const owned = new Map(s.ownedCards)
  for (const set of album.sets) {
    for (const card of set.cards) {
      if (!owned.has(card.id)) owned.set(card.id, { cardId: card.id, count: 1, isNew: false })
    }
  }
  useAlbumStore.setState({ ownedCards: owned })
}

describe('closeOutSeason', () => {
  beforeEach(() => {
    useBrandStore.getState().setBrand('megabonanza')
    useAlbumStore.getState().reset()
    useCardPackStore.getState().reset()
    useWalletStore.getState().reset()
  })
  afterEach(() => {
    useAlbumStore.getState().reset()
    useCardPackStore.getState().reset()
    useWalletStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
  })

  it('does nothing before the end date', () => {
    const album = frontierAlbum()
    useAlbumStore.getState().closeOutSeason(album.id, Date.parse('2026-06-15'))
    expect(useAlbumStore.getState().closedSeasons.has(album.id)).toBe(false)
  })

  it('settles once: stars convert at the salvage rate, wild cards expire, second call is a no-op', () => {
    const album = frontierAlbum()
    useAlbumStore.setState({ stars: 95, wildCards: 1, wildCardsUsedThisSeason: 1 })

    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    const s = useAlbumStore.getState()
    expect(s.closedSeasons.has(album.id)).toBe(true)
    expect(s.stars).toBe(0)
    expect(s.wildCards).toBe(0)
    expect(s.vault).toEqual({ bankedPacks: 2, forSeason: album.season + 1, fromAlbumId: album.id })
    expect(s.recap?.starsConverted).toBe(2 * VAULT_STAR_RATE)
    expect(s.recap?.starsExpired).toBe(95 - 2 * VAULT_STAR_RATE)

    useAlbumStore.setState({ stars: 500 })
    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    expect(useAlbumStore.getState().stars).toBe(500) // untouched — already closed
  })

  it('caps the vault and reports overflow as expired', () => {
    const album = frontierAlbum()
    useAlbumStore.setState({ stars: VAULT_STAR_RATE * (VAULT_PACK_CAP + 3) })
    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    const s = useAlbumStore.getState()
    expect(s.vault?.bankedPacks).toBe(VAULT_PACK_CAP)
    expect(s.recap?.starsExpired).toBe(VAULT_STAR_RATE * 3)
  })

  it('auto-credits a completed unclaimed album exactly once (F1)', () => {
    const album = frontierAlbum()
    ownAllCards(album.id)
    const gcBefore = useWalletStore.getState().gc

    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    const gcAfter = useWalletStore.getState().gc
    expect(gcAfter).toBeGreaterThan(gcBefore)
    expect(useAlbumStore.getState().claimedAlbums.has(album.id)).toBe(true)
    expect(useAlbumStore.getState().recap?.autoCredited).toBe(true)
  })

  it('does not credit an incomplete album and reports no credit', () => {
    const album = frontierAlbum()
    useAlbumStore.setState({ stars: 10 })
    const gcBefore = useWalletStore.getState().gc
    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    expect(useWalletStore.getState().gc).toBe(gcBefore)
    expect(useAlbumStore.getState().recap?.autoCredited).toBe(false)
  })

  it('skips the recap for a zero-activity season', () => {
    const album = frontierAlbum()
    // Frontier has no seeded ownership only if INITIAL seed excludes it —
    // derive truth from state instead of assuming.
    const ownedInAlbum = album.sets
      .flatMap((set) => set.cards)
      .filter((c) => useAlbumStore.getState().ownedCards.has(c.id))
    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    if (ownedInAlbum.length === 0) {
      expect(useAlbumStore.getState().recap).toBeNull()
    } else {
      expect(useAlbumStore.getState().recap?.albumId).toBe(album.id)
    }
  })

  it('grantVaultIfDue queues banked packs only when a higher season is active, once', () => {
    const album = frontierAlbum()
    useAlbumStore.setState({ stars: VAULT_STAR_RATE * 2 })
    useAlbumStore.getState().closeOutSeason(album.id, PAST)
    expect(useAlbumStore.getState().vault?.bankedPacks).toBe(2)

    // Same season still active → no grant (queue stays at its seeded baseline)
    const baseline = useCardPackStore.getState().queue.length
    useAlbumStore.getState().grantVaultIfDue()
    expect(useAlbumStore.getState().vault?.bankedPacks).toBe(2)
    expect(useCardPackStore.getState().queue).toHaveLength(baseline)

    // Activate a next-season frontier album
    const s5 = { ...album, id: 'album-frontier-trail-s5', season: album.season + 1 }
    useAlbumStore.setState({
      albums: [
        ...useAlbumStore.getState().albums.map((a) => (a.id === album.id ? { ...a, status: 'expired' as const } : a)),
        s5,
      ],
    })
    useAlbumStore.getState().grantVaultIfDue()
    expect(useAlbumStore.getState().vault).toBeNull()
    expect(useCardPackStore.getState().queue).toHaveLength(baseline + 2)

    // Second grant attempt is a no-op
    useAlbumStore.getState().grantVaultIfDue()
    expect(useCardPackStore.getState().queue).toHaveLength(baseline + 2)
  })

  it('rejects wild card purchase after the season ended', () => {
    const album = frontierAlbum()
    useAlbumStore.setState({
      stars: 300,
      albums: useAlbumStore.getState().albums.map((a) => (a.id === album.id ? { ...a, endDate: '2026-01-01' } : a)),
    })
    expect(useAlbumStore.getState().purchaseWildCard()).toBe(false)
    expect(useAlbumStore.getState().stars).toBe(300)
  })
})
