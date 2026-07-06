/**
 * OfferRenderer Component
 *
 * Renders individual offer components with state-based images.
 * Uses center-based positioning matching the chain offer export format.
 */

import React from 'react'
import type { Offer, OfferState, ChainOfferImageBounds } from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'

interface OfferRendererProps {
  /** Offer data from chain offer export */
  offer: Offer
  /** Current state of the offer */
  currentState: OfferState
  /** Scale factor for responsive display */
  scale: number
  /** Blob URL for the offer image */
  offerImage?: string
  /** Handler for clicking the offer (cycles state in demo mode) */
  onCycleState?: (offerKey: string) => void
}

const OFFER_FALLBACK_COLORS = {
  Locked: 'oklch(from var(--color-text-muted) l c h / 0.8)',
  Unlocked: 'oklch(from var(--color-info) l c h / 0.8)',
  Claimed: 'oklch(from var(--color-success) l c h / 0.8)',
} as const satisfies Record<OfferState, string>

/**
 * Get fallback background color based on offer state
 */
function getFallbackColor(state: OfferState): string {
  return OFFER_FALLBACK_COLORS[state]
}

/**
 * Renders the Offer Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const OfferRenderer: React.FC<OfferRendererProps> = ({
  offer,
  currentState,
  scale,
  offerImage,
  onCycleState,
}) => {
  const bounds: ChainOfferImageBounds = offer.stateBounds[currentState]

  // Chain offer format uses center-based x,y with w,h for dimensions
  // Rotation is optional and applied via transform
  const rotation = bounds.rotation != null && bounds.rotation !== 0 ? `rotate(${String(bounds.rotation)}deg)` : ''
  const cssVariables: Record<string, string> = {
    '--offer-left': `${String(bounds.x * scale)}px`,
    '--offer-top': `${String(bounds.y * scale)}px`,
    '--offer-width': `${String(bounds.w * scale)}px`,
    '--offer-height': `${String(bounds.h * scale)}px`,
    '--offer-transform': `translate(-50%, -50%) ${rotation}`.trim(),
    '--offer-fallback-bg': getFallbackColor(currentState),
    '--offer-fallback-font-size': `${String(Math.max(12, bounds.w * scale * 0.08))}px`,
  }

  const handleClick = () => {
    onCycleState?.(offer.offerKey)
  }

  return (
    <div
      data-testid={`offer-renderer-${offer.offerKey}`}
      className='offer-component'
      style={cssVariables}
      onClick={handleClick}
      title={`Offer: ${offer.offerKey} (${currentState})`}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick()
        }
      }}
      aria-label={`Offer ${offer.offerKey} - ${currentState}`}
    >
      {offerImage ? (
        <img src={offerImage} alt={`${offer.offerKey} - ${currentState}`} className='offer-image' draggable={false} />
      ) : (
        <div className='offer-fallback'>
          {offer.offerKey}
          <br />
          {currentState}
        </div>
      )}
    </div>
  )
}
