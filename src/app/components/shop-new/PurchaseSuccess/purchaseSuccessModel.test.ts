import { describe, expect, it } from 'vitest'

import {
  PURCHASE_SUCCESS_PARTICLES,
  createLuckyDropStrikeParticles,
  createPurchaseSuccessParticles,
  isHeroLuckyDrop,
} from './purchaseSuccessModel'

describe('purchaseSuccessModel', () => {
  it('builds stable base purchase particles', () => {
    expect(PURCHASE_SUCCESS_PARTICLES).toEqual(createPurchaseSuccessParticles(20))
  })

  it('scales Lucky Drop strike particle counts by multiplier', () => {
    expect(createLuckyDropStrikeParticles(2)).toHaveLength(24)
    expect(createLuckyDropStrikeParticles(3)).toHaveLength(48)
    expect(createLuckyDropStrikeParticles(5)).toHaveLength(80)
  })

  it('uses hero treatment only for 5x Lucky Drop strikes', () => {
    expect(isHeroLuckyDrop({ multiplier: 5, bonusGc: 4000 })).toBe(true)
    expect(isHeroLuckyDrop({ multiplier: 3, bonusGc: 2000 })).toBe(false)
    expect(isHeroLuckyDrop(null)).toBe(false)
  })
})
