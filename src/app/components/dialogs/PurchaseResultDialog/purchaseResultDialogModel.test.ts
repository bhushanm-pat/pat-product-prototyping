import { describe, expect, it } from 'vitest'

import {
  PURCHASE_RESULT_CONFETTI_COLORS,
  createPurchaseResultConfetti,
} from '@/app/components/dialogs/PurchaseResultDialog/purchaseResultDialogModel'

const ZERO_RNG = () => 0

describe('purchaseResultDialogModel', () => {
  it('creates deterministic purchase confetti when rng is injected', () => {
    const particles = createPurchaseResultConfetti(ZERO_RNG)

    expect(particles).toHaveLength(20)
    expect(particles[0]).toEqual({
      id: 0,
      x: 0,
      delay: 0,
      color: PURCHASE_RESULT_CONFETTI_COLORS[0],
    })
  })
})
