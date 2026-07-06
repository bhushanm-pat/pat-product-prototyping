import type { CSSProperties } from 'react'
import type { ButtonState } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'

/**
 * Builds the shared fallback button style for Figma wheel result views.
 *
 * @param scale - Current result-view scale factor.
 * @param buttonState - Current button interaction state.
 * @returns Tokenized fallback button styles used when the Figma theme omits button styles.
 */
export function getFallbackResultButtonStyle(scale: number, buttonState: ButtonState): CSSProperties {
  return {
    border: 'none',
    borderRadius: `${String(Math.round(12 * scale))}px`,
    padding: `${String(Math.round(10 * scale))}px ${String(Math.round(20 * scale))}px`,
    fontSize: `${String(Math.round(14 * scale))}px`,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.2s ease',
    background: 'var(--color-base-100)',
    color: 'var(--color-base-0)',
    opacity: buttonState === 'hover' ? 0.92 : 1,
  }
}
