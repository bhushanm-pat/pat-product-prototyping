type RngFunction = () => number

/** Result produced by the instant-offer test trigger prototype. */
export type TestResult = { kind: 'created' | 'skipped'; payload: string }

/**
 * Returns a prototype test-trigger result from campaign state and random roll.
 */
export function getInstantOfferTestResult(campaignIsActive: boolean, rng: RngFunction = Math.random): TestResult {
  if (!campaignIsActive) {
    return { kind: 'skipped', payload: 'campaign_inactive' }
  }

  const roll = rng()
  if (roll < 0.6) return { kind: 'created', payload: 'tier_index = 1' }
  if (roll < 0.75) return { kind: 'skipped', payload: 'cooldown' }
  if (roll < 0.9) return { kind: 'skipped', payload: 'global_cooldown' }
  return { kind: 'skipped', payload: 'no_matching_tier' }
}
