/**
 * OfferCountSelector Component
 *
 * Quick pick for how many offers a generated chain contains.
 * "Random" keeps the generator's random count; the offers themselves
 * are always randomized.
 */

import React from 'react'
import { ToggleGroup, type ToggleOption } from '@/demo-ui/components/ui/forms/ToggleGroup'

interface OfferCountSelectorProps {
  /** Fixed offer count, or null for a random count */
  count: number | null
  /** Handler for count change */
  onCountChange: (count: number | null) => void
  /** Whether the selector is disabled */
  disabled?: boolean
}

const RANDOM_VALUE = 'random'

const COUNT_OPTIONS: ToggleOption[] = [
  { value: RANDOM_VALUE, label: 'Rnd' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
]

/**
 * Renders the Offer Count Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const OfferCountSelector: React.FC<OfferCountSelectorProps> = ({ count, onCountChange, disabled = false }) => {
  return (
    <div className='space-y-2'>
      <label className='text-xs font-medium text-text-secondary uppercase tracking-wider'>Offers</label>
      <ToggleGroup
        ariaLabel='Offer count'
        data-testid='chainoffer-count-selector'
        options={COUNT_OPTIONS}
        value={count === null ? RANDOM_VALUE : String(count)}
        onChange={(value) => {
          onCountChange(value === RANDOM_VALUE ? null : Number(value))
        }}
        disabled={disabled}
      />
      <p className='text-xs text-text-tertiary'>Number of offers in the chain; each offer is randomized</p>
    </div>
  )
}
