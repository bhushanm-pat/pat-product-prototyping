/**
 * Card Pack Store
 *
 * Manages pack definitions, a FIFO queue of unopened packs, and the
 * pack opening dialog lifecycle with chained openings.
 *
 * Pack definitions include probability tables, guaranteed star minimums,
 * guaranteed new cards, display names, and images — designed for future
 * backoffice configuration.
 *
 * @example
 * ```tsx
 * const { addAndOpenPack, openNextPack, checkPendingPacks } = useCardPackActions()
 * addAndOpenPack('gold')      // opens immediately (or queues if busy)
 * openNextPack()              // opens first pack in queue
 * checkPendingPacks()         // show toast if packs are waiting
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { createCardPackActions, createSeededCardPacks } from '@/app/stores/cards/cardPackStoreActions'
import type { PackType } from '@/shared/gamification/cardCollections'
import type { SetCrossing } from '@/app/stores/cards/packSessionCrossings'

export type { SetCrossing, SetCrossingKind } from '@/app/stores/cards/packSessionCrossings'

export { ONE_AWAY_BRANDS } from '@/app/stores/cards/cardPackStoreActions'
export {
  CARD_PACK_TYPES,
  PACK_DEFINITIONS,
  STAR_PACK_PRICES,
  getPackDefinition,
  getStarPurchasablePackTypes,
} from '@/shared/gamification/cardCollections'
export type { PackDefinition, PackType, StarProbabilities } from '@/shared/gamification/cardCollections'

/* ═══════════════════════════════════════════════════
   PACK ITEM — individual pack in user's inventory
   ═══════════════════════════════════════════════════ */

export interface PackItem {
  id: string
  packType: PackType
  cardCount: number
  /** Extra cards added by a live Pack Boom window at open time (absent = none). */
  bonusCards?: number
}

/* ═══════════════════════════════════════════════════
   STORE
   ═══════════════════════════════════════════════════ */

/**
 * Dialog lifecycle phase. One union replaces the former `isOpen`/`isPlaying`/
 * `showOutro` boolean triple, ruling out illegal combinations by construction:
 *
 * | phase     | dialog visible | activePack | meaning                          |
 * | --------- | -------------- | ---------- | -------------------------------- |
 * | `closed`  | no             | null       | nothing shown                    |
 * | `ready`   | yes            | set        | ready/preview screen, no draw    |
 * | `opening` | yes            | set        | opening animation playing        |
 * | `outro`   | yes            | null       | session outro (crossings report) |
 */
export type CardPackPhase = 'closed' | 'ready' | 'opening' | 'outro'

/** State managed by the card pack queue and dialog lifecycle store. */
export interface CardPackState {
  /** FIFO queue of unopened packs */
  queue: PackItem[]
  /** Pack currently presented (removed from queue when shown in ready screen) */
  activePack: PackItem | null
  /** Dialog lifecycle phase (replaces isOpen/isPlaying/showOutro) */
  phase: CardPackPhase
  /** Whether the toast notification is visible */
  showToast: boolean
  /** Set thresholds crossed during this dialog session (cleared on close) */
  sessionCrossings: SetCrossing[]
}

/** Actions exposed by the card pack queue and dialog lifecycle store. */
export interface CardPackActions {
  /** Add a pack to the end of the queue */
  addPack: (packType: PackType, cardCount?: number) => void
  /** Add a pack and show the ready screen immediately if no dialog active, else queue it */
  addAndOpenPack: (packType: PackType, cardCount?: number) => void
  /** Show the ready screen for the first pack in queue */
  openNextPack: () => void
  /** User taps Open — starts the animation and draws cards into album */
  startOpening: () => void
  /** Called when collect animation finishes — shows ready screen for next pack, the session outro, or closes */
  onCollectComplete: () => void
  /** Closes the session outro and the dialog, clearing session crossings */
  dismissOutro: () => void
  /** User manually closes — if still in ready screen, pack returns to queue */
  closePack: () => void
  /** Dismiss toast notification */
  dismissToast: () => void
  /** Show toast if there are pending packs and no dialog is open */
  checkPendingPacks: () => void
  /** Purchase a pack with Stars — returns true if successful */
  purchaseWithStars: (packType: PackType) => boolean
  /** Restore the store to its seeded initial state (for test cleanup) */
  reset: () => void
}

/** Full card pack Zustand store shape. */
export type CardPackStore = CardPackState & CardPackActions

/** Builds the seeded initial state. Called on store creation and by reset(). */
function createInitialCardPackState(): CardPackState {
  return {
    queue: createSeededCardPacks(),
    activePack: null,
    phase: 'closed',
    showToast: false,
    sessionCrossings: [],
  }
}

/**
 * Provides the use Card Pack Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useCardPackStore = create<CardPackStore>((set, get) => ({
  ...createInitialCardPackState(),
  ...createCardPackActions(set, get, createInitialCardPackState),
}))

/* ═══════════════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════════════ */

/** Reactive data for the card pack dialog and toast */
export function useCardPackData() {
  return useCardPackStore(
    useShallow((s) => ({
      phase: s.phase,
      // Derived for dialog-host logic that keys on visibility (e.g. ProfileShowcaseLoadout).
      isOpen: s.phase !== 'closed',
      activePack: s.activePack,
      queue: s.queue,
      showToast: s.showToast,
      sessionCrossings: s.sessionCrossings,
    })),
  )
}

/** All action functions (stable references) */
export function useCardPackActions() {
  return useCardPackStore(
    useShallow((s) => ({
      addPack: s.addPack,
      addAndOpenPack: s.addAndOpenPack,
      openNextPack: s.openNextPack,
      startOpening: s.startOpening,
      onCollectComplete: s.onCollectComplete,
      dismissOutro: s.dismissOutro,
      closePack: s.closePack,
      dismissToast: s.dismissToast,
      checkPendingPacks: s.checkPendingPacks,
      purchaseWithStars: s.purchaseWithStars,
      reset: s.reset,
    })),
  )
}

/** Number of packs in the queue */
export function useCardPackQueueCount() {
  return useCardPackStore((s) => s.queue.length)
}
