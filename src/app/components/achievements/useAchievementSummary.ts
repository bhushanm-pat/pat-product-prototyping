import { useMemo } from 'react'

import type { BrandId } from '@/app/brands'
import {
  evaluateAchievements,
  isAchievementSupportedBrand,
  type AchievementEvaluation,
  type AchievementFacts,
  type AchievementId,
} from '@/shared/gamification/achievements'
import {
  useAchievementProgressForBrand,
  type AchievementRewardRecord,
  type AchievementUnlockRecord,
} from '@/app/stores/features/prototypes/useAchievementStore'
import { usePlayerAchievementFacts } from './usePlayerAchievementFacts'

interface AchievementProgressRecords {
  recentUnlocks: readonly AchievementId[]
  rewards: Partial<Record<AchievementId, AchievementRewardRecord>>
  unlocked: Partial<Record<AchievementId, AchievementUnlockRecord>>
}

interface AchievementSummary {
  effectiveEvaluations: AchievementEvaluation[]
  facts: AchievementFacts
  isSupported: boolean
  percent: number
  progressRecords: AchievementProgressRecords
  rawEvaluations: AchievementEvaluation[]
  totalCount: number
  unlockedCount: number
}

function getEffectiveEvaluation(
  evaluation: AchievementEvaluation,
  storedTier: number | undefined,
): AchievementEvaluation {
  if (storedTier === undefined || storedTier <= evaluation.earnedTier) return evaluation

  return {
    ...evaluation,
    earnedTier: storedTier,
    progress: 1,
    state: 'unlocked',
  }
}

/**
 * Composes current achievement facts with durable unlock records for one brand.
 *
 * @param brandId - Brand whose profile achievements should be summarized.
 * @returns Raw evaluations for syncing, effective evaluations for rendering, counts, percent, and progress records.
 */
export function useAchievementSummary(brandId: BrandId): AchievementSummary {
  const facts = usePlayerAchievementFacts(brandId)
  const { unlocked, rewards, recentUnlocks } = useAchievementProgressForBrand(brandId)
  const isSupported = isAchievementSupportedBrand(brandId)
  const rawEvaluations = useMemo(
    () => (isSupported ? evaluateAchievements(brandId, facts) : []),
    [brandId, facts, isSupported],
  )
  const effectiveEvaluations = useMemo(
    () =>
      rawEvaluations.map((evaluation) =>
        getEffectiveEvaluation(evaluation, unlocked[evaluation.definition.id]?.highestTier),
      ),
    [rawEvaluations, unlocked],
  )
  const unlockedCount = effectiveEvaluations.filter((evaluation) => evaluation.state === 'unlocked').length
  const totalCount = effectiveEvaluations.length
  const percent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0
  const progressRecords = useMemo(
    () => ({
      recentUnlocks,
      rewards,
      unlocked,
    }),
    [recentUnlocks, rewards, unlocked],
  )

  return useMemo(
    () => ({
      effectiveEvaluations,
      facts,
      isSupported,
      percent,
      progressRecords,
      rawEvaluations,
      totalCount,
      unlockedCount,
    }),
    [effectiveEvaluations, facts, isSupported, percent, progressRecords, rawEvaluations, totalCount, unlockedCount],
  )
}
