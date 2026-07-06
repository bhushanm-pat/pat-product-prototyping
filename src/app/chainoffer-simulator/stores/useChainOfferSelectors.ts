/**
 * Chain Offer Selectors (ID-Aware)
 *
 * Derived hooks for UI components that operate on specific chain offers by ID.
 * Built using the shared createSelectorHooks factory with domain-specific transformations.
 */

import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { createSelectorHooks } from '@/app/simulator-shared'
import {
  calculateChainOfferProgress,
  hasUnlockedChainOfferItem,
} from '@/app/chainoffer-simulator/utils/chainOfferDerivedState'
import { useChainOfferRegistry } from './useChainOfferRegistry'
import type { ChainOfferViewModel, MapItemViewModel, ActiveChainOffer, ChainOfferConfig } from '../types'
import { HEADER_IMAGE, DEFAULT_TITLE } from '../constants'

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Formats a price for display
 */
function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`
}

/**
 * Creates a MapItemViewModel from an ActiveMapItem
 */
function createMapItemViewModel(item: ActiveChainOffer['items'][number], isCompleted: boolean): MapItemViewModel {
  const canInteract = item.status === 'UNLOCKED' && !isCompleted

  let buttonLabel: string
  if (item.type === 'FREE') {
    buttonLabel = 'Claim'
  } else {
    buttonLabel = item.price != null ? `Buy ${formatPrice(item.price)}` : 'Buy'
  }

  return {
    id: item.id,
    name: item.name,
    position: item.position,
    type: item.type,
    status: item.status,
    price: item.price,
    rewards: item.rewards,
    backgroundImage: item.backgroundImage,
    canInteract,
    buttonLabel,
  }
}

// =============================================================================
// ICON INFO TYPE
// =============================================================================

/**
 * Lightweight info for icon rendering
 */
export interface ChainOfferIconInfo {
  /** Whether the offer exists */
  isActive: boolean
  /** Timer countdown target */
  expiresAt: number
  /** Whether the offer is expired */
  isExpired: boolean
  /** Whether the offer is completed */
  isCompleted: boolean
  /** Progress as percentage (0-100) */
  progress: number
  /** Whether there are unclaimed rewards available */
  hasUnclaimedRewards: boolean
}

// =============================================================================
// VIEWMODEL BUILDERS
// =============================================================================

/**
 * Default empty view model for when no chain offer is found
 */
const EMPTY_VIEW_MODEL: ChainOfferViewModel = {
  isActive: false,
  isExpired: false,
  isCompleted: false,
  expiresAt: 0,
  offerType: 'CHAIN_OFFER',
  items: [],
  headerImage: HEADER_IMAGE,
  title: DEFAULT_TITLE,
}

const EMPTY_ICON_INFO: ChainOfferIconInfo = {
  isActive: false,
  expiresAt: 0,
  isExpired: false,
  isCompleted: false,
  progress: 0,
  hasUnclaimedRewards: false,
}

/**
 * Builds a ChainOfferViewModel from an ActiveChainOffer
 */
function buildChainOfferViewModel(offer: ActiveChainOffer | null, now: number): ChainOfferViewModel {
  if (!offer) {
    return EMPTY_VIEW_MODEL
  }

  const isExpired = now > offer.expiresAt
  const isCompleted = offer.completed

  const items = offer.items.map((item) => createMapItemViewModel(item, isCompleted))

  return {
    isActive: true,
    isExpired,
    isCompleted,
    expiresAt: offer.expiresAt,
    offerType: offer.config.offerType,
    items,
    headerImage: HEADER_IMAGE,
    title: DEFAULT_TITLE,
  }
}

/**
 * Builds a ChainOfferIconInfo from an ActiveChainOffer
 */
function buildChainOfferIconInfo(offer: ActiveChainOffer | null, now: number): ChainOfferIconInfo {
  if (!offer) {
    return EMPTY_ICON_INFO
  }

  return {
    isActive: true,
    expiresAt: offer.expiresAt,
    isExpired: now > offer.expiresAt,
    isCompleted: offer.completed,
    progress: calculateChainOfferProgress(offer),
    hasUnclaimedRewards: hasUnlockedChainOfferItem(offer),
  }
}

// =============================================================================
// FACTORY-GENERATED SELECTORS
// =============================================================================

// Create base selector hooks using the factory
// Note: We need to adapt the registry to use 'items' key
const baseSelectors = createSelectorHooks<ActiveChainOffer, ChainOfferViewModel, ChainOfferIconInfo>({
  useRegistry: useChainOfferRegistry,
  buildViewModel: buildChainOfferViewModel,
  emptyViewModel: EMPTY_VIEW_MODEL,
  buildIconInfo: buildChainOfferIconInfo,
  emptyIconInfo: EMPTY_ICON_INFO,
})

// =============================================================================
// RE-EXPORTED SELECTORS (with original names for backwards compatibility)
// =============================================================================

/**
 * Get a single chain offer by ID
 */
export function useChainOffer(offerId: string | null): ActiveChainOffer | null {
  return baseSelectors.useItem(offerId)
}

/**
 * Get all chain offer IDs
 */
export function useChainOfferIds(): string[] {
  return baseSelectors.useIds()
}

/**
 * Get all chain offers as entries (id, offer pairs)
 */
export function useChainOfferEntries(): [string, ActiveChainOffer][] {
  return baseSelectors.useEntries()
}

/**
 * Check if a chain offer exists
 */
export function useChainOfferExists(offerId: string): boolean {
  return baseSelectors.useExists(offerId)
}

/**
 * Get the count of chain offers
 */
export function useChainOfferCount(): number {
  return baseSelectors.useCount()
}

/**
 * Get initialization flags
 */
export function useChainOfferInitFlags() {
  return baseSelectors.useInitFlags()
}

/**
 * Get ViewModel for a specific chain offer (full data for dialogs)
 */
export function useChainOfferViewModel(offerId: string | null): ChainOfferViewModel {
  return baseSelectors.useViewModel(offerId)
}

/**
 * Get lightweight icon info for a specific chain offer
 */
export function useChainOfferIconInfo(offerId: string | null): ChainOfferIconInfo {
  return baseSelectors.useIconInfo(offerId)
}

// =============================================================================
// ADDITIONAL SELECTORS (not covered by factory)
// =============================================================================

/**
 * Get all chain offers as an array
 */
export function useAllChainOffers(): ActiveChainOffer[] {
  const entries = baseSelectors.useEntries()
  return useMemo(() => entries.map(([, offer]) => offer), [entries])
}

/**
 * Get config for a specific chain offer (for editing)
 */
export function useChainOfferConfig(offerId: string | null): ChainOfferConfig | null {
  const offer = useChainOffer(offerId)
  return offer?.config ?? null
}

// =============================================================================
// ACTIONS
// =============================================================================

/**
 * Get store actions with stable references
 */
export function useChainOfferActions() {
  return useChainOfferRegistry(
    useShallow((state) => ({
      create: state.create,
      remove: state.remove,
      clear: state.clear,
      claimItem: state.claimItem,
      markInitialized: state.markInitialized,
      resetInitFlags: state.resetInitFlags,
      debug_expire: state.debug_expire,
      debug_reset: state.debug_reset,
    })),
  )
}
