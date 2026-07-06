/**
 * Chain Offer Registry Store
 *
 * Multi-offer registry that manages multiple chain offers simultaneously.
 * Built using the shared createRegistryStore factory.
 *
 * Key features:
 * - Map-based storage for O(1) lookup by ID
 * - All actions are ID-scoped
 * - Persistence via zustand/persist with Map serialization
 * - Extended claimItem action for claiming/purchasing map items
 */

import { createRegistryStore } from '@/app/simulator-shared'
import { routeAvatarRewards } from '@/app/rewards/avatarRewards'
import { routeCollectiblePackRewards } from '@/app/rewards/collectiblePackRewards'
import { routeCosmeticRewards } from '@/app/rewards/cosmeticRewards'
import type {
  ActiveChainOffer,
  ActiveMapItem,
  ChainOfferConfig,
  ClaimResult,
  RngFunction,
  MapItemStatus,
} from '../types'
import { validateConfig, isMultioptionalOffer } from '../utils/validateConfig'
import { initializeItemStatuses, shouldUnlockNextItem, areAllItemsClaimed } from '../utils/stateTransitions'
import { generateRewards } from '../utils/generators/generateRewards'
import { BACKGROUND_IMAGES } from '../constants'

// =============================================================================
// TYPES
// =============================================================================

/**
 * Extended actions specific to chain offers
 */
interface ChainOfferExtendedActions {
  /** Claim/purchase a map item within a specific offer */
  claimItem: (offerId: string, itemId: string) => ClaimResult
}

// =============================================================================
// HELPERS
// =============================================================================

/** Safe indexed access into a MapItemStatus array. Throws on out-of-bounds. */
function statusAt(statuses: MapItemStatus[], index: number): MapItemStatus {
  const s = statuses[index]
  if (s === undefined) {
    throw new Error(`statusAt: index ${String(index)} out of bounds (length ${String(statuses.length)})`)
  }
  return s
}

/**
 * Creates an ActiveMapItem from a MapItemConfig
 */
function createActiveMapItem(
  config: ChainOfferConfig['items'][number],
  index: number,
  status: MapItemStatus,
  rng: RngFunction,
): ActiveMapItem {
  return {
    id: `item-${String(index + 1)}`,
    name: config.type === 'PURCHASE' ? `Step ${String(index + 1)}` : `Free Gift ${String(index + 1)}`,
    position: index + 1,
    type: config.type,
    status,
    price: config.price,
    rewards: generateRewards(config.rewards, rng),
    backgroundImage: BACKGROUND_IMAGES[index % BACKGROUND_IMAGES.length] ?? '',
  }
}

/**
 * Builds an ActiveChainOffer from config
 */
function buildActiveChainOffer(
  _id: string,
  config: ChainOfferConfig,
  rng: RngFunction = Math.random,
): ActiveChainOffer {
  const statuses = initializeItemStatuses(config.items.length, config.offerType)

  const items: ActiveMapItem[] = config.items.map((itemConfig, index) =>
    createActiveMapItem(itemConfig, index, statusAt(statuses, index), rng),
  )

  const now = Date.now()
  const expiresAt = now + config.durationMinutes * 60 * 1000

  return {
    config,
    startedAt: now,
    expiresAt,
    items,
    completed: false,
  }
}

/**
 * Gets the reset fields for debug_reset action
 */
function getResetFields(offer: ActiveChainOffer): Partial<ActiveChainOffer> {
  const initialStatuses = initializeItemStatuses(offer.items.length, offer.config.offerType)
  return {
    items: offer.items.map((item, index) => ({
      ...item,
      status: statusAt(initialStatuses, index),
    })),
    completed: false,
  }
}

function routeClaimedRewards(rewards: ActiveMapItem['rewards']): void {
  routeCollectiblePackRewards(rewards, { delivery: 'open' })
  routeCosmeticRewards(rewards)
  routeAvatarRewards(rewards)
}

// =============================================================================
// STORE
// =============================================================================

/**
 * Provides the use Chain Offer Registry store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useChainOfferRegistry = createRegistryStore<
  ChainOfferConfig,
  ActiveChainOffer,
  Record<string, never>,
  ChainOfferExtendedActions
>({
  storeName: 'chain-offer-registry',
  entityName: 'Chain offer',
  itemsKey: 'offers',
  validateConfig,
  buildActive: buildActiveChainOffer,
  getResetFields,

  // Extended actions
  createExtendedActions: (set, get, helpers): ChainOfferExtendedActions => ({
    claimItem: (offerId: string, itemId: string): ClaimResult => {
      const offer = helpers.getItems().get(offerId)

      // Guard: Offer not found
      if (!offer) {
        return { success: false, reason: 'invalid_item' }
      }

      // Guard: Already completed
      if (offer.completed) {
        return { success: false, reason: 'already_completed' }
      }

      // Guard: Expired
      if (Date.now() > offer.expiresAt) {
        return { success: false, reason: 'expired' }
      }

      // Find the item
      const itemIndex = offer.items.findIndex((item) => item.id === itemId)
      if (itemIndex === -1) {
        return { success: false, reason: 'invalid_item' }
      }

      const item = offer.items[itemIndex]
      if (item === undefined) {
        return { success: false, reason: 'invalid_item' }
      }

      // Guard: Item not unlocked
      if (item.status !== 'UNLOCKED') {
        if (item.status === 'CLAIMED') {
          return { success: false, reason: 'already_claimed' }
        }
        return { success: false, reason: 'not_unlocked' }
      }
      const claimedRewards = item.rewards

      // Perform claim
      set((state) => {
        const currentOffer = state.items.get(offerId)
        if (!currentOffer) return {}

        const updatedItems = [...currentOffer.items]

        // Mark item as claimed — itemIndex validated by findIndex above
        const claimTarget = updatedItems[itemIndex]
        if (claimTarget === undefined) return {}
        updatedItems[itemIndex] = {
          ...claimTarget,
          status: 'CLAIMED',
        }

        if (!isMultioptionalOffer(currentOffer.config)) {
          // Sequential: Unlock next item if applicable
          // shouldUnlockNextItem checks nextIndex < items.length
          if (shouldUnlockNextItem(currentOffer.items, itemIndex)) {
            const nextItem = updatedItems[itemIndex + 1]
            if (nextItem === undefined) return {}
            updatedItems[itemIndex + 1] = {
              ...nextItem,
              status: 'UNLOCKED',
            }
          }
        }

        // Multioptional: One purchase completes. Sequential: all items must be claimed.
        const completed = isMultioptionalOffer(currentOffer.config) || areAllItemsClaimed(updatedItems)

        const newItems = new Map(state.items)
        newItems.set(offerId, {
          ...currentOffer,
          items: updatedItems,
          completed,
        })

        return { items: newItems }
      })

      routeClaimedRewards(claimedRewards)
      return { success: true }
    },
  }),
})

// =============================================================================
// RE-EXPORT TYPES FOR CONVENIENCE
// =============================================================================

export type { ChainOfferExtendedActions }
