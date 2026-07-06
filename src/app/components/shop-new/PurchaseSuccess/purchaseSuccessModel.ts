import type { LuckyDrop } from '@/app/stores/offers/useLuckyDropStore'

export interface PurchaseSuccessParticle {
  id: number
  targetX: number
  targetY: number
  rotation: number
  scale: number
}

export const COUNT_UP_DELAY_MS = 200
export const COUNT_UP_DURATION_MS = 700
/** The strike fires when the purchased-GC counter finishes — one narrative beat. */
export const STRIKE_BEAT_MS = COUNT_UP_DELAY_MS + COUNT_UP_DURATION_MS

const BASE_PARTICLE_COUNT = 20
const STRIKE_PARTICLE_COUNT: Record<LuckyDrop['multiplier'], number> = { 2: 24, 3: 48, 5: 80 }

function stableUnitNoise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/** Builds stable radial particle motion for purchase-complete celebrations. */
export function createPurchaseSuccessParticles(count: number, seedOffset = 0): PurchaseSuccessParticle[] {
  return Array.from({ length: count }, (_, id) => {
    const seed = seedOffset * 101 + id * 17
    const angle = (id / count) * Math.PI * 2 + (stableUnitNoise(seed) - 0.5) * 0.3
    const distance = 60 + stableUnitNoise(seed + 1) * 80
    return {
      id,
      targetX: Math.cos(angle) * distance,
      targetY: Math.sin(angle) * distance - 30,
      rotation: stableUnitNoise(seed + 2) * 720 - 360,
      scale: 0.4 + stableUnitNoise(seed + 3) * 0.6,
    }
  })
}

export const PURCHASE_SUCCESS_PARTICLES = createPurchaseSuccessParticles(BASE_PARTICLE_COUNT)

/** Builds the larger Lucky Drop strike particle burst for a multiplier. */
export function createLuckyDropStrikeParticles(multiplier: LuckyDrop['multiplier']): PurchaseSuccessParticle[] {
  return createPurchaseSuccessParticles(STRIKE_PARTICLE_COUNT[multiplier], multiplier)
}

/** Returns whether a Lucky Drop should use the 5x hero presentation. */
export function isHeroLuckyDrop(luckyDrop: LuckyDrop | null | undefined): boolean {
  return luckyDrop?.multiplier === 5
}
