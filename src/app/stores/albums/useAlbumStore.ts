/**
 * Album Store
 *
 * Manages the card collection album system: albums (seasons), sets, cards,
 * ownership state, and pack opening logic.
 *
 * Types are in ./albumTypes.ts, data/generators in ./albumData.ts.
 */

import { useMemo } from 'react'
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { useBrandStore } from '@/app/brands/brandStore'
import type { Album, OwnedCardEntry } from './albumTypes'
import { buildAlbums, seedOwnedCards } from './albumData'
import { createAlbumActions, type AlbumActions, type AlbumActionState } from './albumStoreActions'
import { selectActiveAlbumForBrand } from './albumSelectors'

export type {
  Album,
  AlbumCard,
  AlbumFont,
  AlbumReward,
  AlbumSet,
  AlbumStatus,
  DrawnCard,
  OwnedCardEntry,
  PackDrawConfig,
  RewardType,
} from './albumTypes'

/* ═══════════════════════════════════════════════════
   STORE
   ═══════════════════════════════════════════════════ */

type AlbumState = AlbumActionState
type AlbumStore = AlbumState & AlbumActions

const ALBUMS = buildAlbums()
const INITIAL_OWNED = seedOwnedCards(ALBUMS)
const ACTIVE_ALBUM_ID = ALBUMS.find((a) => a.status === 'active')?.id ?? ALBUMS[0]?.id ?? 'album-1'

export { selectActiveAlbumForBrand } from './albumSelectors'

/** Builds the seeded initial state. Called on store creation and by reset(). */
function createInitialAlbumState(): AlbumState {
  return {
    albums: ALBUMS,
    ownedCards: new Map(INITIAL_OWNED),
    stars: 0,
    wildCards: 0,
    wildCardsUsedThisSeason: 0,
    selectedAlbumId: ACTIVE_ALBUM_ID,
    selectedSetId: null,
    selectedSetAlbumId: null,
    viewedSetTimestamps: new Map(),
    claimedSets: new Set(),
    claimedAlbums: new Set(),
    closedSeasons: new Set(),
    vault: null,
    recap: null,
    recapSeen: new Set(),
  }
}

/**
 * Provides the use Album Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useAlbumStore = create<AlbumStore>((set, get) => ({
  ...createInitialAlbumState(),
  ...createAlbumActions(set, get, createInitialAlbumState),
}))

/* ═══════════════════════════════════════════════════
   SELECTOR HOOKS
   ═══════════════════════════════════════════════════ */

