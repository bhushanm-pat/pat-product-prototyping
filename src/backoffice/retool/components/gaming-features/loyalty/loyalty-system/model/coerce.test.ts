import { describe, expect, it } from 'vitest'

import { coerceLoadedSystem } from './coerce'

describe('loyalty system coerce', () => {
  it('unwraps prod envelopes and filters string array event fields', () => {
    const system = coerceLoadedSystem({
      loyaltySystem: {
        eventTriggers: [
          {
            gameCodes: ['slot-a', 7, 'slot-b'],
            gameSuppliers: ['supplier-a', null],
            gameTypes: ['slot'],
            name: 'Play slots',
            type: 'play_trigger',
          },
        ],
        levels: [{ displayName: 'Bronze', private: true }],
        name: 'VIP Club',
        xpVariant: { id: '12' },
      },
    })

    expect(system).toMatchObject({
      events: [
        {
          gameCodes: ['slot-a', 'slot-b'],
          gameSuppliers: ['supplier-a'],
          gameTypes: ['slot'],
          type: 'play_trigger',
        },
      ],
      levels: [{ displayName: 'Bronze', private: true, scope: 'private' }],
      name: 'VIP Club',
      xpVariantId: 12,
    })
  })

  it('returns null for an empty loaded system', () => {
    expect(coerceLoadedSystem({})).toBeNull()
  })

  it('coerces boolean-like level fields', () => {
    const system = coerceLoadedSystem({
      code: 'vip',
      levels: [{ displayName: 'Silver', hasReward: 'false', private: 'true', subLevel: 'on' }],
      name: 'VIP Club',
    })

    expect(system?.levels[0]).toMatchObject({
      displayName: 'Silver',
      hasReward: false,
      private: true,
      scope: 'private',
      subLevel: true,
    })
  })
})
