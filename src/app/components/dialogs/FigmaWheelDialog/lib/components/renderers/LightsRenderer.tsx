/**
 * LightsRenderer - Displays animated decorative light bulbs around the wheel
 *
 * Features carnival-style alternating animations (even/odd bulbs)
 * and sequential chase animation during spinning.
 */

import React, { useMemo } from 'react'
import type { CSSProperties } from 'react'
import type { LightsComponent, CenterComponent } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import styles from '@/app/components/dialogs/FigmaWheelDialog/lib/styles/lights.module.css'

interface LightsRendererProps {
  lights?: LightsComponent
  center?: CenterComponent
  scale: number
  isSpinning?: boolean
}

/**
 * Generate color variations from a base color for bulb states
 * Matches production implementation with full opacity range
 */
function generateColorVariations(baseColor: string): Record<string, string> {
  // Default to a warm yellow if no color provided
  const hex = (baseColor || '#ffcc00').replace('#', '')

  // Parse RGB values
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  // Generate "off" state (much darker version - 15% brightness)
  const offR = Math.floor(r * 0.15)
  const offG = Math.floor(g * 0.15)
  const offB = Math.floor(b * 0.15)

  return {
    bulbOn: baseColor || '#ffcc00',
    bulbOff: `rgba(${String(offR)}, ${String(offG)}, ${String(offB)}, 0.7)`,
    bulbOnGlow80: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.8)`,
    bulbOnGlow70: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.7)`,
    bulbOnGlow60: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.6)`,
    bulbOnGlow50: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.5)`,
    bulbOnGlow45: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.45)`,
    bulbOnGlow35: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.35)`,
    bulbOnGlow30: `rgba(${String(r)}, ${String(g)}, ${String(b)}, 0.3)`,
    bulbOffGlow35: `rgba(${String(offR)}, ${String(offG)}, ${String(offB)}, 0.35)`,
    bulbOffGlow30: `rgba(${String(offR)}, ${String(offG)}, ${String(offB)}, 0.3)`,
  }
}

/**
 * Sort positions counter-clockwise starting from the top
 */
function sortPositions(
  positions: Array<{ x: number; y: number }>,
  center?: CenterComponent,
): Array<{ x: number; y: number }> {
  if (!center || positions.length === 0) return positions

  return [...positions]
    .map((pos, index) => {
      const angle = (Math.atan2(pos.x - center.x, center.y - pos.y) * (180 / Math.PI) + 360) % 360
      return { pos, index, angle }
    })
    .sort((a, b) => b.angle - a.angle)
    .map((item) => item.pos)
}

/**
 * Renders the Lights Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LightsRenderer: React.FC<LightsRendererProps> = ({ lights, center, scale, isSpinning = false }) => {
  // Generate color variations for CSS variables
  const colorVars = useMemo(() => generateColorVariations(lights?.color ?? ''), [lights?.color])

  // Sort positions counter-clockwise
  const sortedPositions = useMemo(() => {
    if (lights?.positions == null || lights.positions.length === 0) return []
    return sortPositions(lights.positions, center)
  }, [lights?.positions, center])

  if (!lights || sortedPositions.length === 0) return null

  const containerStyle: CSSProperties = {
    '--bulb-on': colorVars.bulbOn,
    '--bulb-off': colorVars.bulbOff,
    '--bulb-on-glow80': colorVars.bulbOnGlow80,
    '--bulb-on-glow70': colorVars.bulbOnGlow70,
    '--bulb-on-glow60': colorVars.bulbOnGlow60,
    '--bulb-on-glow50': colorVars.bulbOnGlow50,
    '--bulb-on-glow45': colorVars.bulbOnGlow45,
    '--bulb-on-glow35': colorVars.bulbOnGlow35,
    '--bulb-on-glow30': colorVars.bulbOnGlow30,
    '--bulb-off-glow35': colorVars.bulbOffGlow35,
    '--bulb-off-glow30': colorVars.bulbOffGlow30,
    '--bulb-scale': scale,
  } as CSSProperties

  return (
    <div data-testid='lights-component' className={styles.lightsCircle} style={containerStyle}>
      <div className={styles.lightsContainer}>
        {sortedPositions.map((pos, index) => {
          const isEven = index % 2 === 0
          const left = pos.x * scale
          const top = pos.y * scale

          const wrapperClasses = [
            styles.bulbWrapper,
            isEven ? styles.even : styles.odd,
            isSpinning ? styles.spinning : '',
          ]
            .filter(Boolean)
            .join(' ')

          const wrapperStyle: CSSProperties = {
            left: `${String(left)}px`,
            top: `${String(top)}px`,
            '--bulb-index': index,
          } as CSSProperties

          return (
            <div key={`light-${String(index)}`} className={wrapperClasses} style={wrapperStyle}>
              <div className={styles.glowOuter} />
              <div className={styles.glowInner} />
              <div className={styles.bulb}>
                <div className={styles.filament} />
                <div className={styles.glassShine} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
