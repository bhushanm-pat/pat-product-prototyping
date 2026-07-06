import { describe, expect, it } from 'vitest'

import { validateFigmaWheelThemeJson } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/validation'

describe('validateFigmaWheelThemeJson', () => {
  it('requires an object with every root Figma wheel field', () => {
    expect(validateFigmaWheelThemeJson('[]')).toBe('Figma wheel JSON must be an object.')
    expect(validateFigmaWheelThemeJson('{"frameSize":{},"center":{}}')).toBe(
      'Missing required fields in JSON: buttonSpin.',
    )
    expect(validateFigmaWheelThemeJson('{"frameSize":{},"buttonSpin":{},"center":{}}')).toBeNull()
  })
})
