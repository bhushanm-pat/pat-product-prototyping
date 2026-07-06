/**
 * Wheel Component - Production-faithful React wrapper
 *
 * Wraps the canvas-based WheelInteractive class ported from
 * @patrianna-ui-external/wheel-of-fortune
 */

import { useRef, useEffect, type PropsWithChildren } from 'react'
import { WheelInteractive } from '@/app/canvas'
import type {
  WheelProps as CanvasWheelProps,
  WheelPalettePartial,
  WheelConfigPartial,
  WheelSegmentEntry,
} from '@/app/canvas'

// FIXED wheel size
const WHEEL_W = 320
const WHEEL_H = WHEEL_W + 30 // 30px === paddingTop (pointer)

export interface WheelProps {
  /** Wheel segment data - array of arrays of segment entries */
  wheelData: WheelSegmentEntry[][]
  /** Index of winning segment (0-based) */
  winIndex: number
  /** Optional special segment indices for highlighting */
  specialSegments?: number[]
  /** Icon configuration for segments */
  icons?: CanvasWheelProps['icons']
  /** Color palette for wheel styling */
  palette?: WheelPalettePartial
  /** Wheel configuration (fonts, button, etc.) */
  config?: WheelConfigPartial
  /** Whether wheel should adapt to container size */
  adaptiveWheel?: boolean
  /** Container div props */
  wheelContainerProps?: React.HTMLAttributes<HTMLDivElement>
  /** Callback when spin animation completes */
  onAnimationEnd?: () => void
  /** Callback when user starts spinning */
  onSpinStart?: () => void
  /** Async function to get winning index (if not provided via winIndex) */
  getWinnerAsync?: () => Promise<number>
}

/**
 * Sets canvas attributes for adaptive sizing
 */
function setWheelNodeAttrs({ parentNode, node }: { parentNode: HTMLDivElement; node: HTMLCanvasElement }) {
  const { width } = parentNode.getBoundingClientRect()
  const aspectRatio = WHEEL_W / WHEEL_H
  const height = width / aspectRatio

  node.setAttribute('width', String(width))
  node.setAttribute('height', String(height))
  node.style.width = `${String(width)}px`
  node.style.height = `${String(height)}px`
}

/**
 * Gets canvas dimension attributes
 */
function getWheelNodeAttrs(w: number, h: number) {
  return {
    width: w || undefined,
    height: h || undefined,
    style: w && h ? { width: w, height: h } : undefined,
  }
}

/**
 * Renders the Wheel mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function Wheel({
  wheelData,
  winIndex,
  specialSegments,
  icons,
  palette,
  config,
  adaptiveWheel,
  wheelContainerProps,
  onAnimationEnd,
  onSpinStart,
  getWinnerAsync,
  children,
}: PropsWithChildren<WheelProps>) {
  const nodeRef = useRef<HTMLCanvasElement | null>(null)
  const parentNodeRef = useRef<HTMLDivElement | null>(null)
  const wheelInstanceRef = useRef<InstanceType<typeof WheelInteractive> | null>(new WheelInteractive())

  useEffect(() => {
    const node = nodeRef.current
    const parentNode = parentNodeRef.current
    const wheelInstance = wheelInstanceRef.current

    if (!node || !wheelData.length || !wheelInstance) {
      return
    }

    // Use requestAnimationFrame to ensure layout is complete before measuring
    const initWheel = () => {
      let scaleRatio = 1

      if (parentNode && adaptiveWheel) {
        const { width } = parentNode.getBoundingClientRect()
        // Use parent width directly to avoid timing issues
        if (width > 0) {
          setWheelNodeAttrs({ parentNode, node })
          scaleRatio = width / WHEEL_W
        }
      }

      // Ensure we have valid dimensions
      if (scaleRatio <= 0) {
        scaleRatio = 1
      }

      wheelInstance.init({
        node,
        data: {
          segments: wheelData,
          winIndex,
        },
        specialSegments,
        icons,
        palette,
        config,
        scaleRatio,
        onAnimationEnd,
        onSpinStart,
        getWinnerAsync,
      })

      // prevent excessive initialization
      wheelInstanceRef.current = null
    }

    // Double rAF ensures layout is fully complete
    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(initWheel)
    })

    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [
    adaptiveWheel,
    config,
    getWinnerAsync,
    icons,
    onAnimationEnd,
    onSpinStart,
    palette,
    specialSegments,
    wheelData,
    winIndex,
  ])

  const wheelProps = {
    ...getWheelNodeAttrs(WHEEL_W, WHEEL_H),
    ...(adaptiveWheel && {
      ...getWheelNodeAttrs(0, 0),
    }),
  }

  return (
    <div {...wheelContainerProps} className={`w-full ${wheelContainerProps?.className || ''}`}>
      {/* Parent ref needs w-full for adaptive sizing - no flex centering that collapses width */}
      <div className='relative w-full' ref={parentNodeRef}>
        <canvas ref={nodeRef} {...wheelProps} className='mx-auto block' />
        {children}
      </div>
    </div>
  )
}

export default Wheel
