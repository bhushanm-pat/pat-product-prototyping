import { describe, expect, it } from 'vitest'

import { defaultAnimationParameters } from '@/app/types/animationParameters'
import {
  animationParamsMatchPreset,
  REVEAL_ANIMATION_PRESETS,
} from '@/demo-ui/components/sections/revealAnimationsModel'

describe('revealAnimationsModel', () => {
  it('matches a preset only when nested parameter records exactly match', () => {
    const bouncePreset = REVEAL_ANIMATION_PRESETS.find((preset) => preset.id === 'bounce')
    if (bouncePreset === undefined) throw new Error('Expected the bounce reveal animation preset to exist')

    const bounceDefaults = defaultAnimationParameters[bouncePreset.type]

    expect(
      animationParamsMatchPreset(
        {
          ...bounceDefaults,
          durationScale: bouncePreset.durationScale ?? bounceDefaults.durationScale,
          staggerChildren: bouncePreset.staggerChildren ?? bounceDefaults.staggerChildren,
          wobble: { wobbleIntensity: bouncePreset.wobbleIntensity },
        },
        bouncePreset,
      ),
    ).toBe(true)

    expect(
      animationParamsMatchPreset(
        {
          ...bounceDefaults,
          durationScale: bouncePreset.durationScale ?? bounceDefaults.durationScale,
          staggerChildren: bouncePreset.staggerChildren ?? bounceDefaults.staggerChildren,
          wobble: { wobbleIntensity: bouncePreset.wobbleIntensity, extra: 1 },
        },
        bouncePreset,
      ),
    ).toBe(false)
  })
})
