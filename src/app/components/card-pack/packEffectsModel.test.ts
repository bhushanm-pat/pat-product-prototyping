import { describe, expect, it } from 'vitest'

import {
  SHAKE_KEYFRAMES,
  createArrivalDustParticles,
  createConfettiMotion,
  createEdgeSparkParticles,
  createTearDebrisParticles,
} from '@/app/components/card-pack/packEffectsModel'

const ZERO_RNG = () => 0

describe('packEffectsModel', () => {
  it('creates deterministic arrival dust when rng is injected', () => {
    const particles = createArrivalDustParticles(ZERO_RNG)

    expect(particles).toHaveLength(5)
    expect(particles[0]?.endX).toBeCloseTo(-17.3205, 4)
    expect(particles[0]?.endY).toBeCloseTo(3, 4)
    expect(particles[0]?.size).toBe(3)
    expect(particles[0]?.transitionDelay).toBe(0.55)
  })

  it('creates deterministic edge sparks when rng is injected', () => {
    const sparks = createEdgeSparkParticles(ZERO_RNG)

    expect(sparks[0]).toEqual({
      id: 0,
      startX: 21.599999999999998,
      startY: -30,
      endX: 36.599999999999994,
      endY: -40,
      size: 6,
      delay: 0.2,
    })
  })

  it('creates deterministic tear debris when rng is injected', () => {
    const debris = createTearDebrisParticles(ZERO_RNG)

    expect(debris[0]).toEqual({
      id: 0,
      x: -80,
      endX: -113,
      endY: -40,
      size: 8,
      isSparkle: true,
      rotation: -90,
      delay: 0,
    })
  })

  it('creates deterministic confetti motion when rng is injected', () => {
    const motion = createConfettiMotion({ id: 7, angle: Math.PI / 2, distance: 80, rotation: 45, size: 4 }, ZERO_RNG)

    expect(motion.endX).toBeCloseTo(0, 6)
    expect(motion).toMatchObject({
      id: 7,
      endY: 105,
      rotation: 45,
      size: 4,
      duration: 0.55,
      delay: 0,
    })
  })

  it('exports a stable seeded shake timeline', () => {
    expect(SHAKE_KEYFRAMES.x).toHaveLength(31)
    expect(SHAKE_KEYFRAMES.y).toHaveLength(31)
    expect(SHAKE_KEYFRAMES.rot).toHaveLength(31)
    expect(SHAKE_KEYFRAMES.sx).toHaveLength(31)
    expect(SHAKE_KEYFRAMES.x.at(-1)).toBe(0)
    expect(SHAKE_KEYFRAMES.sx.at(-1)).toBe(1)
  })
})
