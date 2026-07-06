/**
 * RadialRays — slowly-rotating starburst background.
 *
 * Conic-gradient implementation keeps it purely CSS, no SVG, and picks up
 * brand tokens automatically. Meant to sit behind content as a halo.
 */

import React from 'react'
import { m, useReducedMotion } from 'motion/react'

export interface RadialRaysProps {
  /** Disc diameter in pixels. Defaults to 360. */
  size?: number
  /** Time for one full revolution in seconds. Defaults to 18. */
  rotationSec?: number
  /** Ray count (even numbers work best). Defaults to 14. */
  rayCount?: number
  /** Opacity of the rays overlay. Defaults to 0.35. */
  opacity?: number
}

/**
 * Renders the Radial Rays mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RadialRays: React.FC<RadialRaysProps> = ({
  size = 360,
  rotationSec = 18,
  rayCount = 14,
  opacity = 0.35,
}) => {
  const reduce = useReducedMotion()
  const sliceDeg = 360 / rayCount
  // Build a conic gradient with alternating transparent / tinted slices.
  const stops: string[] = []
  for (let i = 0; i < rayCount; i++) {
    const start = i * sliceDeg
    const mid = start + sliceDeg / 2
    const end = start + sliceDeg
    stops.push(`transparent ${String(start)}deg`)
    stops.push(`var(--color-accent-secondary) ${String(mid)}deg`)
    stops.push(`transparent ${String(end)}deg`)
  }
  const gradient = `conic-gradient(${stops.join(', ')})`

  return (
    <m.div
      aria-hidden='true'
      className='pointer-events-none absolute rounded-full'
      style={{
        width: `${String(size)}px`,
        height: `${String(size)}px`,
        left: '50%',
        top: '50%',
        marginLeft: `-${String(size / 2)}px`,
        marginTop: `-${String(size / 2)}px`,
        background: gradient,
        mixBlendMode: 'screen',
        opacity,
        maskImage: 'radial-gradient(circle, var(--color-base-0) 30%, transparent 75%)',
        WebkitMaskImage: 'radial-gradient(circle, var(--color-base-0) 30%, transparent 75%)',
      }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={reduce === true ? { opacity, scale: 1 } : { opacity, scale: 1, rotate: 360 }}
      transition={
        reduce === true
          ? { duration: 0.4 }
          : {
              opacity: { duration: 0.6 },
              scale: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              rotate: { duration: rotationSec, ease: 'linear', repeat: Infinity },
            }
      }
    />
  )
}
