import { describe, expect, it } from 'vitest'

import { getLoyaltyDialogPropsFromStore } from '@/app/data/getDemoLoyalty'
import type { LoyaltyLevel } from '@/app/types/loyalty.d'

const NOW = Date.UTC(2026, 5, 7, 12)

const currentLevel: LoyaltyLevel = {
  rank: 2,
  name: 'Starter',
  icon: '/level-2.webp',
  iconSmall: '/level-2.webp',
  xpRequired: 1000,
}

const nextLevel: LoyaltyLevel = {
  rank: 3,
  name: 'Riser',
  icon: '/level-3.webp',
  iconSmall: '/level-3.webp',
  xpRequired: 2000,
}

describe('getLoyaltyDialogPropsFromStore', () => {
  it('uses injected time for MegaBonanza timeboxed expiry', () => {
    const props = getLoyaltyDialogPropsFromStore(1500, currentLevel, nextLevel, 50, 'megabonanza', NOW)

    expect({
      levelType: props.levelType,
      levelExpiresAt: props.levelExpiresAt,
    }).toEqual({
      levelType: 'TIME_BOXED',
      levelExpiresAt: NOW + 3 * 24 * 60 * 60 * 1000,
    })
  })

  it('does not assign expiry to non-timeboxed brands', () => {
    const props = getLoyaltyDialogPropsFromStore(1500, currentLevel, nextLevel, 50, 'playfame', NOW)

    expect({
      levelType: props.levelType,
      levelExpiresAt: props.levelExpiresAt ?? null,
    }).toEqual({
      levelType: 'NAMED',
      levelExpiresAt: null,
    })
  })
})
