/**
 * ChainOfferViewer - Main Chain Offer Display Component
 *
 * Coordinates the display of an entire chain offer, including all interactive
 * components (offers, header, buttons, timer). Uses the useChainOfferState hook
 * for state management and specialized renderer components for display logic.
 */

import { usePopupContentRevealed, usePopupRevealVariants } from '@/app/animations/popupOpen/PopupRevealContext'
import { RevealAnimation } from '@/app/animations/types'
import { domAnimation, LazyMotion, m } from 'motion/react'
import React, { useMemo } from 'react'
import { useChainOfferState } from '../hooks/useChainOfferState'
import type { ChainOfferExport, ExtractedChainOfferAssets, OfferState } from '../types'
import { CloseButton } from '@/app/components/shared/CloseButton'
import './ChainOfferViewer.css'

import type { RewardAssignments } from '../utils/rewardPreview'

import { sx } from '@/shared/utils/sx'
import {
  calculateChainOfferContentBounds,
  calculateChainOfferScale,
  getVisibleChainOfferEntries,
} from './chainOfferViewerModel'
import { ChainOfferViewerLayers } from './ChainOfferViewer.parts'

// =============================================================================
// COMPONENT PROPS
// =============================================================================

interface ChainOfferViewerProps {
  /** Chain offer export data from theme ZIP */
  chainOfferData: ChainOfferExport
  /** Extracted assets including images */
  assets: ExtractedChainOfferAssets
  /** Target display width */
  chainOfferWidth: number
  /** Target display height */
  chainOfferHeight: number
  /** Configuration for reveal animation */
  animationConfig?: RevealAnimation
  /** Callback when close button is clicked */
  onClose?: () => void
  /** Optional timer text (defaults to "05:42") */
  timerText?: string
  /** External offer states (for live simulator integration) */
  externalOfferStates?: Record<string, OfferState>
  /** Whether to show foreground overlays (default true) */
  showForeground?: boolean
  /** Whether to show reward overlays (default true) */
  showRewards?: boolean
  /** Number of reward slots to display */
  slotCount?: number
  /** Reward assignments per offer */
  rewardAssignments?: RewardAssignments
  /** Per-offer button labels for Unlocked state (e.g. "$9.99" for purchase offers) */
  externalButtonLabels?: Record<string, string>
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

/**
 * Renders the Chain Offer Viewer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferViewer: React.FC<ChainOfferViewerProps> = ({
  chainOfferData,
  assets,
  chainOfferWidth,
  chainOfferHeight,
  animationConfig,
  onClose,
  timerText,
  externalOfferStates,
  showForeground = true,
  showRewards = true,
  slotCount = 4,
  rewardAssignments = {},
  externalButtonLabels,
}) => {
  // Reveal gate: held back while a popup open animation is in flight
  const contentRevealed = usePopupContentRevealed()
  const gatedContainerVariants = usePopupRevealVariants(animationConfig?.containerVariants)

  // State management
  const {
    offerStates,
    buttonStates,
    headerState,
    cycleOfferState,
    cycleHeaderState,
    handleButtonMouseEnter,
    handleButtonMouseLeave,
    handleButtonClick,
  } = useChainOfferState(chainOfferData, externalOfferStates)

  // When external states drive the display, only render offers that have
  // a corresponding state entry. This prevents theme offers without a
  // matching simulator item from falling back to 'Locked' (e.g. a dynamic
  // theme with 3 offers when the simulator only created 2 items).
  const visibleOffers = useMemo(() => {
    return getVisibleChainOfferEntries(chainOfferData.offers, externalOfferStates)
  }, [chainOfferData.offers, externalOfferStates])

  const visibleButtons = useMemo(() => {
    return getVisibleChainOfferEntries(chainOfferData.buttons, externalOfferStates)
  }, [chainOfferData.buttons, externalOfferStates])

  // Detect theme capabilities
  const hasForeground = visibleOffers.some((o) => o.foreground)
  const hasRewardData = visibleOffers.some((o) => o.rewardSlots && o.rewardTemplates)

  // 1. Content bounds at scale=1 — true visual extent including overflow
  const unscaledBounds = calculateChainOfferContentBounds(
    chainOfferData,
    visibleOffers,
    visibleButtons,
    offerStates,
    headerState,
    1,
  )

  // 2. Scale so full content bounds width fits the container
  const { scale, scaledWidth, scaledHeight } = calculateChainOfferScale(
    { width: unscaledBounds.width, height: unscaledBounds.height },
    { width: chainOfferWidth, height: chainOfferHeight },
  )

  // 3. Canvas offset — positions the frame inside the content bounds area
  const canvasOffsetLeft = Math.abs(Math.min(0, unscaledBounds.minX)) * scale
  const canvasOffsetTop = Math.abs(Math.min(0, unscaledBounds.minY)) * scale

  // =============================================================================
  // MAIN RENDER
  // =============================================================================

  return (
    <LazyMotion features={domAnimation}>
      <div
        data-testid='chain-offer-viewer'
        className='chainoffer-container-wrapper'
        role='region'
        aria-label='Chain offer interface'
        style={
          {
            '--wrapper-width': `${String(scaledWidth)}px`,
            '--wrapper-height': `${String(scaledHeight)}px`,
          } as React.CSSProperties
        }
      >
        <m.div
          key={animationConfig?.id || 'default-animation'}
          className='chainoffer-viewer'
          role='img'
          aria-label='Interactive chain offer with clickable offers and buttons'
          style={
            {
              '--chainoffer-width': `${String((chainOfferData.frameSize.width || 366) * scale)}px`,
              '--chainoffer-height': `${String((chainOfferData.frameSize.height || 572) * scale)}px`,
              '--canvas-offset-top': `${String(canvasOffsetTop)}px`,
              '--canvas-offset-left': `${String(canvasOffsetLeft)}px`,
            } as React.CSSProperties
          }
          initial='hidden'
          animate={contentRevealed ? 'visible' : 'hidden'}
          variants={gatedContainerVariants}
        >
          {/* Close Button — top-right of content bounds area */}
          {onClose && (
            <div
              style={sx({
                position: 'absolute',
                top: -canvasOffsetTop,
                right: -(scaledWidth - (chainOfferData.frameSize.width || 366) * scale - canvasOffsetLeft),
                transform: 'translate(50%, -50%)',
                zIndex: 1000,
              })}
            >
              <CloseButton
                data-testid='chain-offer-viewer-close'
                onClick={onClose}
                aria-label='Close'
                style={{ minHeight: 44, minWidth: 44 }}
              />
            </div>
          )}

          {/* Background image */}
          {assets.backgroundImage && (
            <div data-testid='chain-offer-background' className='chainoffer-background'>
              <img
                src={assets.backgroundImage}
                alt='Chain offer background'
                className='chainoffer-background-image'
                draggable={false}
              />
            </div>
          )}

          <ChainOfferViewerLayers
            animationConfig={animationConfig}
            assets={assets}
            buttonStates={buttonStates}
            chainOfferData={chainOfferData}
            cycleHeaderState={cycleHeaderState}
            cycleOfferState={cycleOfferState}
            externalButtonLabels={externalButtonLabels}
            handleButtonClick={(offerKey) => {
              handleButtonClick(offerKey, onClose)
            }}
            handleButtonMouseEnter={handleButtonMouseEnter}
            handleButtonMouseLeave={handleButtonMouseLeave}
            hasForeground={hasForeground}
            hasRewardData={hasRewardData}
            headerState={headerState}
            offerStates={offerStates}
            rewardAssignments={rewardAssignments}
            scale={scale}
            showForeground={showForeground}
            showRewards={showRewards}
            slotCount={slotCount}
            timerText={timerText}
            visibleButtons={visibleButtons}
            visibleOffers={visibleOffers}
          />
        </m.div>
      </div>
    </LazyMotion>
  )
}
