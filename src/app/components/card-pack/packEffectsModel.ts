import type { ConfettiData } from './cardPackTypes'

const SHAKE_STEPS = 30
const SHAKE_SEED = 0x5eed
const ARRIVAL_DUST_COUNT = 5
const EDGE_SPARK_COUNT = 4
const TEAR_DEBRIS_COUNT = 7

const TEAR_EDGE = [
  [0, 30],
  [5, 24],
  [10, 31],
  [16, 22],
  [22, 29],
  [28, 34],
  [35, 23],
  [42, 30],
  [48, 21],
  [55, 32],
  [62, 25],
  [68, 34],
  [75, 22],
  [82, 31],
  [88, 24],
  [94, 33],
  [100, 27],
] as const

type RngFunction = () => number

export interface ArrivalDustParticle {
  endX: number
  endY: number
  id: number
  size: number
  transitionDelay: number
}

export interface EdgeSparkParticle {
  delay: number
  endX: number
  endY: number
  id: number
  size: number
  startX: number
  startY: number
}

export interface SeamCrack {
  delay: number
  id: number
  len: number
  rotate: number
  x: string
}

export interface TearDebrisParticle {
  delay: number
  endX: number
  endY: number
  id: number
  isSparkle: boolean
  rotation: number
  size: number
  x: number
}

export interface ConfettiMotion {
  delay: number
  duration: number
  endX: number
  endY: number
  id: number
  rotation: number
  size: number
}

/** Clip path for the torn top flap of the pack wrapper. */
export const TEAR_FLAP_CLIP = `polygon(0% 0%, 100% 0%, ${[...TEAR_EDGE]
  .reverse()
  .map(([x, y]) => `${String(x)}% ${String(y)}%`)
  .join(', ')})`

/** Clip path for the remaining lower body of the pack wrapper. */
export const TEAR_BODY_CLIP = `polygon(${TEAR_EDGE.map(([x, y]) => `${String(x)}% ${String(y)}%`).join(', ')}, 100% 100%, 0% 100%)`

/** Stable anticipation shake keyframes for one pack-opening session. */
export const SHAKE_KEYFRAMES = createShakeKeyframes(createSeededRng(SHAKE_SEED))

/** Static crack geometry drawn along the pack seam. */
export const SEAM_CRACKS: SeamCrack[] = [
  { id: 0, x: '30%', rotate: -25, len: 16, delay: 0.3 },
  { id: 1, x: '65%', rotate: 18, len: 22, delay: 0.55 },
  { id: 2, x: '45%', rotate: -40, len: 18, delay: 0.8 },
]

/**
 * Creates one arrival dust burst.
 */
export function createArrivalDustParticles(rng: RngFunction = Math.random): ArrivalDustParticle[] {
  return Array.from({ length: ARRIVAL_DUST_COUNT }, (_, i) => {
    const angle = (150 + (i / (ARRIVAL_DUST_COUNT - 1)) * 240) * (Math.PI / 180)
    const dist = 20 + rng() * 30
    return {
      id: i,
      endX: Math.cos(angle) * dist,
      endY: Math.sin(angle) * Math.abs(Math.sin(angle)) * dist * 0.6,
      size: 3 + rng() * 3,
      transitionDelay: 0.55 + rng() * 0.06,
    }
  })
}

/**
 * Creates edge sparks that shoot away from the tearing seam.
 */
export function createEdgeSparkParticles(rng: RngFunction = Math.random): EdgeSparkParticle[] {
  const packWidth = 72
  const seamY = -20

  return Array.from({ length: EDGE_SPARK_COUNT }, (_, i) => {
    const side = i % 2 === 0 ? 1 : -1
    const startX = side * (packWidth * 0.3 + rng() * packWidth * 0.7)
    const startY = seamY + (rng() - 0.5) * 20
    return {
      id: i,
      startX,
      startY,
      endX: startX + side * (15 + rng() * 25),
      endY: startY - 10 - rng() * 30,
      size: 6 + rng() * 6,
      delay: 0.2 + i * 0.2,
    }
  })
}

/**
 * Creates debris particles released when the wrapper tears open.
 */
export function createTearDebrisParticles(rng: RngFunction = Math.random): TearDebrisParticle[] {
  return Array.from({ length: TEAR_DEBRIS_COUNT }, (_, i) => {
    const spread = (i / (TEAR_DEBRIS_COUNT - 1)) * 140 - 70
    const isSparkle = i % 3 === 0
    return {
      id: i,
      x: spread + (rng() - 0.5) * 20,
      endX: spread * 1.4 + (rng() - 0.5) * 30,
      endY: -40 - rng() * 60,
      size: isSparkle ? 8 + rng() * 6 : 3 + rng() * 4,
      isSparkle,
      rotation: (rng() - 0.5) * 180,
      delay: rng() * 0.1,
    }
  })
}

/**
 * Resolves one confetti particle's static motion values for a render pass.
 */
export function createConfettiMotion(confetti: ConfettiData, rng: RngFunction = Math.random): ConfettiMotion {
  return {
    id: confetti.id,
    endX: Math.cos(confetti.angle) * confetti.distance,
    endY: Math.sin(confetti.angle) * confetti.distance + 25,
    rotation: confetti.rotation,
    size: confetti.size,
    duration: 0.55 + rng() * 0.25,
    delay: rng() * 0.12,
  }
}

function createShakeKeyframes(rng: RngFunction) {
  const x: number[] = []
  const y: number[] = []
  const rot: number[] = []
  const sx: number[] = []
  for (let i = 0; i <= SHAKE_STEPS; i++) {
    const t = i / SHAKE_STEPS
    const amp = 1 + t * 5
    const rotAmp = 0.3 + t * 1.7
    const sign = i % 2 === 0 ? 1 : -1
    const jitter = 0.6 + rng() * 0.4
    x.push(sign * amp * jitter * (0.8 + rng() * 0.4))
    y.push(-sign * amp * jitter * 0.5)
    rot.push(sign * rotAmp * jitter)
    sx.push(1 + (i % 2 === 0 ? t * 0.04 : 0))
  }
  x[SHAKE_STEPS] = 0
  y[SHAKE_STEPS] = 0
  rot[SHAKE_STEPS] = 0
  sx[SHAKE_STEPS] = 1
  return { x, y, rot, sx }
}

function createSeededRng(seed: number): RngFunction {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}
