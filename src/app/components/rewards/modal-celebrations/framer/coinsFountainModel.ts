/** Animation easing curves from design spec. */
export const COIN_FOUNTAIN_EASINGS = {
  anticipationCompress: [0.6, 0.04, 0.98, 0.34] as const,
  burstLaunch: [0.34, 1.56, 0.64, 1] as const,
  apexSlow: [0.22, 1, 0.36, 1] as const,
  sparkleFlash: [0.68, -0.55, 0.265, 1.55] as const,
  glowPulse: [0.4, 0.0, 0.2, 1] as const,
}

/**
 * Colors for coin fountain animation.
 * Uses CSS custom properties from tokens.css for consistency.
 */
export const COIN_FOUNTAIN_COLORS = {
  goldPrimary: 'var(--color-gold-primary)',
  goldAccent: 'var(--color-gold-accent)',
  yellowBright: 'var(--color-yellow-bright)',
  yellowPale: 'var(--color-yellow-pale)',
  whiteSparkle: 'var(--color-sparkle-white)',
}

const GRAVITY = 980
const PARTICLES_PER_COIN = 3
const SPARKLE_COUNT = 20
const PRE_BURST_PARTICLE_COUNT = 8

type RngFunction = () => number

export interface CoinData {
  angle: number
  apexTime: number
  apexX: number
  apexY: number
  delay: number
  id: number
  landY: number
  rotationSpeed: number
  size: number
  velocity: number
}

export interface ParticleData {
  coinId: number
  color: string
  id: number
  offsetAngle: number
  offsetDistance: number
  opacity: number
  size: number
}

export interface SparkleData {
  id: number
  rotation: number
  size: number
  x: number
  y: number
}

export interface PreBurstParticleData {
  angle: number
  distance: number
  id: number
  size: number
}

interface CoinTrajectoryOptions {
  coinCount: number
  originX: number
  originY: number
}

/**
 * Creates all coin trajectories for one fountain trigger.
 */
export function createCoinTrajectories(
  { coinCount, originX, originY }: CoinTrajectoryOptions,
  rng: RngFunction = Math.random,
): CoinData[] {
  return Array.from({ length: coinCount }, (_, i) => {
    const angle = 30 + rng() * 120
    const velocity = 600 + rng() * 500
    const size = 60 + rng() * 60
    const rotationSpeed = 180 + rng() * 360
    const delay = 0.12 + i * 0.008
    const angleRad = (angle * Math.PI) / 180
    const vx = Math.cos(angleRad) * velocity
    const vy = Math.sin(angleRad) * velocity
    const timeToApex = vy / GRAVITY
    const apexX = originX + vx * timeToApex
    const apexY = originY - (vy * timeToApex - 0.5 * GRAVITY * timeToApex * timeToApex)

    return {
      id: i,
      angle,
      velocity,
      size,
      rotationSpeed,
      delay,
      apexX,
      apexY,
      apexTime: delay + timeToApex,
      landY: originY,
    }
  })
}

/**
 * Creates trailing particles attached to coin paths.
 */
export function createCoinParticles(coins: readonly CoinData[], rng: RngFunction = Math.random): ParticleData[] {
  const particleColors = [
    COIN_FOUNTAIN_COLORS.goldPrimary,
    COIN_FOUNTAIN_COLORS.goldAccent,
    COIN_FOUNTAIN_COLORS.yellowBright,
    COIN_FOUNTAIN_COLORS.yellowPale,
  ]

  return coins.flatMap((coin) =>
    Array.from({ length: PARTICLES_PER_COIN }, (_, i) => ({
      id: coin.id * PARTICLES_PER_COIN + i,
      color: particleColors[randomIndex(particleColors.length, rng)] ?? COIN_FOUNTAIN_COLORS.goldPrimary,
      size: 4 + rng() * 8,
      offsetAngle: coin.angle + (rng() - 0.5) * 30,
      offsetDistance: 10 + rng() * 20,
      coinId: coin.id,
      opacity: 0.4 + rng() * 0.4,
    })),
  )
}

/**
 * Samples apex sparkles from the generated coin paths.
 */
export function createCoinSparkles(coins: readonly CoinData[], rng: RngFunction = Math.random): SparkleData[] {
  return shuffled(coins, rng)
    .slice(0, SPARKLE_COUNT)
    .map((coin, i) => ({
      id: i,
      x: coin.apexX + (rng() - 0.5) * 40,
      y: coin.apexY + (rng() - 0.5) * 40,
      size: 8,
      rotation: rng() * 360,
    }))
}

/**
 * Creates the short anticipation burst around the origin.
 */
export function createPreBurstParticles(rng: RngFunction = Math.random): PreBurstParticleData[] {
  return Array.from({ length: PRE_BURST_PARTICLE_COUNT }, (_, i) => ({
    id: i,
    angle: (i * 360) / PRE_BURST_PARTICLE_COUNT,
    distance: 30 + rng() * 20,
    size: 6,
  }))
}

function shuffled<T>(items: readonly T[], rng: RngFunction): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1, rng)
    const item = out[i] as T
    out[i] = out[j] as T
    out[j] = item
  }
  return out
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}
