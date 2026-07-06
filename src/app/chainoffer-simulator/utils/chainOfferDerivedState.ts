import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'

type ChainOfferItems = Pick<ActiveChainOffer, 'items'>
type TimedChainOffer = Pick<ActiveChainOffer, 'completed' | 'expiresAt' | 'items'>

/**
 * Calculates claimed-item progress for a chain offer.
 *
 * @param offer - Chain offer data with item statuses.
 * @returns Rounded percentage of claimed items, or zero for empty offers.
 */
export function calculateChainOfferProgress(offer: ChainOfferItems): number {
  if (offer.items.length === 0) return 0
  const claimedCount = offer.items.filter((item) => item.status === 'CLAIMED').length
  return Math.round((claimedCount / offer.items.length) * 100)
}

/**
 * Checks whether any item is currently unlocked.
 *
 * @param offer - Chain offer data with item statuses.
 * @returns True when at least one item can be claimed or bought.
 */
export function hasUnlockedChainOfferItem(offer: ChainOfferItems): boolean {
  return offer.items.some((item) => item.status === 'UNLOCKED')
}

/**
 * Checks whether an active chain offer still has a claimable unlocked item.
 *
 * @param offer - Chain offer data with lifecycle and item state.
 * @param now - Current timestamp used for expiry checks.
 * @returns True when the offer is neither completed nor expired and has an unlocked item.
 */
export function hasClaimableChainOfferReward(offer: TimedChainOffer, now: number): boolean {
  if (offer.completed) return false
  if (now > offer.expiresAt) return false
  return hasUnlockedChainOfferItem(offer)
}
