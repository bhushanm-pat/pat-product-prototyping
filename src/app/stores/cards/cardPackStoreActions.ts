import type { BrandId } from '@/app/brands/_types'
import { useBrandStore } from '@/app/brands/brandStore'
import { PROTOTYPE_TARGET_BRANDS } from '@/app/data/prototypes/targetBrands'
import { selectActiveAlbumForBrand, useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { getPromoEffectsNow } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { CARD_PACK_TYPES, PACK_DEFINITIONS, STAR_PACK_PRICES } from '@/shared/gamification/cardCollections'
import type { PackType } from '@/shared/gamification/cardCollections'
import type { CardPackActions, CardPackState, CardPackStore, PackItem } from '@/app/stores/cards/useCardPackStore'
import { computeSetCrossings, mergeSessionCrossings, type SetCrossing } from '@/app/stores/cards/packSessionCrossings'

/** Brands that show the "One Away" pack-session outro. PlayFame stays baseline. */
export const ONE_AWAY_BRANDS: ReadonlySet<BrandId> = PROTOTYPE_TARGET_BRANDS

type PackSet = (partial: Partial<CardPackStore> | ((state: CardPackStore) => Partial<CardPackStore>)) => void
type PackGet = () => CardPackStore

let nextId = 0

function normalizePackCardCount(cardCount: number | undefined, fallback: number): number {
  if (cardCount === undefined) return fallback
  return Number.isFinite(cardCount) && cardCount > 0 ? Math.floor(cardCount) : fallback
}

function makePack(packType: PackType, cardCount?: number): PackItem {
  const def = PACK_DEFINITIONS[packType]
  return { id: `pack-${String(++nextId)}`, packType, cardCount: normalizePackCardCount(cardCount, def.cardCount) }
}

/**
 * Creates the seeded demo queue with fresh pack IDs.
 *
 * @returns One pack for each configured pack type.
 */
export function createSeededCardPacks(): PackItem[] {
  return CARD_PACK_TYPES.map((packType) => makePack(packType))
}

/**
 * Resolves live Town Events effects for the current brand's active album.
 *
 * @returns Promo effects that are valid at the moment a pack starts opening.
 */
function resolveOpenTimeEffects(): ReturnType<typeof getPromoEffectsNow> {
  const albums = useAlbumStore.getState().albums
  const album = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)
  return getPromoEffectsNow(album?.id)
}

/**
 * Draw cards into album ownership and report completed / one-away crossings.
 *
 * @param pack - Pack being consumed.
 * @param spotlight - Optional live Spotlight Set effect resolved at open time.
 * @returns Set threshold crossings produced by this draw.
 */
function drawIntoAlbum(pack: PackItem, spotlight: { setCode: string; factor: number } | null): SetCrossing[] {
  const def = PACK_DEFINITIONS[pack.packType]
  const albumState = useAlbumStore.getState()
  const beforeOwned = albumState.ownedCards

  const drawn = albumState.openPack(pack.cardCount, {
    probabilities: def.probabilities,
    guaranteedMinStar: def.guaranteedMinStar,
    guaranteedNewCards: def.guaranteedNewCards,
    spotlightSetCode: spotlight?.setCode,
    spotlightFactor: spotlight?.factor,
  })

  const after = useAlbumStore.getState()
  return computeSetCrossings({
    albums: after.albums,
    beforeOwned,
    afterOwned: after.ownedCards,
    claimedSets: after.claimedSets,
    drawn,
  })
}

/** Presents a pack now (outro yields, closed dialog opens) or queues it behind an active session. */
function presentOrQueuePack(set: PackSet, get: PackGet, pack: PackItem): void {
  const s = get()

  if (s.phase === 'outro') {
    // Outro yields to the new pack; session crossings persist and re-report later.
    set({ activePack: pack, phase: 'ready', showToast: false })
  } else if (s.phase !== 'closed') {
    // Dialog active (ready/opening) - queue for chaining.
    set((prev) => ({ queue: [...prev.queue, pack] }))
  } else {
    // Show ready screen immediately (no card draw yet).
    set({ activePack: pack, phase: 'ready', showToast: false })
  }
}

