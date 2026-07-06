/**
 * Icon Slot Mapping Hook
 *
 * Maps ALL offers from the registry to icon slots in the UI.
 * Each offer gets its own icon slot - no limit on number of icons.
 *
 * Production behavior:
 * - Questlines are shown even when expired (with status indication)
 * - Chain offers are hidden when expired (timer ends → icon disappears)
 * - `showInactive` parameter controls whether expired/completed questlines are shown
 */

import { useMemo } from 'react'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import { shouldShowQuestlineIcon } from '@/app/questline-simulator/utils/getQuestlineEntryStatus'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useAllOffers, type OfferEntry } from '@/app/stores/offers/useOfferSelectors'
import type { QualificationPeriod } from '@/app/types/lottery'

// =============================================================================
// TYPES
// =============================================================================

/**
 * Represents a single icon slot in the UI
 */
export interface IconSlot {
  /** Slot identifier (for React keys) */
  slotId: string
  /** Offer ID, or null if slot is empty */
  offerId: string | null
  /** Slot type for icon rendering */
  type:
    | 'simple'
    | 'questline'
    | 'sequentialSlim'
    | 'chainOffer'
    | 'figma'
    | 'figmaChainOffer'
    | 'randomReward'
    | 'lottery'
    | null
  /**
   * Dialog type to open when clicked.
   *
   * Extends the offer {@link OfferEntry.dialogType} set with `'lottery'` (the
   * lottery slot has no backing offer entry) and `null` (empty/placeholder slot).
   */
  dialogType: OfferEntry['dialogType'] | 'lottery' | null
  /** The full offer entry, or null if slot is empty */
  offer: OfferEntry | null
}

/**
 * Inputs for projecting registry data into icon slots.
 */
export interface BuildIconSlotsInput {
  /** Unified offer entries from the offer selector. */
  offers: readonly OfferEntry[]
  /** Active questlines keyed by offer id for questline visibility checks. */
  questlines: ReadonlyMap<string, ActiveQuestline>
  /** Current lottery qualification period, when lottery is active. */
  currentPeriod: QualificationPeriod | null
  /** Whether expired or completed questline icons should remain visible. */
  showInactive: boolean
}

// =============================================================================
// SLOT MAPPING
// =============================================================================

type OfferIconSlotType = Exclude<IconSlot['type'], 'lottery' | null>

const SLOT_TYPE_BY_OFFER_SUBTYPE: Record<OfferEntry['subtype'], OfferIconSlotType> = {
  simple: 'simple',
  full: 'questline',
  figma: 'figma',
  sequentialSlim: 'sequentialSlim',
  chain: 'chainOffer',
  multioptional: 'chainOffer',
  figmaChainOffer: 'figmaChainOffer',
  randomReward: 'randomReward',
}

/**
 * Maps an OfferEntry to an IconSlot
 */
function offerToSlot(offer: OfferEntry): IconSlot {
  return {
    // Stable key by domain+id so unaffected by list filtering/reordering.
    slotId: `slot-${offer.type}-${offer.id}`,
    offerId: offer.id,
    type: SLOT_TYPE_BY_OFFER_SUBTYPE[offer.subtype],
    dialogType: offer.dialogType,
    offer,
  }
}

function shouldShowOffer(
  offer: OfferEntry,
  questlines: ReadonlyMap<string, ActiveQuestline>,
  showInactive: boolean,
): boolean {
  // Questline visibility uses the production icon semantics.
  if (offer.type === 'questline') {
    const questline = questlines.get(offer.id)
    if (!questline) return false
    return shouldShowQuestlineIcon(questline, showInactive)
  }

  // Random rewards disappear after claim or expiry.
  if (offer.type === 'randomReward') {
    return !offer.isCompleted && !offer.isExpired
  }

  // Chain offers disappear when the timer ends or all items are claimed.
  return !offer.isExpired && !offer.isCompleted
}

/**
 * Projects offer registry entries, questline visibility state, and lottery state into icon slots.
 *
 * @param input - Registry and feature state needed to build icon slots.
 * @returns Stable icon slots in UI display order.
 */
export function buildIconSlots({ offers, questlines, currentPeriod, showInactive }: BuildIconSlotsInput): IconSlot[] {
  const slots: IconSlot[] = []

  if (currentPeriod) {
    slots.push({
      slotId: 'slot-lottery',
      offerId: 'lottery',
      type: 'lottery',
      dialogType: 'lottery',
      offer: null,
    })
  }

  const offerSlots = offers
    .filter((offer) => shouldShowOffer(offer, questlines, showInactive))
    .map((offer) => offerToSlot(offer))

  return [...slots, ...offerSlots]
}

/**
 * Hook options for icon slot filtering
 */
interface UseIconSlotsOptions {
  /**
   * Whether to show inactive (expired/completed) questlines.
   * When false, expired/completed questlines are hidden.
   * Default: true (matches production default)
   */
  showInactive?: boolean
}

/**
 * Hook to get ALL icon slots for the feature swimlane and in-game header.
 *
 * Returns a dynamic array of ALL offers as IconSlots.
 * Each questline, chain offer, and random reward gets its own icon.
 *
 * @param options - Configuration options
 * @returns Array of IconSlots for all active offers
 */
export function useIconSlots(options: UseIconSlotsOptions = {}): IconSlot[] {
  const { showInactive = true } = options
  const allOffers = useAllOffers()
  const questlines = useQuestlineRegistry((state) => state.items)
  const currentPeriod = useLotteryStore((state) => state.currentPeriod)

  return useMemo(
    () => buildIconSlots({ offers: allOffers, questlines, currentPeriod, showInactive }),
    [allOffers, questlines, currentPeriod, showInactive],
  )
}
