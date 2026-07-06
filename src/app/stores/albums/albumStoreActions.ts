import { getEffectiveStarValue } from './starConstants'
import { createClaimAlbumRewardsAction, creditRewards } from './albumClaimActions'
import {
  createCloseOutSeasonAction,
  createGrantVaultIfDueAction,
  createMarkRecapSeenAction,
  type SeasonRecap,
  type SeasonVault,
} from './albumSeasonActions'
import { createPurchaseWildCardAction, createRedeemWildCardAction } from './wildCardActions'
import type { Album, AlbumSet as AlbumSetModel, DrawnCard, OwnedCardEntry, PackDrawConfig } from './albumTypes'
import { drawCardsFromAlbum } from './albumDrawLogic'
import { getActiveAlbumForCurrentBrand } from './albumSelectors'

/** State slice required by album store action creators. */
export interface AlbumActionState {
  albums: Album[]
  ownedCards: Map<string, OwnedCardEntry>
  stars: number
  wildCards: number
  wildCardsUsedThisSeason: number
  selectedAlbumId: string
  selectedSetId: string | null
  selectedSetAlbumId: string | null
  viewedSetTimestamps: Map<string, number>
  claimedSets: Set<string>
  claimedAlbums: Set<string>
  closedSeasons: Set<string>
  vault: SeasonVault | null
  recap: SeasonRecap | null
  recapSeen: Set<string>
}

/** Mutation API exposed by the album store. */
export interface AlbumActions {
  openPack: (count: number, config?: PackDrawConfig) => DrawnCard[]
  markCardSeen: (cardId: string) => void
  markAllSeen: () => void
  selectAlbum: (albumId: string) => void
  selectSet: (albumId: string, setId: string) => void
  clearSelectedSet: () => void
  markSetViewed: (setId: string) => void
  recycleCards: (selections: Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>) => number
  addStars: (amount: number) => void
  spendStars: (amount: number) => boolean
  convertSeasonDuplicates: () => number
  claimSetRewards: (setId: string) => void
  claimAlbumRewards: (albumId: string) => boolean
  purchaseWildCard: () => boolean
  redeemWildCard: (cardId: string) => boolean
  closeOutSeason: (albumId: string, nowMs: number) => void
  markRecapSeen: (albumId: string) => void
  grantVaultIfDue: () => void
  reset: () => void
}

type AlbumStoreForActions = AlbumActionState & AlbumActions
export type AlbumSet = (
  partial: Partial<AlbumStoreForActions> | ((state: AlbumStoreForActions) => Partial<AlbumStoreForActions>),
) => void
export type AlbumGet = () => AlbumStoreForActions

/** Creates all album store actions from Zustand set/get and reset-state factory. */
export function createAlbumActions(
  set: AlbumSet,
  get: AlbumGet,
  createInitialAlbumState: () => AlbumActionState,
): AlbumActions {
  return {
    openPack: createOpenPackAction(set, get),
    markCardSeen: createMarkCardSeenAction(set, get),
    markAllSeen: createMarkAllSeenAction(set, get),
    selectAlbum: (albumId) => {
      set({ selectedAlbumId: albumId })
    },
    selectSet: (albumId, setId) => {
      set({ selectedSetAlbumId: albumId, selectedSetId: setId })
    },
    clearSelectedSet: () => {
      set({ selectedSetAlbumId: null, selectedSetId: null })
    },
    markSetViewed: createMarkSetViewedAction(set, get),
    recycleCards: createRecycleCardsAction(set, get),
    addStars: (amount) => {
      if (!Number.isFinite(amount) || amount <= 0) return
      set((s) => ({ stars: s.stars + amount }))
    },
    spendStars: createSpendStarsAction(set, get),
    convertSeasonDuplicates: createConvertSeasonDuplicatesAction(set, get),
    claimSetRewards: createClaimSetRewardsAction(set, get),
    claimAlbumRewards: createClaimAlbumRewardsAction(set, get),
    purchaseWildCard: createPurchaseWildCardAction(set, get),
    redeemWildCard: createRedeemWildCardAction(set, get),
    closeOutSeason: createCloseOutSeasonAction(set, get),
    markRecapSeen: createMarkRecapSeenAction(set),
    grantVaultIfDue: createGrantVaultIfDueAction(set, get, getActiveAlbumForCurrentBrand),
    reset: () => {
      set(createInitialAlbumState())
    },
  }
}

function createOpenPackAction(set: AlbumSet, get: AlbumGet): AlbumActions['openPack'] {
  return (count, config?) => {
    const state = get()
    const activeAlbum = getActiveAlbumForCurrentBrand(state.albums)
    if (!activeAlbum) return []

    const drawn = drawCardsFromAlbum(activeAlbum, count, state.ownedCards, config)
    const newOwned = new Map(state.ownedCards)
    const results = drawn.map((card) => addDrawnCardToOwnership(newOwned, card))

    set({ ownedCards: newOwned })
    return results
  }
}