/**
 * Provides the use Albums store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useAlbums() {
  return useAlbumStore((s) => s.albums)
}

/**
 * Provides the use Active Album store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useActiveAlbum() {
  const brandId = useBrandStore((s) => s.activeBrandId)
  const albums = useAlbumStore((s) => s.albums)
  return useMemo(() => selectActiveAlbumForBrand(albums, brandId), [albums, brandId])
}

/**
 * Provides the use Selected Album store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useSelectedAlbum() {
  return useAlbumStore((s) => s.albums.find((a) => a.id === s.selectedAlbumId))
}

/**
 * Provides the use Past Albums store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function usePastAlbums() {
  return useAlbumStore(useShallow((s) => s.albums.filter((a) => a.status !== 'active')))
}

/**
 * Provides the use Set Progress store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useSetProgress(setId: string): { owned: number; total: number } {
  const ownedCards = useAlbumStore((s) => s.ownedCards)
  const albums = useAlbumStore((s) => s.albums)

  return useMemo(() => {
    for (const album of albums) {
      const albumSet = album.sets.find((st) => st.id === setId)
      if (albumSet) {
        const total = albumSet.cards.length
        let owned = 0
        for (const card of albumSet.cards) {
          if (ownedCards.has(card.id)) owned++
        }
        return { owned, total }
      }
    }
    return { owned: 0, total: 0 }
  }, [albums, ownedCards, setId])
}

/**
 * Provides the use Album Progress store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useAlbumProgress(albumId: string) {
  const ownedCards = useAlbumStore((s) => s.ownedCards)
  const album = useAlbumStore((s) => s.albums.find((a) => a.id === albumId))

  return useMemo(() => {
    if (!album) return { sets: [] as { setId: string; owned: number; total: number }[], totalOwned: 0, totalCards: 0 }

    let totalOwned = 0
    let totalCards = 0
    const sets = album.sets.map((st) => {
      const total = st.cards.length
      let owned = 0
      for (const card of st.cards) {
        if (ownedCards.has(card.id)) owned++
      }
      totalOwned += owned
      totalCards += total
      return { setId: st.id, owned, total }
    })

    return { sets, totalOwned, totalCards }
  }, [album, ownedCards])
}

/**
 * Provides the use Is Card New store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useIsCardNew(cardId: string): boolean {
  return useAlbumStore((s) => s.ownedCards.get(cardId)?.isNew ?? false)
}

/**
 * Provides the use New Card Count store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useNewCardCount(): number {
  const brandId = useBrandStore((s) => s.activeBrandId)
  return useAlbumStore((s) => {
    const active = selectActiveAlbumForBrand(s.albums, brandId)
    if (!active) return 0

    let count = 0
    for (const st of active.sets) {
      for (const card of st.cards) {
        if (s.ownedCards.get(card.id)?.isNew) count++
      }
    }
    return count
  })
}

/**
 * Provides the use Selected Set store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useSelectedSet() {
  return useAlbumStore(
    useShallow((s) => {
      if (!s.selectedSetId || !s.selectedSetAlbumId) return { album: undefined, set: undefined }
      const album = s.albums.find((a) => a.id === s.selectedSetAlbumId)
      const set = album?.sets.find((st) => st.id === s.selectedSetId)
      return { album, set }
    }),
  )
}

function findAlbumSetById(albums: Album[], setId: string): Album['sets'][number] | undefined {
  for (const album of albums) {
    const albumSet = album.sets.find((st) => st.id === setId)
    if (albumSet) return albumSet
  }

  return undefined
}

function getSetCardOwnership(albums: Album[], ownedCards: Map<string, OwnedCardEntry>, setId: string) {
  const albumSet = findAlbumSetById(albums, setId)
  if (!albumSet) return []

  return albumSet.cards.map((card) => {
    const entry = ownedCards.get(card.id)
    return {
      card,
      isOwned: !!entry,
      count: entry?.count ?? 0,
      isNew: entry?.isNew ?? false,
    }
  })
}

function hasNewCardsInSet(albums: Album[], ownedCards: Map<string, OwnedCardEntry>, setId: string): boolean {
  const albumSet = findAlbumSetById(albums, setId)
  return albumSet?.cards.some((card) => ownedCards.get(card.id)?.isNew) ?? false
}

/**
 * Provides the use Set Card Ownership store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useSetCardOwnership(setId: string) {
  const ownedCards = useAlbumStore((s) => s.ownedCards)
  const albums = useAlbumStore((s) => s.albums)

  return useMemo(() => {
    return getSetCardOwnership(albums, ownedCards, setId)
  }, [albums, ownedCards, setId])
}

/**
 * Provides the use Set Has New Cards store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useSetHasNewCards(setId: string): boolean {
  const ownedCards = useAlbumStore((s) => s.ownedCards)
  const viewedAt = useAlbumStore((s) => s.viewedSetTimestamps.get(setId))
  const albums = useAlbumStore((s) => s.albums)

  return useMemo(() => {
    if (viewedAt !== undefined) return false
    return hasNewCardsInSet(albums, ownedCards, setId)
  }, [albums, ownedCards, viewedAt, setId])
}

/**
 * Provides the use Is Set Claimed store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useIsSetClaimed(setId: string): boolean {
  return useAlbumStore((s) => s.claimedSets.has(setId))
}

/**
 * Provides the use Star Balance store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useStarBalance(): number {
  return useAlbumStore((s) => s.stars)
}

/** Whether an album's completion rewards have been claimed. */
export function useIsAlbumClaimed(albumId: string): boolean {
  return useAlbumStore((s) => s.claimedAlbums.has(albumId))
}

/** Wild Horseshoe data for the exchange row, rail chip, and set-detail affordances. */
export function useWildCardData() {
  return useAlbumStore(
    useShallow((s) => ({
      held: s.wildCards,
      usedThisSeason: s.wildCardsUsedThisSeason,
    })),
  )
}

/**
 * Provides the use Album Actions store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useAlbumActions() {
  return useAlbumStore(
    useShallow((s) => ({
      openPack: s.openPack,
      markCardSeen: s.markCardSeen,
      markAllSeen: s.markAllSeen,
      selectAlbum: s.selectAlbum,
      selectSet: s.selectSet,
      clearSelectedSet: s.clearSelectedSet,
      markSetViewed: s.markSetViewed,
      recycleCards: s.recycleCards,
      addStars: s.addStars,
      spendStars: s.spendStars,
      convertSeasonDuplicates: s.convertSeasonDuplicates,
      claimSetRewards: s.claimSetRewards,
      claimAlbumRewards: s.claimAlbumRewards,
      purchaseWildCard: s.purchaseWildCard,
      redeemWildCard: s.redeemWildCard,
      reset: s.reset,
    })),
  )
}
