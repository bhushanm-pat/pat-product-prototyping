/**
 * State Transition Utilities
 *
 * Functions for managing map item status transitions.
 */

import type { MapItemStatus, ChainOfferType, ActiveMapItem } from '../types'

/**
 * Initializes map item statuses based on offer type.
 *
 * Chain Offer (Sequential):
 * - First item: UNLOCKED
 * - All others: LOCKED
 *
 * Multioptional:
 * - All items: UNLOCKED
 */
export function initializeItemStatuses(itemCount: number, offerType: ChainOfferType): MapItemStatus[] {
  if (offerType === 'MULTIOPTIONAL') {
    // All items unlocked for multioptional
    return Array(itemCount).fill('UNLOCKED') as MapItemStatus[]
  }

  // Sequential: first unlocked, rest locked
  return Array(itemCount)
    .fill('LOCKED')
    .map((_, index) => (index === 0 ? 'UNLOCKED' : 'LOCKED'))
}

/**
 * Checks if the next item should be unlocked after claiming the current item.
 * Only applicable for sequential chain offers.
 *
 * @param items - Current items array
 * @param claimedIndex - Index of the item that was just claimed
 * @returns True if next item should be unlocked
 */
export function shouldUnlockNextItem(items: ActiveMapItem[], claimedIndex: number): boolean {
  const nextIndex = claimedIndex + 1

  // No next item
  if (nextIndex >= items.length) {
    return false
  }

  const nextItem = items[nextIndex]
  if (nextItem === undefined) return false
  return nextItem.status === 'LOCKED'
}

/**
 * Checks if all items have been claimed
 */
export function areAllItemsClaimed(items: ActiveMapItem[]): boolean {
  return items.every((item) => item.status === 'CLAIMED')
}

/**
 * Finds the index of the first unlocked (claimable) item
 */
export function findFirstUnlockedIndex(items: ActiveMapItem[]): number {
  return items.findIndex((item) => item.status === 'UNLOCKED')
}
