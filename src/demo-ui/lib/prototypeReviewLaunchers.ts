import type { BrandId } from '@/app/brands'
import { DAY_MS } from '@/app/data/prototypes/welcomeBack'

interface StyleSeriesReviewActions {
  openDialog: (view?: 'week' | 'stage' | 'ladder') => void
  settleIfNeeded: (brandId: BrandId) => void
}

interface WelcomeBackReviewActions {
  checkIn: (brandId: BrandId, hasActionableContent: boolean) => void
  setLastSeenAt: (brandId: BrandId, ms: number) => void
}

interface StreakShieldReviewActions {
  adoptHostSeed: () => void
  advanceDay: () => void
  reconcile: () => void
}

/** Opens the Style Series invite immediately for demo review. */
export function showStyleSeriesInviteForReview(brandId: BrandId, actions: StyleSeriesReviewActions): void {
  actions.settleIfNeeded(brandId)
  actions.openDialog('week')
}

/** Creates an actionable four-day Welcome Back episode immediately for demo review. */
export function openWelcomeBackEpisodeForReview(brandId: BrandId, actions: WelcomeBackReviewActions): void {
  actions.setLastSeenAt(brandId, Date.now() - 4 * DAY_MS)
  actions.checkIn(brandId, true)
}

/** Primes the Streak Shield date brain for lab-only claim review. */
export function primeStreakShieldForReview(actions: StreakShieldReviewActions): void {
  actions.adoptHostSeed()
  actions.reconcile()
}

/** Advances Streak Shield from the lab even when the app gate is not mounted. */
export function advanceStreakShieldDayForReview(actions: StreakShieldReviewActions): void {
  actions.adoptHostSeed()
  actions.advanceDay()
}
