import { describe, expect, it } from 'vitest'

import { evaluateAchievements } from '@/shared/gamification/achievements'
import { makeAchievementFacts } from '@/shared/gamification/__tests__/factories'
import {
  buildProfileShowcaseViewModel,
  getProfileShowcaseOptions,
  isProfileShowcaseSupportedBrand,
  resolveDefaultProfileShowcaseId,
} from '../profileShowcase'

const baseFacts = makeAchievementFacts()

describe('profile showcase data', () => {
  it('supports the target profile prototype brands', () => {
    expect(isProfileShowcaseSupportedBrand('jackpota')).toBe(true)
    expect(isProfileShowcaseSupportedBrand('megabonanza')).toBe(true)
    expect(isProfileShowcaseSupportedBrand('spindoo')).toBe(true)
    expect(isProfileShowcaseSupportedBrand('ace')).toBe(true)
    expect(isProfileShowcaseSupportedBrand('playfame')).toBe(false)
    expect(getProfileShowcaseOptions('playfame')).toEqual([])
  })

  it('defaults to highest-progress meaningful loadout', () => {
    const facts = {
      ...baseFacts,
      collectionOwned: 25,
      queuedPacks: 1,
      playPaceUniqueGames: 2,
    }
    const evaluations = evaluateAchievements('megabonanza', facts)

    expect(resolveDefaultProfileShowcaseId('megabonanza', facts, evaluations)).toBe('pack-opener')
  })

  it('builds a selected brand view model with generated art and CTA metadata', () => {
    const facts = {
      ...baseFacts,
      collectionOwned: 48,
      collectionTotal: 120,
      returnTicketPlanned: true,
    }
    const evaluations = evaluateAchievements('jackpota', facts)

    const viewModel = buildProfileShowcaseViewModel('jackpota', facts, evaluations, 'return-planner')

    expect(viewModel?.artSrc).toBe('/assets/images/prototypes/profile-showcase/profile-showcase-jackpota.png')
    expect(viewModel?.selected).toMatchObject({
      id: 'return-planner',
      metricValue: 'Planned',
      metricLabel: 'ticket saved',
      ctaTarget: 'return-ticket',
      progressPercent: 50,
    })
  })

  it('returns null for unsupported brands instead of leaking prototype UI', () => {
    const evaluations = evaluateAchievements('playfame', baseFacts)

    expect(buildProfileShowcaseViewModel('playfame', baseFacts, evaluations)).toBeNull()
    expect(resolveDefaultProfileShowcaseId('playfame', baseFacts, evaluations)).toBeNull()
  })
})
