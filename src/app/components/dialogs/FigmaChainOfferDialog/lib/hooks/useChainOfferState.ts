/**
 * Chain Offer State Management Hook
 *
 * Manages the internal state of the chain offer dialog including:
 * - Offer states (Locked/Unlocked/Claimed)
 * - Button states (default/hover/active/disabled/claimed)
 * - Header state (active/success/fail)
 */

import { useState, useCallback, useMemo } from 'react'
import type { ChainOfferExport, OfferState, HeaderState, ButtonState } from '../types'

/**
 * State cycling order for offers
 */
const OFFER_STATE_ORDER: OfferState[] = ['Locked', 'Unlocked', 'Claimed']

/**
 * State cycling order for headers
 */
const HEADER_STATE_ORDER: HeaderState[] = ['active', 'success', 'fail']

/**
 * Initialize offer states based on chain offer data
 * First offer starts unlocked, rest are locked
 */
function initializeOfferStates(chainOfferData: ChainOfferExport): Record<string, OfferState> {
  const states: Record<string, OfferState> = {}
  chainOfferData.offers.forEach((offer, index) => {
    // First offer is unlocked, rest are locked
    states[offer.offerKey] = index === 0 ? 'Unlocked' : 'Locked'
  })
  return states
}

/**
 * Determine button state based on offer state
 */
function getButtonStateFromOfferState(offerState: OfferState): ButtonState {
  switch (offerState) {
    case 'Locked':
      return 'disabled'
    case 'Unlocked':
      return 'default'
    case 'Claimed':
      return 'claimed'
  }
}

/**
 * Initialize button states based on offer states
 */
function initializeButtonStates(offerStates: Record<string, OfferState>): Record<string, ButtonState> {
  const states: Record<string, ButtonState> = {}
  for (const [key, offerState] of Object.entries(offerStates)) {
    states[key] = getButtonStateFromOfferState(offerState)
  }
  return states
}

export interface UseChainOfferStateReturn {
  // State values
  offerStates: Record<string, OfferState>
  buttonStates: Record<string, ButtonState>
  headerState: HeaderState

  // State cycling functions
  cycleOfferState: (offerKey: string) => void
  cycleHeaderState: () => void

  // Button interaction handlers
  handleButtonMouseEnter: (offerKey: string) => void
  handleButtonMouseLeave: (offerKey: string) => void
  handleButtonClick: (offerKey: string, callback?: () => void) => void

  // Derived state
  isAllClaimed: boolean
}

/**
 * Hook to manage chain offer dialog state
 *
 * @param chainOfferData - The chain offer export data
 * @param externalOfferStates - Optional external offer states (for live integration)
 */
export function useChainOfferState(
  chainOfferData: ChainOfferExport,
  externalOfferStates?: Record<string, OfferState>,
): UseChainOfferStateReturn {
  // Initialize internal states
  const initialOfferStates = useMemo(() => initializeOfferStates(chainOfferData), [chainOfferData])

  const [internalOfferStates, setInternalOfferStates] = useState<Record<string, OfferState>>(initialOfferStates)
  const [headerState, setHeaderState] = useState<HeaderState>('active')

  // Use external states if provided, otherwise use internal
  const offerStates = externalOfferStates ?? internalOfferStates

  // Button states are always derived from offer states
  const buttonStates = useMemo(() => initializeButtonStates(offerStates), [offerStates])

  // Track hover states separately (since they're ephemeral)
  const [hoverStates, setHoverStates] = useState<Record<string, boolean>>({})

  // Compute actual button states with hover overlay
  const effectiveButtonStates = useMemo(() => {
    const states: Record<string, ButtonState> = { ...buttonStates }
    for (const [key, isHovered] of Object.entries(hoverStates)) {
      if (isHovered && states[key] === 'default') {
        states[key] = 'hover'
      }
    }
    return states
  }, [buttonStates, hoverStates])

  // Check if all offers are claimed
  const isAllClaimed = useMemo(() => {
    return Object.values(offerStates).every((state) => state === 'Claimed')
  }, [offerStates])

  // Cycle offer state (for demo interaction)
  const cycleOfferState = useCallback(
    (offerKey: string) => {
      if (externalOfferStates) return // Don't cycle if using external states

      setInternalOfferStates((prev) => {
        const currentState = prev[offerKey] ?? 'Locked'
        const currentIndex = OFFER_STATE_ORDER.indexOf(currentState)
        const nextIndex = (currentIndex + 1) % OFFER_STATE_ORDER.length
        return {
          ...prev,
          [offerKey]: OFFER_STATE_ORDER[nextIndex] ?? 'Locked',
        }
      })
    },
    [externalOfferStates],
  )

  // Cycle header state (for demo interaction)
  const cycleHeaderState = useCallback(() => {
    setHeaderState((prev) => {
      const currentIndex = HEADER_STATE_ORDER.indexOf(prev)
      const nextIndex = (currentIndex + 1) % HEADER_STATE_ORDER.length
      return HEADER_STATE_ORDER[nextIndex] ?? 'active'
    })
  }, [])

  // Button hover handlers
  const handleButtonMouseEnter = useCallback((offerKey: string) => {
    setHoverStates((prev) => ({ ...prev, [offerKey]: true }))
  }, [])

  const handleButtonMouseLeave = useCallback((offerKey: string) => {
    setHoverStates((prev) => ({ ...prev, [offerKey]: false }))
  }, [])

  // Button click handler
  const handleButtonClick = useCallback(
    (offerKey: string, callback?: () => void) => {
      const currentState = offerStates[offerKey]
      if (currentState === 'Unlocked') {
        // Claim this offer and unlock next
        if (!externalOfferStates) {
          setInternalOfferStates((prev) => {
            const newStates = { ...prev, [offerKey]: 'Claimed' as OfferState }

            // Find and unlock next offer
            const offerKeys = Object.keys(prev)
            const currentIndex = offerKeys.indexOf(offerKey)
            if (currentIndex < offerKeys.length - 1) {
              const nextKey = offerKeys[currentIndex + 1]
              if (nextKey && newStates[nextKey] === 'Locked') {
                newStates[nextKey] = 'Unlocked'
              }
            }

            return newStates
          })
        }
        callback?.()
      }
    },
    [offerStates, externalOfferStates],
  )

  return {
    offerStates,
    buttonStates: effectiveButtonStates,
    headerState,
    cycleOfferState,
    cycleHeaderState,
    handleButtonMouseEnter,
    handleButtonMouseLeave,
    handleButtonClick,
    isAllClaimed,
  }
}
