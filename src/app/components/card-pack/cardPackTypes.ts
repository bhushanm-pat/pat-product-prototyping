/**
 * Card Pack Types & Constants
 *
 * Shared types and constants used across pack opening sub-components.
 */

export type PackPhase = 'arrival' | 'anticipation' | 'burst' | 'fan' | 'flip' | 'idle'

export type CardRarity = 1 | 2 | 3 | 4 | 5

export type CardData = {
  id: number
  name: string
  rarity: CardRarity
  frontImage: string
  setId?: string
  isNew?: boolean
}

export type FanPosition = { x: number; y: number; rotate: number }

export type ConfettiData = {
  id: number
  angle: number
  distance: number
  rotation: number
  size: number
}

export const RARITY_COLORS: Record<CardRarity, { primary: string; glow: string }> = {
  1: {
    primary: 'var(--color-base-70)',
    glow: 'color-mix(in oklch, var(--color-base-70) 40%, transparent)',
  },
  2: {
    primary: 'var(--color-success)',
    glow: 'color-mix(in oklch, var(--color-success) 40%, transparent)',
  },
  3: {
    primary: 'color-mix(in oklch, var(--color-info) 60%, var(--color-pink-400))',
    glow: 'color-mix(in oklch, var(--color-info) 40%, transparent)',
  },
  4: {
    primary: 'var(--color-warning)',
    glow: 'color-mix(in oklch, var(--color-warning) 40%, transparent)',
  },
  5: {
    primary: 'var(--color-pink-bright)',
    glow: 'color-mix(in oklch, var(--color-pink-bright) 40%, transparent)',
  },
}

export const FAN_POSITIONS: FanPosition[] = [
  { x: -116, y: 20, rotate: -12 },
  { x: -58, y: 6, rotate: -6 },
  { x: 0, y: -8, rotate: 0 },
  { x: 58, y: 6, rotate: 6 },
  { x: 116, y: 20, rotate: 12 },
]
