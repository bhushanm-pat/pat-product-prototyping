import { describe, expect, it } from 'vitest'

import { coerceLoadedTheme } from './types'

describe('random reward theme model', () => {
  it('coerces a loaded theme when name or feature key identifies the row', () => {
    expect(
      coerceLoadedTheme({
        code: 'theme-code',
        details_json: { rarity: 'gold' },
        featureKey: 'summer_chest',
        mini_game_type_feature_key: 'mystery_chest',
        name: '',
      }),
    ).toMatchObject({
      code: 'theme-code',
      detailsJson: '{\n  "rarity": "gold"\n}',
      featureKey: 'summer_chest',
      miniGameTypeFeatureKey: 'mystery_chest',
      name: '',
    })
  })

  it('returns null when no identifying string is present', () => {
    expect(coerceLoadedTheme({ name: '', featureKey: '' })).toBeNull()
    expect(coerceLoadedTheme({ name: 42, featureKey: false })).toBeNull()
  })
})
