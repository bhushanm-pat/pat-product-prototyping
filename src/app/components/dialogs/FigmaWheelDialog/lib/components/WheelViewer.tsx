/**
 * WheelViewer Component
 *
 * Coordinates all wheel renderers and manages spin state.
 * Displays the spinning wheel with all visual layers.
 *
 * Animation:
 * Each wheel component (wheel-bg, segments, header, tops, lights, button, pointer)
 * is wrapped in a motion.div for staggered "child-by-child" reveal animation,
 * creating a "wheel gets constructed in real-time" effect.
 *
 * NOTE: Background is NOT animated (regular div) - this matches QuestlineViewer
 * and prevents animation restart issues.
 */

import { usePopupContentRevealed, usePopupRevealVariants } from '@/app/animations/popupOpen/PopupRevealContext'
import type { RevealAnimation } from '@/app/animations/revealAnimations'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { LazyMotion, domAnimation, m } from 'motion/react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useWheelStateMachine } from '../hooks/useWheelStateMachine'
import type { ButtonSpinState, ComponentVisibility, ExtractedAssets, HeaderState } from '../types'
import { sx } from '@/shared/utils/sx'
import { WheelViewerLayers } from './WheelViewer.parts'

interface WheelViewerProps {
  /** Extracted assets from wheel-theme.zip */
  assets: ExtractedAssets
  /** Container width */
  wheelWidth: number
  /** Container height */
  wheelHeight: number
  /** Number of wheel segments (from prize table) */
  segmentCount: number
  /** Prize table items for displaying text inside segments */
  prizeItems?: PrizeTableItem[]
  /** Pre-determined winning segment index */
  winningSegmentIndex?: number
  /** Callback when spin completes */
  onSpinComplete?: (segmentIndex: number) => void
  /** Callback when spin starts */
  onSpinStart?: () => void
  /** Component visibility toggles (all visible by default) */
  componentVisibility?: Partial<ComponentVisibility>
  /** Animation config for reveal animation */
  animation?: RevealAnimation
}

const DEFAULT_VISIBILITY: ComponentVisibility = {
  background: true,
  header: true,
  wheelBg: true,
  wheelTop1: true,
  wheelTop2: true,
  lights: true,
  buttonSpin: true,
  center: false, // Debug center circle off by default
  pointer: true,
  segments: true,
}

/**
 * Custom comparison for React.memo to prevent animation restarts.
 * Only re-render if meaningful props change, not just object references.
 */
function arePropsEqual(prevProps: WheelViewerProps, nextProps: WheelViewerProps): boolean {
  // Compare animation by ID, not reference (prevents animation restart)
  if (prevProps.animation?.id !== nextProps.animation?.id) return false

  // Compare other props normally
  if (prevProps.assets !== nextProps.assets) return false
  if (prevProps.wheelWidth !== nextProps.wheelWidth) return false
  if (prevProps.wheelHeight !== nextProps.wheelHeight) return false
  if (prevProps.segmentCount !== nextProps.segmentCount) return false
  if (prevProps.prizeItems !== nextProps.prizeItems) return false
  if (prevProps.winningSegmentIndex !== nextProps.winningSegmentIndex) return false
  if (prevProps.onSpinComplete !== nextProps.onSpinComplete) return false
  if (prevProps.onSpinStart !== nextProps.onSpinStart) return false
  if (prevProps.componentVisibility !== nextProps.componentVisibility) return false

  return true
}

