import { describe, expect, it } from 'vitest'

import {
  EMPTY_LEVEL,
  type LoyaltyLevel,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import { validateLevel, validateLevels } from './levelValidation'

function level(patch: Partial<LoyaltyLevel> = {}): LoyaltyLevel {
  return {
    ...EMPTY_LEVEL,
    internalName: 'Bronze',
    displayName: 'Bronze',
    displayNameShort: 'Br',
    iconUrlSm: 'https://assets.example/bronze.png',
    iconUrlLg: 'https://assets.example/bronze-lg.png',
    ...patch,
  }
}

describe('loyalty level validation', () => {
  it('applies named-level display, icon, color, and benefit rules', () => {
    expect(
      validateLevel(
        level({
          internalName: 'A|B',
          displayName: '',
          displayNameShort: '',
          colorText: 'gold',
          iconUrlSm: null,
          iconUrlLg: 'http://assets.example/bronze-lg.png',
          benefits: [
            {
              label: '',
              type: 'PERCENTAGE',
              value: 2,
              iconUrl: 'http://assets.example/benefit.png',
            },
          ],
        }),
        'named',
      ),
    ).toMatchObject({
      internalName: 'The "|" character is not allowed in level names.',
      displayName: 'Display name must be 1–32 chars.',
      displayNameShort: 'Short name must be 1–5 chars.',
      colorText: 'Color must be a hex value like #FF0000.',
      iconUrlSm: 'Small icon URL is required.',
      iconUrlLg: 'Large icon URL must be https:// and end in .jpg, .jpeg, .png, .svg or .gif',
      benefits: [
        {
          label: 'Label is required.',
          value: 'Value must be between 0% and 100%.',
          iconUrl: 'Benefit icon URL must be https:// and end in .jpg, .jpeg, .png, .svg or .gif',
        },
      ],
    })
  })

  it('requires time-boxed advancement and retention values', () => {
    expect(
      validateLevel(
        level({
          xpAdvancement: 0,
          levelRetentionDays: 0,
        }),
        'time_boxed',
      ),
    ).toMatchObject({
      xpAdvancement: 'XP advancement must be ≥ 1.',
      levelRetentionDays: 'Retention days must be 1–3650.',
    })
  })

  it('marks duplicate names and XP thresholds on later non-time-boxed levels', () => {
    expect(
      validateLevels(
        [level({ internalName: 'Gold', xpRequired: 10 }), level({ internalName: 'Gold', xpRequired: 10 })],
        'named',
      ),
    ).toMatchObject({
      rows: [
        {},
        {
          internalName: 'Internal name must be unique.',
          xpRequired: 'XP required must be unique.',
        },
      ],
    })
  })
})