function addDrawnCardToOwnership(newOwned: Map<string, OwnedCardEntry>, card: DrawnCard['card']): DrawnCard {
  const existing = newOwned.get(card.id)
  if (existing) {
    newOwned.set(card.id, { ...existing, count: existing.count + 1 })
  } else {
    newOwned.set(card.id, { cardId: card.id, count: 1, isNew: true })
  }

  return { card, isNew: !existing, isDuplicate: !!existing }
}

function createMarkCardSeenAction(set: AlbumSet, get: AlbumGet): AlbumActions['markCardSeen'] {
  return (cardId) => {
    const state = get()
    const entry = state.ownedCards.get(cardId)
    if (!entry?.isNew) return

    const newOwned = new Map(state.ownedCards)
    newOwned.set(cardId, { ...entry, isNew: false })
    set({ ownedCards: newOwned })
  }
}

function createMarkAllSeenAction(set: AlbumSet, get: AlbumGet): AlbumActions['markAllSeen'] {
  return () => {
    const newOwned = new Map<string, OwnedCardEntry>()
    for (const [id, entry] of get().ownedCards) {
      newOwned.set(id, entry.isNew ? { ...entry, isNew: false } : entry)
    }
    set({ ownedCards: newOwned })
  }
}

function createMarkSetViewedAction(set: AlbumSet, get: AlbumGet): AlbumActions['markSetViewed'] {
  return (setId) => {
    const newMap = new Map(get().viewedSetTimestamps)
    newMap.set(setId, Date.now())
    set({ viewedSetTimestamps: newMap })
  }
}

function createRecycleCardsAction(set: AlbumSet, get: AlbumGet): AlbumActions['recycleCards'] {
  return (selections) => {
    const state = get()
    const activeAlbum = getActiveAlbumForCurrentBrand(state.albums)
    const newOwned = new Map(state.ownedCards)
    let starsEarned = 0

    for (const [cardId, selection] of selections) {
      starsEarned += recycleCardSelection(newOwned, cardId, selection, activeAlbum?.id)
    }

    set({ ownedCards: newOwned, stars: state.stars + starsEarned })
    return starsEarned
  }
}

function recycleCardSelection(
  newOwned: Map<string, OwnedCardEntry>,
  cardId: string,
  selection: { count: number; rarity: 1 | 2 | 3 | 4 | 5 },
  albumId: string | undefined,
): number {
  const entry = newOwned.get(cardId)
  if (!entry) return 0

  const recycleCount = Math.min(selection.count, entry.count - 1)
  if (recycleCount <= 0) return 0

  const newCount = entry.count - recycleCount
  if (newCount <= 0) {
    newOwned.delete(cardId)
  } else {
    newOwned.set(cardId, { ...entry, count: newCount })
  }
  return recycleCount * getEffectiveStarValue(selection.rarity, albumId)
}

function createSpendStarsAction(set: AlbumSet, get: AlbumGet): AlbumActions['spendStars'] {
  return (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return false
    const state = get()
    if (state.stars < amount) return false
    set({ stars: state.stars - amount })
    return true
  }
}

function createConvertSeasonDuplicatesAction(set: AlbumSet, get: AlbumGet): AlbumActions['convertSeasonDuplicates'] {
  return () => {
    const state = get()
    const activeAlbum = getActiveAlbumForCurrentBrand(state.albums)
    if (!activeAlbum) return 0

    const newOwned = new Map(state.ownedCards)
    const starsEarned = activeAlbum.sets.reduce((sum, albumSet) => {
      return (
        sum + albumSet.cards.reduce((setSum, card) => setSum + convertDuplicateCard(newOwned, card, activeAlbum.id), 0)
      )
    }, 0)

    if (starsEarned > 0) {
      set({ ownedCards: newOwned, stars: state.stars + starsEarned })
    }
    return starsEarned
  }
}

function convertDuplicateCard(newOwned: Map<string, OwnedCardEntry>, card: DrawnCard['card'], albumId: string): number {
  const entry = newOwned.get(card.id)
  if (!entry || entry.count <= 1) return 0

  const dupes = entry.count - 1
  newOwned.set(card.id, { ...entry, count: 1 })
  return dupes * getEffectiveStarValue(card.rarity, albumId)
}

function createClaimSetRewardsAction(set: AlbumSet, get: AlbumGet): AlbumActions['claimSetRewards'] {
  return (setId) => {
    const state = get()
    if (state.claimedSets.has(setId)) return

    const albumSet = findAlbumSet(state.albums, setId)
    if (!albumSet || !isSetOwnedComplete(albumSet, state.ownedCards)) return

    const newClaimed = new Set(state.claimedSets)
    newClaimed.add(setId)
    set({ claimedSets: newClaimed })
    creditRewards(`set-${setId}`, albumSet.rewards)
  }
}

function findAlbumSet(albums: Album[], setId: string): AlbumSetModel | undefined {
  for (const album of albums) {
    const match = album.sets.find((s) => s.id === setId)
    if (match) return match
  }
  return undefined
}

function isSetOwnedComplete(albumSet: AlbumSetModel, ownedCards: Map<string, OwnedCardEntry>): boolean {
  return albumSet.cards.length > 0 && albumSet.cards.every((card) => (ownedCards.get(card.id)?.count ?? 0) > 0)
}
