/**
 * ForegroundOverlay
 *
 * Renders a foreground overlay image for a single offer in the current state.
 * Positioned absolutely on top of the offer's base image.
 */

import React from 'react'
import type {
  ChainOfferExport,
  ExtractedChainOfferAssets,
  OfferState,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'

interface ForegroundOverlayProps {
  offerKey: string
  offerState: OfferState
  offer: ChainOfferExport['offers'][number]
  assets: ExtractedChainOfferAssets
  scale: number
}

/**
 * Renders the Foreground Overlay mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ForegroundOverlay: React.FC<ForegroundOverlayProps> = ({ offerKey, offerState, offer, assets, scale }) => {
  const fg = offer.foreground
  if (!fg) return null

  const bounds = fg.stateBounds[offerState]

  const fgImages = assets.foregroundImages[offerKey]
  const imgUrl = fgImages?.[offerState]
  if (!imgUrl) return null

  const w = bounds.w * scale
  const h = bounds.h * scale

  return (
    <div
      data-testid={`foreground-overlay-${offerKey}`}
      className='foreground-overlay'
      style={{
        position: 'absolute',
        left: `${String(bounds.x * scale)}px`,
        top: `${String(bounds.y * scale)}px`,
        width: `${String(w)}px`,
        height: `${String(h)}px`,
        transform: 'translate(-50%, -50%)',
        zIndex: 15,
        pointerEvents: 'none',
      }}
    >
      <img
        src={imgUrl}
        alt={`Foreground ${offerKey}`}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        draggable={false}
      />
    </div>
  )
}
