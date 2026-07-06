import { describe, expect, it } from 'vitest'

import { buildPayload } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import {
  EMPTY_EVENT,
  EMPTY_LEVEL,
  EMPTY_SYSTEM,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'

describe('loyaltySystem helpers', () => {
  it('builds the prod save payload with serialized levels and eventTriggers', () => {
    const payload = buildPayload({
      ...EMPTY_SYSTEM,
      code: 'loyalty-alpha',
      name: ' Loyalty Alpha ',
      xpVariantId: 42,
      levels: [
        {
          ...EMPTY_LEVEL,
          internalName: 'Level 1',
          displayName: 'Level One',
          xpRequired: 100,
        },
      ],
      events: [
        {
          ...EMPTY_EVENT,
          name: 'Purchase',
          threshold: 20,
        },
      ],
    })

    expect(payload).toEqual({
      xpVariantId: 42,
      loyaltySystem: {
        id: null,
        code: 'loyalty-alpha',
        name: 'Loyalty Alpha',
        description: null,
        detailsUrl: null,
        active: false,
        testOnly: false,
        locked: false,
        type: 'named',
        xpExpirationDays: null,
        giveXpGoals: false,
        xpFirstGoal: 1,
        xpEveryNextGoal: 0,
        popupReminderIntervalDays: null,
        iconUrlSm: null,
        iconUrlLg: null,
        levelUpToastIconUrl: null,
        xpVariantId: 42,
        tags: [],
        levels: [
          {
            id: null,
            name: 'Level 1',
            internalName: 'Level 1',
            displayName: 'Level One',
            displayNameShort: null,
            scope: 'public',
            private: false,
            type: 'named_level',
            subLevel: false,
            rank: 1,
            xpRequired: 100,
            xpMultiplier: 1,
            xpAdvancement: null,
            hasReward: null,
            levelRetentionDays: null,
            iconUrlSm: null,
            iconUrlLg: null,
            levelUpIconUrl: null,
            levelUpTitle: null,
            secondaryIconUrl: null,
            colorText: null,
            frontendBuilderId: null,
            benefits: [],
          },
        ],
        eventTriggers: [
          {
            name: 'Purchase',
            type: 'purchase_trigger',
            currency: 'USD',
            threshold: 20,
            xpPerBaseUnit: 0.001,
            gameCodes: [],
            gameSuppliers: [],
            gameTypes: [],
          },
        ],
        placements: [],
        loyaltySystemRtps: [],
        progressEncouragements: [],
      },
    })
  })
})
