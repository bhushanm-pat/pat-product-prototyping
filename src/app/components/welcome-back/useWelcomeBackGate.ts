import { useEffect } from 'react'
import type { BrandId } from '@/app/brands'
import { buildDigest, isWelcomeBackSupported } from '@/app/data/prototypes/welcomeBack'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { useLastGameReentryStore } from '@/app/stores/features/useLastGameReentryStore'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { isStyleSeriesSupported } from '@/app/data/prototypes/styleSeries'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useWelcomeBackEpisode, useWelcomeBackStore } from '@/app/stores/features/prototypes/useWelcomeBackStore'

/** R5 guard: would a brief opened right now contain anything actionable? */
function hasActionableContent(brandId: BrandId): boolean {
  const lastSeenAt = useWelcomeBackStore.getState().brands[brandId]?.lastSeenAt ?? 0
  const lastGame = useLastGameReentryStore.getState().lastGamesByBrand[brandId] ?? null
  const bonusClaimable = useDailyBonusStore.getState().canClaim
  const digest = buildDigest({
    brandId,
    windowStartMs: lastSeenAt,
    episodeCreatedMs: Date.now(),
    drawHistory: useLotteryStore.getState().drawHistory,
    seriesState: useStyleSeriesStore.getState().brands[brandId],
    seriesSupported: isStyleSeriesSupported(brandId),
  })
  return lastGame !== null || bonusClaimable || digest.length > 0
}

/**
 * Lobby gate for the Welcome Back brief.
 *
 * Runs the read-then-mark check-in (W2) on mount — settling the Style Series
 * first so the digest guard sees truthful state — and reports whether an
 * unresolved episode should replace the lobby rail stack.
 *
 * @param brandId - Active brand.
 * @returns True while the return brief owns the rail-stack slot.
 */
export function useWelcomeBackGate(brandId: BrandId): boolean {
  const episode = useWelcomeBackEpisode(brandId)

  useEffect(() => {
    if (!isWelcomeBackSupported(brandId)) return
    useStyleSeriesStore.getState().settleIfNeeded(brandId)
    useWelcomeBackStore.getState().checkIn(brandId, hasActionableContent(brandId))
  }, [brandId])

  return episode !== null && isWelcomeBackSupported(brandId)
}
