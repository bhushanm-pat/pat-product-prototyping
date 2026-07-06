import { describe, expect, it } from 'vitest'

import {
  createFireworkBursts,
  createFireworkBurstsForTrigger,
  createInitialFireworkShadow,
  getFireworkTotalDuration,
  particlesToBoxShadow,
} from '@/app/components/rewards/celebrations/FireworkOverlay/fireworkOverlayModel'

const ZERO_RNG = () => 0

describe('fireworkOverlayModel', () => {
  it('creates deterministic bursts when rng is injected', () => {
    const [burst] = createFireworkBursts(1, 1, 100, 60, 3, ZERO_RNG)

    expect(burst).toEqual({
      id: 0,
      posX: 15,
      posY: 10,
      delay: 0,
      particlesBefore: [{ x: -50, y: -50, hue: 0 }],
      particlesAfter: [{ x: -50, y: -50, hue: 0 }],
      imageParticles: [
        {
          id: 0,
          x: -50,
          y: -50,
          rotation: -360,
          scale: 0.5,
          imageIndex: 0,
          delay: 0,
        },
      ],
    })
  })

  it('serializes firework particles into box-shadow entries', () => {
    expect(particlesToBoxShadow([{ x: 4, y: -8, hue: 120 }])).toBe('4px -8px oklch(70% 0.25 120)')
  })

  it('creates stable but distinct bursts per trigger', () => {
    expect(createFireworkBurstsForTrigger(3, 1, 1, 100, 60, 3)).toEqual(
      createFireworkBurstsForTrigger(3, 1, 1, 100, 60, 3),
    )
    expect(createFireworkBurstsForTrigger(4, 1, 1, 100, 60, 3)).not.toEqual(
      createFireworkBurstsForTrigger(3, 1, 1, 100, 60, 3),
    )
  })

  it('creates initial shadows and total duration from config', () => {
    expect(createInitialFireworkShadow(2)).toBe('0 0 oklch(100% 0 0), 0 0 oklch(100% 0 0)')
    expect(getFireworkTotalDuration(3, 2)).toBe(5100)
  })
})
