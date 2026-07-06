/**
 * ButtonSpinRenderer - Displays the spin button with interactive states
 */

import React from 'react'
import type { ButtonSpinComponent, ButtonSpinState } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'
// guard removed — using explicit null checks

interface ButtonSpinRendererProps {
  buttonSpin?: ButtonSpinComponent
  currentState: ButtonSpinState
  buttonImage?: string
  scale: number
  onSpin: () => void
  isSpinning: boolean
}

/**
 * Renders the Button Spin Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ButtonSpinRenderer: React.FC<ButtonSpinRendererProps> = ({
  buttonSpin,
  currentState,
  buttonImage,
  scale,
  onSpin,
  isSpinning,
}) => {
  if (!buttonSpin || !buttonImage) return null

  const bounds = buttonSpin.stateBounds[currentState]

  const width = bounds.w * scale
  const height = bounds.h * scale
  const left = bounds.x * scale - width / 2
  const top = bounds.y * scale - height / 2

  return (
    <MotionEl.button
      data-testid='button-spin-component'
      data-spinning={isSpinning}
      onClick={onSpin}
      disabled={isSpinning}
      title={isSpinning ? 'Wheel is spinning...' : 'Click to spin the wheel!'}
      aria-label={isSpinning ? 'Wheel is spinning' : 'Spin the wheel'}
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        transform:
          bounds.rotation != null && bounds.rotation !== 0 ? `rotate(${String(bounds.rotation)}deg)` : undefined,
        transformOrigin: 'center center',
        zIndex: 18,
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: isSpinning ? 'not-allowed' : 'pointer',
        transition: 'transform 0.1s ease',
      })}
    >
      <img
        src={buttonImage}
        alt={`Spin button ${currentState}`}
        draggable={false}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
      />
    </MotionEl.button>
  )
}
