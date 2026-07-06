import { describe, expect, it } from 'vitest'

import { getInstantOfferTestResult } from '@/backoffice/components/pages/instant-offers/instantOfferTestTriggerModel'

describe('getInstantOfferTestResult', () => {
  it('skips inactive campaigns before rolling', () => {
    expect(getInstantOfferTestResult(false, () => 0)).toEqual({ kind: 'skipped', payload: 'campaign_inactive' })
  })

  it('maps active campaign rolls to created and skipped outcomes', () => {
    expect(getInstantOfferTestResult(true, () => 0.59)).toEqual({ kind: 'created', payload: 'tier_index = 1' })
    expect(getInstantOfferTestResult(true, () => 0.6)).toEqual({ kind: 'skipped', payload: 'cooldown' })
    expect(getInstantOfferTestResult(true, () => 0.75)).toEqual({ kind: 'skipped', payload: 'global_cooldown' })
    expect(getInstantOfferTestResult(true, () => 0.9)).toEqual({ kind: 'skipped', payload: 'no_matching_tier' })
  })
})