const WheelViewerInner: React.FC<WheelViewerProps> = ({
  assets,
  wheelWidth,
  segmentCount,
  prizeItems,
  winningSegmentIndex,
  onSpinComplete,
  onSpinStart,
  componentVisibility = {},
  animation,
}) => {
  // Reveal gate: held back while a popup open animation is in flight
  const contentRevealed = usePopupContentRevealed()
  const gatedContainerVariants = usePopupRevealVariants(animation?.containerVariants)

  const wheelData = assets.wheelData

  // Merge visibility with defaults
  const visibility = { ...DEFAULT_VISIBILITY, ...componentVisibility }

  // Component states
  const [headerState] = useState<HeaderState>('active')
  const [buttonSpinState, setButtonSpinState] = useState<ButtonSpinState>('default')

  // Track if initial animation has started - prevents re-applying 'hidden' on re-renders
  const hasAnimationStartedRef = useRef(false)

  // Reset animation tracking when animation ID changes (new animation selected)
  useEffect(() => {
    hasAnimationStartedRef.current = false
  }, [animation?.id])

  // Calculate content bounds at scale=1 — true visual extent including overflow
  const unscaledBounds = useMemo(() => {
    const fw = wheelData.frameSize.width
    const fh = wheelData.frameSize.height
    let minX = 0
    let minY = 0
    let maxX = fw
    let maxY = fh

    const expand = (b: { x: number; y: number; w: number; h: number }) => {
      minX = Math.min(minX, b.x - b.w / 2)
      minY = Math.min(minY, b.y - b.h / 2)
      maxX = Math.max(maxX, b.x + b.w / 2)
      maxY = Math.max(maxY, b.y + b.h / 2)
    }

    if (wheelData.header?.stateBounds) {
      const sb = wheelData.header.stateBounds
      expand(sb.active)
      expand(sb.success)
      expand(sb.fail)
    }
    if (wheelData.wheelBg?.bounds) expand(wheelData.wheelBg.bounds)
    if (wheelData.wheelTop1?.bounds) expand(wheelData.wheelTop1.bounds)
    if (wheelData.wheelTop2?.bounds) expand(wheelData.wheelTop2.bounds)
    if (wheelData.buttonSpin?.stateBounds) {
      const sb = wheelData.buttonSpin.stateBounds
      expand(sb.default)
      expand(sb.spinning)
    }
    if (wheelData.pointer?.bounds) expand(wheelData.pointer.bounds)

    return { minX, minY, width: maxX - minX, height: maxY - minY }
  }, [wheelData])

  // Scale so full content bounds width fits the container
  const scale = useMemo(() => {
    return wheelWidth / unscaledBounds.width
  }, [wheelWidth, unscaledBounds.width])

  // Canvas offset — positions the frame within the larger content area
  const canvasOffsetLeft = Math.abs(Math.min(0, unscaledBounds.minX)) * scale
  const canvasOffsetTop = Math.abs(Math.min(0, unscaledBounds.minY)) * scale

  // Scaled content bounds dimensions (for wrapper sizing)
  const scaledWidth = unscaledBounds.width * scale
  const scaledHeight = unscaledBounds.height * scale

  // Wheel spin state machine
  const wheelStateMachine = useWheelStateMachine({
    segmentCount,
    winningSegmentIndex,
    onSpinComplete: useCallback(
      (segment: number) => {
        setButtonSpinState('default')
        onSpinComplete?.(segment)
      },
      [onSpinComplete],
    ),
  })

  // Handle spin button click
  const handleSpin = useCallback(() => {
    if (wheelStateMachine.isSpinning) return
    setButtonSpinState('spinning')
    onSpinStart?.()
    wheelStateMachine.startSpin()
  }, [wheelStateMachine, onSpinStart])

  // Get current header image
  const currentHeaderImage = assets.headerImages?.[headerState]

  // Get current button image
  const currentButtonImage =
    buttonSpinState === 'default' ? assets.buttonSpinImages?.default : assets.buttonSpinImages?.spinning

  // Frame dimensions (for the canvas element, not the wrapper)
  const frameScaledWidth = wheelData.frameSize.width * scale
  const frameScaledHeight = wheelData.frameSize.height * scale

  // ============================================================================
  // MAIN RENDER - Matches QuestlineViewer structure EXACTLY
  // - Wrapper div between LazyMotion and m.div
  // - Background as regular div (NOT animated)
  // - Style via CSS custom properties
  // ============================================================================

  return (
    <LazyMotion features={domAnimation}>
      {/* Wrapper — sized to full content bounds (including overflow) */}
      <div
        className='wheel-container-wrapper'
        style={sx({
          position: 'relative',
          width: `${String(scaledWidth)}px`,
          height: `${String(scaledHeight)}px`,
        })}
      >
        <m.div
          key={animation?.id || 'default-animation'}
          data-testid='wheel-viewer'
          className='wheel-viewer wheel-canvas'
          style={sx({
            position: 'absolute',
            width: `${String(frameScaledWidth)}px`,
            height: `${String(frameScaledHeight)}px`,
            top: `${String(canvasOffsetTop)}px`,
            left: `${String(canvasOffsetLeft)}px`,
            overflow: 'visible',
          })}
          initial={hasAnimationStartedRef.current ? false : 'hidden'}
          animate={contentRevealed ? 'visible' : 'hidden'}
          variants={gatedContainerVariants}
          onAnimationStart={() => {
            hasAnimationStartedRef.current = true
          }}
        >
          <WheelViewerLayers
            animation={animation}
            assets={assets}
            buttonSpinState={buttonSpinState}
            currentButtonImage={currentButtonImage}
            currentHeaderImage={currentHeaderImage}
            handleSpin={handleSpin}
            headerState={headerState}
            prizeItems={prizeItems}
            scale={scale}
            segmentCount={segmentCount}
            visibility={visibility}
            wheelSpin={wheelStateMachine}
          />
        </m.div>
      </div>
    </LazyMotion>
  )
}

// Export memoized version to prevent animation restarts on parent re-renders
export const WheelViewer = React.memo(WheelViewerInner, arePropsEqual)
