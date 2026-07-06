/**
 * Vignette — inner radial darkening layer used behind a reward card to add
 * depth and anchor it against the brand backdrop. Absolute-positioned and
 * pointer-events-none; caller controls stacking context.
 */

import React from 'react'

export interface VignetteProps {
  /** Optional className override for the wrapper. */
  className?: string
  /** Radial mask strength (0..1). Defaults to 0.7. */
  intensity?: number
}

/**
 * Renders the Vignette mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Vignette: React.FC<VignetteProps> = ({ className, intensity = 0.7 }) => {
  const bg = `radial-gradient(circle at center, transparent 35%, color-mix(in oklch, var(--color-accent-primary-25) ${String(
    Math.round(intensity * 100),
  )}%, transparent) 95%)`
  return (
    <div
      aria-hidden='true'
      className={`pointer-events-none absolute inset-0 ${className ?? ''}`}
      style={{ background: bg }}
    />
  )
}
