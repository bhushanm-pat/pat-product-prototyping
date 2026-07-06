/**
 * QuestlineViewer - Main Questline Display Component
 *
 * This component serves as the primary coordinator for displaying questline content.
 * It handles the overall layout, scaling, and orchestrates the rendering of all
 * questline components (quests, timer, header, rewards, button).
 *
 * Key Responsibilities:
 * - Calculate responsive scaling for questline display
 * - Coordinate component rendering using specialized renderer components
 * - Provide container structure and background rendering
 * - Handle component bounds calculation for overflow management
 *
 * Architecture Pattern:
 * This component follows a "coordinator pattern" where it manages layout and
 * delegates specific rendering responsibilities to specialized renderer components.
 * State management is handled by the useQuestlineState hook to maintain separation
 * of concerns.
 *
 * Usage:
 * The QuestlineViewer is designed to be a standalone, reusable component that can
 * be integrated into any React application. It handles all internal questline
 * logic while providing callback props for external integration.
 */

import { usePopupContentRevealed, usePopupRevealVariants } from '@/app/animations/popupOpen/PopupRevealContext'
import { RevealAnimation } from '@/app/animations/types'
import { CloseButton } from '@/app/components/shared/CloseButton'
import { domAnimation, LazyMotion, m } from 'motion/react'
import React from 'react'
import { useQuestlineState } from '../hooks/useQuestlineState'
import type { ExtractedAssets, QuestlineExport, QuestState } from '../types'
import { calculateQuestlineContentBounds, calculateQuestlineScale } from '../utils/utils'
import './QuestlineViewer.css'
import { sx } from '@/shared/utils/sx'
import { QuestlineViewerLayers, type QuestlineComponentVisibility } from './QuestlineViewer.parts'

/**
 * Component visibility configuration
 */
/**
 * QuestlineViewer Props Interface
 *
 * Defines the external API for the QuestlineViewer component.
 * This interface represents what external applications need to provide
 * to integrate questline display functionality.
 */
interface QuestlineViewerProps {
  /** Questline export data from Figma plugin */
  questlineData: QuestlineExport

  /** Extracted assets including images and background */
  assets: ExtractedAssets

  /** Target display width for the questline */
  questlineWidth: number

  /** Target display height for the questline */
  questlineHeight: number

  /** Whether to show quest key overlays for debugging/development */
  showQuestKeys?: boolean

  /** Component visibility toggles (optional, defaults to all visible) */
  componentVisibility?: Partial<QuestlineComponentVisibility>

  /** Configuration for reveal animation */
  animationConfig?: RevealAnimation

  /** Callback function executed when questline button is clicked */
  onButtonClick?: () => void

  /** Callback function executed when close button is clicked */
  onClose?: () => void

  /**
   * External quest states to override internal state management.
   * When provided, the viewer will use these states instead of internal state.
   * Used for live integration with the questline simulator.
   */
  externalQuestStates?: Record<string, QuestState>
}

/**
 * QuestlineViewer - Main Questline Display Component
 *
 * This component coordinates the display of an entire questline, including
 * all interactive components. It uses the useQuestlineState hook for state
 * management and specialized renderer components for display logic.
 */
