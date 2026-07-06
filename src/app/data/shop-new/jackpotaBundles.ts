/**
 * Jackpota bundle merchandising data.
 *
 * Mock-API boundary (docs/api.md) for the Jackpota-specific bundle remix: it
 * rewrites the shared base bundles with Jackpota titles, anchor prices, free
 * spins, wheel reward profiles, and component breakdowns. Consumed by
 * JackpotaStorefront via {@link getJackpotaBundles}.
 */

import type { BundleOffer, WheelReward } from '@/app/types/shopNew'

/**
 * Builds a Jackpota wheel reward set from a base template, applying the secure
 * or jackpot probability/prize profile. Returns the base unchanged when the
 * template lacks the expected six segments.
 *
 * @param baseRewards - Source wheel reward segments to remix.
 * @param profile - Reward profile: `'secure'` (steadier) or `'jackpot'` (top-heavy).
 * @returns Remixed wheel rewards, or the base rewards when remixing is not possible.
 */
function buildJackpotaWheelRewards(
  baseRewards: WheelReward[] | undefined,
  profile: 'secure' | 'jackpot' = 'jackpot',
): WheelReward[] | undefined {
  if (!baseRewards || baseRewards.length < 6) return baseRewards

  const [smallGc, largeGc, freeSc, largeSpins, smallSpins, frame] = baseRewards
  if (!smallGc || !largeGc || !freeSc || !largeSpins || !smallSpins || !frame) return baseRewards

  if (profile === 'secure') {
    return [
      {
        ...largeGc,
        type: 'gc_sc',
        amount: 250_000,
        scAmount: 1,
        label: '+250K GC + 1 Free SC',
        probability: 0.22,
      },
      { ...smallGc, amount: 100_000, label: '+100K GC', probability: 0.28 },
      { ...freeSc, amount: 1, label: '+1 Free SC', probability: 0.2 },
      { ...largeSpins, label: '+10 SC Free Spins', probability: 0.14 },
      { ...smallSpins, label: '+5 SC Free Spins', probability: 0.12 },
      { ...frame, probability: 0.04 },
    ]
  }

  return [
    {
      ...largeGc,
      type: 'gc_sc',
      amount: 1_000_000,
      scAmount: 5,
      label: '+1M GC + 5 Free SC',
      probability: 0.06,
    },
    { ...smallGc, probability: 0.34 },
    { ...freeSc, amount: 5, label: '+5 Free SC', probability: 0.22 },
    { ...largeSpins, label: '+10 SC Free Spins', probability: 0.18 },
    { ...smallSpins, label: '+5 SC Free Spins', probability: 0.12 },
    { ...frame, probability: 0.08 },
  ]
}

/**
 * Returns the Jackpota-remixed bundles derived from the shared base bundles.
 * Known bundle ids gain Jackpota titles, anchor prices, free spins, wheel
 * profiles, and component breakdowns; unknown bundles pass through unchanged.
 *
 * @param bundles - Shared base bundles (e.g. from `getBundles()`).
 * @returns Jackpota bundle list in the same order as the input.
 */
export function getJackpotaBundles(bundles: BundleOffer[]): BundleOffer[] {
  const wheelTemplate = bundles.find((bundle) => bundle.wheelRewards !== undefined)?.wheelRewards

  return bundles.map((bundle) => {
    if (bundle.id === 'bundle-starter') {
      return {
        ...bundle,
        title: 'Steady Reward Bundle',
        oldPrice: 24.98,
        freeSpins: 25,
        cardPacks: [],
        hasWheel: true,
        wheelRewards: buildJackpotaWheelRewards(bundle.wheelRewards ?? wheelTemplate, 'secure'),
        compositionType: 'gc_sc_fs_wheel_cards',
        componentBreakdown: [
          { label: '6,000,000 Gold Coins', estimatedValue: 14.99 },
          { label: '15 Free Sweepstake Coins', estimatedValue: 0 },
          { label: '25 SC Free Spins', estimatedValue: 4.99 },
          { label: 'Random Reward Wheel — top prize 250K GC + 1 Free SC', estimatedValue: 5.0 },
        ],
        totalComponentValue: 24.98,
      }
    }

    if (bundle.id === 'bundle-vip') {
      return {
        ...bundle,
        title: 'High Roller Reward Bundle',
        oldPrice: 57.98,
        freeSpins: 35,
        cardPacks: [],
        hasWheel: true,
        wheelRewards: buildJackpotaWheelRewards(bundle.wheelRewards, 'jackpot'),
        compositionType: 'gc_sc_wheel',
        componentBreakdown: [
          { label: '14,000,000 Gold Coins', estimatedValue: 34.99 },
          { label: '40 Free Sweepstake Coins', estimatedValue: 0 },
          { label: '35 SC Free Spins', estimatedValue: 7.99 },
          { label: 'Random Reward Wheel — top prize 1M GC + 5 Free SC', estimatedValue: 15.0 },
        ],
        totalComponentValue: 57.98,
      }
    }

    if (bundle.id === 'bundle-collector') {
      return {
        ...bundle,
        oldPrice: 114.97,
        freeSpins: 0,
        hasWheel: false,
        wheelRewards: undefined,
        compositionType: 'gc_sc_cards',
        componentBreakdown: [
          { label: '45,000,000 Gold Coins', estimatedValue: 99.99 },
          { label: '95 Free Sweepstake Coins', estimatedValue: 0 },
          { label: '2 Diamond Card Packs', estimatedValue: 14.98 },
        ],
        totalComponentValue: 114.97,
      }
    }

    return bundle
  })
}
