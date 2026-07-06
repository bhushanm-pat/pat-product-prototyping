import { describe, expect, it } from 'vitest'

import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import type { RevealAnimation } from '@/app/animations/revealAnimations'

describe('applyAnimationParameters', () => {
  it('applies timing, spring, wobble, and orbital parameters without mutating the base animation', () => {
    const baseAnimation: RevealAnimation = {
      containerVariants: {
        visible: {
          rotate: [10, -10],
          scale: [0, 1, 1.5],
          transition: { delayChildren: 0.1, duration: 2, staggerChildren: 0.1 },
        },
      },
      description: 'Test animation',
      id: 'fade-slide',
      layer1Variants: {
        visible: {
          transition: { damping: 5, mass: 1, stiffness: 20, type: 'spring' },
          x: 100,
        },
      },
      layer2Variants: {},
      layer3Variants: {},
      name: 'Test',
    }

    const result = applyAnimationParameters(baseAnimation, {
      delayChildren: 0.4,
      durationScale: 2,
      orbital: { orbitDistance: 50 },
      spring: { damping: 20, mass: 2, stiffness: 100 },
      staggerChildren: 0.3,
      wobble: { wobbleIntensity: 0.5 },
    })

    expect(result.containerVariants.visible).toMatchObject({
      rotate: [5, -5],
      scale: [0, 1, 1.25],
      transition: { delayChildren: 0.4, duration: 4, staggerChildren: 0.3 },
    })
    expect(result.layer1Variants.visible).toMatchObject({
      transition: { damping: 10, mass: 2, stiffness: 25, type: 'spring' },
      x: 50,
    })
    expect(baseAnimation.containerVariants.visible).toMatchObject({
      rotate: [10, -10],
      scale: [0, 1, 1.5],
      transition: { delayChildren: 0.1, duration: 2, staggerChildren: 0.1 },
    })
  })
})