export const QuestlineViewer: React.FC<QuestlineViewerProps> = ({
  questlineData,
  assets,
  questlineWidth,
  questlineHeight,
  showQuestKeys = false,
  componentVisibility = {},
  animationConfig,
  onButtonClick,
  onClose,
  externalQuestStates,
}) => {
  // Reveal gate: held back while a popup open animation is in flight
  const contentRevealed = usePopupContentRevealed()
  const gatedContainerVariants = usePopupRevealVariants(animationConfig?.containerVariants)

  // Merge with default visibility (all visible)
  const visibility = {
    background: true,
    header: true,
    quests: true,
    rewards: true,
    timer: true,
    button: true,
    ...componentVisibility,
  }

  // ============================================================================
  // STATE MANAGEMENT (Delegated to Hook)
  // ============================================================================

  /**
   * All questline state management is handled by the useQuestlineState hook.
   * This separation allows developers to easily understand and modify state
   * behavior without touching rendering logic.
   *
   * When externalQuestStates is provided (from live simulator), those states
   * take precedence over the internal state machine.
   */
  const {
    questStates: internalQuestStates,
    headerState,
    rewardsState,
    buttonState,
    cycleQuestState,
    cycleHeaderState,
    cycleRewardsState,
    handleButtonMouseEnter,
    handleButtonMouseLeave,
    handleButtonClick,
  } = useQuestlineState(questlineData)

  // Use external quest states if provided (for live simulator integration)
  const questStates = externalQuestStates ?? internalQuestStates

  // ============================================================================
  // LAYOUT & SCALING CALCULATIONS (Delegated to Transform Utils)
  // ============================================================================

  // 1. Content bounds at scale=1 — the true visual extent including overflow
  const unscaledBounds = calculateQuestlineContentBounds(questlineData, questStates, headerState, rewardsState, 1)

  // 2. Scale so the full content bounds width fits the container
  const { scale, scaledWidth, scaledHeight } = calculateQuestlineScale(
    { width: unscaledBounds.width, height: unscaledBounds.height },
    { width: questlineWidth, height: questlineHeight },
  )

  // 3. Canvas offset — positions the frame within the larger content area
  //    so overflow-left/top elements remain visible
  const canvasOffsetLeft = Math.abs(Math.min(0, unscaledBounds.minX)) * scale
  const canvasOffsetTop = Math.abs(Math.min(0, unscaledBounds.minY)) * scale

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <LazyMotion features={domAnimation}>
      <div
        className='questline-container-wrapper'
        role='region'
        aria-label='Questline game interface'
        style={
          {
            '--wrapper-width': `${String(scaledWidth)}px`,
            '--wrapper-height': `${String(scaledHeight)}px`,
          } as React.CSSProperties
        }
      >
        <m.div
          key={animationConfig?.id || 'default-animation'}
          className='questline-viewer questline-canvas'
          role='img'
          aria-label='Interactive questline with clickable quests and components'
          style={
            {
              '--questline-width': `${String((questlineData.frameSize.width || 800) * scale)}px`,
              '--questline-height': `${String((questlineData.frameSize.height || 600) * scale)}px`,
              '--canvas-offset-top': `${String(canvasOffsetTop)}px`,
              '--canvas-offset-left': `${String(canvasOffsetLeft)}px`,
            } as React.CSSProperties
          }
          initial='hidden'
          animate={contentRevealed ? 'visible' : 'hidden'}
          variants={gatedContainerVariants}
        >
          {/* Close Button - top-right of the content bounds area */}
          {onClose && (
            <div
              style={sx({
                position: 'absolute',
                top: -canvasOffsetTop,
                right: -(scaledWidth - (questlineData.frameSize.width || 800) * scale - canvasOffsetLeft),
                transform: 'translate(50%, -50%)',
                zIndex: 1000,
              })}
            >
              <CloseButton data-testid='questline-viewer-close' onClick={onClose} aria-label='Close' />
            </div>
          )}

          {/* Background image rendering */}
          {visibility.background && assets.backgroundImage && (
            <div className='questline-background'>
              <img
                src={assets.backgroundImage}
                alt='Questline background'
                className='questline-background-image'
                draggable={false}
              />
            </div>
          )}

          <QuestlineViewerLayers
            animationConfig={animationConfig}
            assets={assets}
            buttonState={buttonState}
            cycleHeaderState={cycleHeaderState}
            cycleQuestState={cycleQuestState}
            cycleRewardsState={cycleRewardsState}
            handleButtonClick={handleButtonClick}
            handleButtonMouseEnter={handleButtonMouseEnter}
            handleButtonMouseLeave={handleButtonMouseLeave}
            headerState={headerState}
            onButtonClick={onButtonClick}
            questlineData={questlineData}
            questStates={questStates}
            rewardsState={rewardsState}
            scale={scale}
            showQuestKeys={showQuestKeys}
            visibility={visibility}
          />
        </m.div>
      </div>
    </LazyMotion>
  )
}