function createStartOpeningAction(set: PackSet, get: PackGet): CardPackActions['startOpening'] {
  return () => {
    const s = get()
    if (s.phase !== 'ready' || !s.activePack) return

    const effects = resolveOpenTimeEffects()
    const pack =
      effects.packBonusCards > 0
        ? {
            ...s.activePack,
            cardCount: s.activePack.cardCount + effects.packBonusCards,
            bonusCards: effects.packBonusCards,
          }
        : s.activePack
    const crossings = drawIntoAlbum(pack, effects.spotlight)
    set((prev) => ({
      activePack: pack,
      phase: 'opening',
      sessionCrossings: mergeSessionCrossings(prev.sessionCrossings, crossings),
    }))
  }
}

function createOnCollectCompleteAction(set: PackSet, get: PackGet): CardPackActions['onCollectComplete'] {
  return () => {
    const s = get()

    if (s.queue.length > 0) {
      const [first, ...rest] = s.queue
      set({ queue: rest, activePack: first, phase: 'ready' })
      return
    }

    const brandId = useBrandStore.getState().activeBrandId
    if (s.sessionCrossings.length > 0 && ONE_AWAY_BRANDS.has(brandId)) {
      set({ activePack: null, phase: 'outro' })
    } else {
      set({ activePack: null, phase: 'closed', sessionCrossings: [] })
    }
  }
}

function createClosePackAction(set: PackSet, get: PackGet): CardPackActions['closePack'] {
  return () => {
    const s = get()

    if (s.phase === 'ready' && s.activePack) {
      const pack = s.activePack
      set((prev) => ({
        queue: [pack, ...prev.queue],
        activePack: null,
        phase: 'closed',
        sessionCrossings: [],
      }))
    } else {
      set({ activePack: null, phase: 'closed', sessionCrossings: [] })
    }
  }
}

/**
 * Creates all card pack store actions from Zustand set/get.
 *
 * @param set - Zustand state writer for the card pack store.
 * @param get - Zustand state reader for the card pack store.
 * @param createInitialCardPackState - Factory used by reset to reseed fresh pack IDs.
 * @returns Mutation API exposed by the card pack store.
 */
export function createCardPackActions(
  set: PackSet,
  get: PackGet,
  createInitialCardPackState: () => CardPackState,
): CardPackActions {
  return {
    addPack: (packType, cardCount) => {
      const pack = makePack(packType, cardCount)
      set((s) => ({ queue: [...s.queue, pack] }))
    },

    addAndOpenPack: (packType, cardCount) => {
      presentOrQueuePack(set, get, makePack(packType, cardCount))
    },

    openNextPack: () => {
      const s = get()
      if (s.queue.length === 0 || s.phase !== 'closed') return

      const [first, ...rest] = s.queue
      set({ queue: rest, activePack: first, phase: 'ready', showToast: false })
    },

    startOpening: createStartOpeningAction(set, get),

    onCollectComplete: createOnCollectCompleteAction(set, get),

    dismissOutro: () => {
      set({ phase: 'closed', activePack: null, sessionCrossings: [] })
    },

    closePack: createClosePackAction(set, get),

    dismissToast: () => {
      set({ showToast: false })
    },

    checkPendingPacks: () => {
      const s = get()
      if (s.queue.length > 0 && s.phase === 'closed') {
        set({ showToast: true })
      }
    },

    purchaseWithStars: (packType) => {
      const price = STAR_PACK_PRICES[packType]
      if (price === undefined) return false

      const success = useAlbumStore.getState().spendStars(price)
      if (!success) return false

      presentOrQueuePack(set, get, makePack(packType))
      return true
    },

    reset: () => {
      set(createInitialCardPackState())
    },
  }
}
