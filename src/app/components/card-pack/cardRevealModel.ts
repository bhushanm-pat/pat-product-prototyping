import type { CardRarity, FanPosition } from './cardPackTypes'

const STARBURST_POINTS = 12
const FLOAT_STEPS = 24
const FLOAT_Y_AMP = 4
const FLOAT_ROT_AMP = 0.8

export interface CardRevealFloatKeyframes {
  yKeys: number[]
  rotKeys: number[]
}

/** Motion particle emitted by a rarity burst. */
export interface RarityBurstParticle {
  id: number
  angle: number
  dist: number
  size: number
}

/** Split card ribbon text plus the multiline decision used by the reveal UI. */
export interface CardRibbonNameParts {
  line1: string
  line2: string
  multiLine: boolean
}

/** Input state used to derive the reveal card's pointer affordances. */
export interface FlipCardInteractionInput {
  anySelected: boolean
  collected: boolean
  flipped: boolean
  hasOnSelect: boolean
  idle: boolean
  selected: boolean
}

/** Pointer and stacking primitives for one reveal card slot. */
export interface FlipCardInteractionState {
  canTap: boolean
  cursor: 'pointer' | undefined
  pointerEvents: 'none' | undefined
  zIndex: 20 | undefined
}

/** Input state used to derive one reveal card slot's Motion values. */
export interface FlipCardSlotMotionInput {
  anySelected: boolean
  collected: boolean
  collectIndex: number
  fanDelay: number
  fanInDone: boolean
  position: FanPosition
  selected: boolean
}

/** Motion animate and transition primitives for one reveal card slot. */
export interface FlipCardSlotMotion {
  animate:
    | {
        opacity: [1, 0]
        rotate: [number, 0]
        scale: [1, 0.15]
        x: [number, number]
        y: [number, -320]
      }
    | {
        opacity: 1
        rotate: 0
        scale: 1.4
        x: 0
        y: -10
      }
    | {
        opacity: 0.3
        rotate: number
        scale: 0.88
        x: number
        y: number
      }
    | {
        opacity: 1
        rotate: number
        scale: 1
        x: number
        y: number
      }
    | {
        opacity: 1
        rotate: number
        scale: [0, 1.12, 1]
        x: number
        y: number
      }
  transition:
    | {
        delay: number
        duration: 0.65
        ease: readonly [0.4, 0, 1, 1]
      }
    | {
        damping: 26
        mass: 1
        stiffness: 260
        type: 'spring'
      }
    | {
        delay: number
        duration: 0.5
        ease: readonly [0.34, 1.56, 0.64, 1]
      }
}

function createStarburstClip() {
  const pts: string[] = []
  for (let i = 0; i < STARBURST_POINTS * 2; i++) {
    const angle = (i / (STARBURST_POINTS * 2)) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 === 0 ? 50 : 38
    const x = 50 + r * Math.cos(angle)
    const y = 50 + r * Math.sin(angle)
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`)
  }
  return `polygon(${pts.join(', ')})`
}

function createFloatKeyframes(): CardRevealFloatKeyframes {
  const yKeys: number[] = []
  const rotKeys: number[] = []
  for (let k = 0; k <= FLOAT_STEPS; k++) {
    const t = k / FLOAT_STEPS
    yKeys.push(FLOAT_Y_AMP * Math.sin(t * Math.PI * 2))
    rotKeys.push(FLOAT_ROT_AMP * Math.sin(t * Math.PI * 2))
  }
  return { yKeys, rotKeys }
}

function stableUnitNoise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/** CSS polygon used by the card-pack NEW badge. */
export const STARBURST_CLIP = createStarburstClip()

/** Duration in seconds for card idle bobbing. */
export const FLOAT_DURATION = 3.5

/** Precomputed idle bobbing keyframes shared by all revealed cards. */
export const FLOAT_KEYFRAMES = createFloatKeyframes()

/** Splits a card name into the exact ribbon lines used by the reveal component. */
export function splitCardRibbonName(name: string): CardRibbonNameParts {
  const words = name.split(' ')
  const multiLine = name.length > 11 && words.length >= 2
  const midpoint = Math.ceil(words.length / 2)

  return {
    line1: multiLine ? words.slice(0, midpoint).join(' ') : name,
    line2: multiLine ? words.slice(midpoint).join(' ') : '',
    multiLine,
  }
}

/** Resolves whether a reveal card can be tapped and how the slot should receive pointer input. */
export function getFlipCardInteractionState({
  idle,
  flipped,
  collected,
  hasOnSelect,
  selected,
  anySelected,
}: FlipCardInteractionInput): FlipCardInteractionState {
  const canTap = idle && flipped && !collected && hasOnSelect

  return {
    canTap,
    cursor: canTap && !anySelected ? 'pointer' : selected ? 'pointer' : undefined,
    pointerEvents: anySelected && !selected ? 'none' : undefined,
    zIndex: selected ? 20 : undefined,
  }
}

/** Converts a bob phase in radians into the Motion delay used by idle card floating. */
export function getFloatDelay(bobPhase: number): number {
  return (bobPhase / (Math.PI * 2)) * FLOAT_DURATION
}

/** Resolves the slot-level Motion values for one reveal card without reading React state directly. */
export function getFlipCardSlotMotion({
  collected,
  selected,
  anySelected,
  fanInDone,
  position,
  collectIndex,
  fanDelay,
}: FlipCardSlotMotionInput): FlipCardSlotMotion {
  if (collected) {
    return {
      animate: {
        x: [position.x, position.x * 0.3],
        y: [position.y, -320],
        scale: [1, 0.15],
        opacity: [1, 0],
        rotate: [position.rotate, 0],
      },
      transition: { duration: 0.65, delay: collectIndex * 0.08, ease: [0.4, 0, 1, 1] as const },
    }
  }

  if (selected) {
    return {
      animate: { x: 0, y: -10, scale: 1.4, opacity: 1, rotate: 0 },
      transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
    }
  }

  if (anySelected) {
    return {
      animate: { x: position.x, y: position.y, scale: 0.88, opacity: 0.3, rotate: position.rotate },
      transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
    }
  }

  if (fanInDone) {
    return {
      animate: { x: position.x, y: position.y, scale: 1, opacity: 1, rotate: position.rotate },
      transition: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
    }
  }

  return {
    animate: { x: position.x, y: position.y, scale: [0, 1.12, 1], opacity: 1, rotate: position.rotate },
    transition: { duration: 0.5, delay: fanDelay, ease: [0.34, 1.56, 0.64, 1] as const },
  }
}

/** Builds stable rarity burst particle motion data for a card rarity. */
export function createRarityBurstParticles(rarity: CardRarity): RarityBurstParticle[] {
  const particleCount = 3 + rarity * 3

  return Array.from({ length: particleCount }, (_, id) => {
    const baseSeed = rarity * 101 + id * 17
    const angle = (id / particleCount) * Math.PI * 2 + (stableUnitNoise(baseSeed) - 0.5) * 0.4
    const dist = 20 + rarity * 12 + stableUnitNoise(baseSeed + 1) * 10
    const size = 4 + stableUnitNoise(baseSeed + 2) * 6
    return { id, angle, dist, size }
  })
}
