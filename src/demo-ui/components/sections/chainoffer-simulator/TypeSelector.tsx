/**
 * TypeSelector Component
 *
 * Toggle between Chain Offer and Multioptional offer types.
 */

import React from 'react'
import { ToggleGroup } from '@/demo-ui/components/ui/forms/ToggleGroup'
import type { ChainOfferType } from '@/app/chainoffer-simulator'

interface TypeSelectorProps {
  /** Current offer type */
  offerType: ChainOfferType
  /** Handler for offer type change */
  onOfferTypeChange: (type: ChainOfferType) => void
  /** Whether the selector is disabled */
  disabled?: boolean
}

const OFFER_TYPE_OPTIONS = [
  { value: 'CHAIN_OFFER' as const, label: 'Chain Offer' },
  { value: 'MULTIOPTIONAL' as const, label: 'Multioptional' },
]

/**
 * Renders the Type Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TypeSelector: React.FC<TypeSelectorProps> = ({ offerType, onOfferTypeChange, disabled = false }) => {
  return (
    <div className='space-y-2'>
      <label className='text-xs font-medium text-text-secondary uppercase tracking-wider'>Offer Type</label>
      <ToggleGroup
        ariaLabel='Offer type'
        options={OFFER_TYPE_OPTIONS}
        value={offerType}
        onChange={onOfferTypeChange}
        disabled={disabled}
      />
      <p className='text-xs text-text-tertiary'>
        {offerType === 'CHAIN_OFFER'
          ? 'Sequential: Items unlock one by one. Can have FREE and PURCHASE items.'
          : 'All items unlocked. PURCHASE only. One purchase completes the offer.'}
      </p>
    </div>
  )
}
