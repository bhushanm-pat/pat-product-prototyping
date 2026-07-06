import { describe, expect, it } from 'vitest'

import {
  COIN_FOUNTAIN_COLORS,
  createCoinParticles,
  createCoinSparkles,
  createCoinTrajectories,
  createPreBurstParticles,
} from '@/app/components/rewards/modal-celebrations/framer/coinsFountainModel'

const ZERO_RNG = () => 0

describe('coinsFountainModel', () => {
  it('creates deterministic coin trajectories when rng is injected', () => {
    const [coin] = createCoinTrajectories({ coinCount: 1, originX: 0, originY: 100 }, ZERO_RNG)

    expect(coin?.angle).toBe(30)
    expect(coin?.velocity).toBe(600)
    expect(coin?.size).toBe(60)
    expect(coin?.rotationSpeed).toBe(180)
    expect(coin?.apexX).toBeCloseTo(159.066, 3)
    expect(coin?.apexY).toBeCloseTo(54.082, 3)
  })

  it('creates deterministic trail particles when rng is injected', () => {
    const [coin] = createCoinTrajectories({ coinCount: 1, originX: 0, originY: 100 }, ZERO_RNG)
    const particles = createCoinParticles(coin ? [coin] : [], ZERO_RNG)

    expect(particles[0]).toEqual({
      id: 0,
      color: COIN_FOUNTAIN_COLORS.goldPrimary,
      size: 4,
      offsetAngle: 15,
      offsetDistance: 10,
      coinId: 0,
      opacity: 0.4,
    })
  })

  it('creates deterministic apex sparkles when rng is injected', () => {
    const [coin] = createCoinTrajectories({ coinCount: 1, originX: 0, originY: 100 }, ZERO_RNG)
    const sparkles = createCoinSparkles(coin ? [coin] : [], ZERO_RNG)

    expect(sparkles[0]?.x).toBeCloseTo(139.066, 3)
    expect(sparkles[0]?.y).toBeCloseTo(34.082, 3)
    expect(sparkles[0]?.rotation).toBe(0)
  })

  it('creates deterministic pre-burst particles when rng is injected', () => {
    const particles = createPreBurstParticles(ZERO_RNG)

    expect(particles).toHaveLength(8)
    expect(particles[1]).toEqual({ id: 1, angle: 45, distance: 30, size: 6 })
  })
})
