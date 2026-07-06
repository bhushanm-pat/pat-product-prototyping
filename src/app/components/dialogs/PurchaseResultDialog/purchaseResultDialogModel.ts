const PURCHASE_RESULT_CONFETTI_COUNT = 20

type RngFunction = () => number

export interface PurchaseResultConfettiParticle {
  color: string
  delay: number
  id: number
  x: number
}

export const PURCHASE_RESULT_CONFETTI_COLORS = [
  'var(--color-gold)',
  'var(--color-cyan-400)',
  'var(--color-success)',
  'var(--color-pink-500)',
] as const

/** Create confetti particles for one purchase-success dialog mount. */
export function createPurchaseResultConfetti(rng: RngFunction = Math.random): PurchaseResultConfettiParticle[] {
  return Array.from({ length: PURCHASE_RESULT_CONFETTI_COUNT }, (_, id) => ({
    id,
    x: rng() * 100,
    delay: rng() * 0.5,
    color:
      PURCHASE_RESULT_CONFETTI_COLORS[Math.floor(rng() * PURCHASE_RESULT_CONFETTI_COLORS.length)] ??
      PURCHASE_RESULT_CONFETTI_COLORS[0],
  }))
}
