import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import { playAppSound } from '@/app/audio/appAudioManager'
import { routeAvatarRewards } from '@/app/rewards/avatarRewards'
import { routeCollectiblePackRewards } from '@/app/rewards/collectiblePackRewards'
import { routeCosmeticRewards } from '@/app/rewards/cosmeticRewards'
import type { PackType } from '@/app/stores/cards/useCardPackStore'
import type { AchievementEvaluation, AchievementId, AchievementReward } from '@/shared/gamification/achievements'
import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'

export interface AchievementUnlockRecord {
  unlockedAt: string
  highestTier: number
  lastSeenAt?: string
}

export interface AchievementRewardRecord {
  routedAt: string
  type: AchievementReward['type']
  label: string
  packType?: PackType
  frameId?: SeriesFrameId
  avatarId?: string
  status: 'recorded' | 'routed'
}

interface AchievementState {
  unlockedByBrand: Partial<Record<BrandId, Partial<Record<AchievementId, AchievementUnlockRecord>>>>
  rewardedByBrand: Partial<Record<BrandId, Partial<Record<AchievementId, AchievementRewardRecord>>>>
  recentUnlocksByBrand: Partial<Record<BrandId, AchievementId[]>>
}

interface AchievementActions {
  syncEvaluations: (brandId: BrandId, evaluations: ReadonlyArray<AchievementEvaluation>, now?: Date) => void
  markSeen: (brandId: BrandId, achievementId: AchievementId, now?: Date) => void
  clearRecentUnlocks: (brandId: BrandId) => void
  reset: () => void
}

type AchievementStore = AchievementState & AchievementActions
interface AchievementSyncDraft {
  existing: Partial<Record<AchievementId, AchievementUnlockRecord>>
  rewarded: Partial<Record<AchievementId, AchievementRewardRecord>>
  nextBrandRecords: Partial<Record<AchievementId, AchievementUnlockRecord>>
  nextRewardRecords: Partial<Record<AchievementId, AchievementRewardRecord>>
  recent: Set<AchievementId>
  now: Date
  changed: boolean
  rewardsChanged: boolean
}

const INITIAL_STATE: AchievementState = {
  unlockedByBrand: {},
  rewardedByBrand: {},
  recentUnlocksByBrand: {},
}
const EMPTY_UNLOCKED: Partial<Record<AchievementId, AchievementUnlockRecord>> = {}
const EMPTY_REWARDED: Partial<Record<AchievementId, AchievementRewardRecord>> = {}
const EMPTY_RECENT: AchievementId[] = []

function routeAchievementReward(brandId: BrandId, reward: AchievementReward, now: Date): AchievementRewardRecord {
  if (reward.type === 'card_pack' && reward.packType) {
    routeCollectiblePackRewards([{ type: 'COLLECTIBLE_PACK', packType: reward.packType }])
    return {
      routedAt: now.toISOString(),
      type: reward.type,
      label: reward.label,
      packType: reward.packType,
      status: 'routed',
    }
  }

  if (reward.type === 'avatar_frame' && reward.frameId) {
    routeCosmeticRewards([{ type: 'AVATAR_FRAME', frameId: reward.frameId }], { brandId })
    return {
      routedAt: now.toISOString(),
      type: reward.type,
      label: reward.label,
      frameId: reward.frameId,
      status: 'routed',
    }
  }

  if (reward.type === 'avatar' && reward.avatarId) {
    routeAvatarRewards([{ type: 'AVATAR', avatarId: reward.avatarId }])
    return {
      routedAt: now.toISOString(),
      type: reward.type,
      label: reward.label,
      avatarId: reward.avatarId,
      status: 'routed',
    }
  }

  return {
    routedAt: now.toISOString(),
    type: reward.type,
    label: reward.label,
    status: 'recorded',
  }
}

function ensureRewardRecord(
  draft: AchievementSyncDraft,
  brandId: BrandId,
  id: AchievementId,
  reward: AchievementReward,
): void {
  if (draft.rewarded[id]) return

  draft.nextRewardRecords[id] = routeAchievementReward(brandId, reward, draft.now)
  draft.rewardsChanged = true
}

function recordNewUnlock(
  draft: AchievementSyncDraft,
  brandId: BrandId,
  evaluation: AchievementEvaluation,
  id: AchievementId,
): void {
  draft.nextBrandRecords[id] = {
    unlockedAt: draft.now.toISOString(),
    highestTier: evaluation.earnedTier,
  }
  ensureRewardRecord(draft, brandId, id, evaluation.definition.reward)
  draft.recent.add(id)
  draft.changed = true
}

function updateHighestTier(
  draft: AchievementSyncDraft,
  evaluation: AchievementEvaluation,
  current: AchievementUnlockRecord,
  id: AchievementId,
): void {
  if (evaluation.earnedTier <= current.highestTier) return

  draft.nextBrandRecords[id] = {
    ...current,
    highestTier: evaluation.earnedTier,
  }
  draft.recent.add(id)
  draft.changed = true
}

function applyAchievementEvaluation(
  draft: AchievementSyncDraft,
  brandId: BrandId,
  evaluation: AchievementEvaluation,
): void {
  if (evaluation.earnedTier <= 0) return

  const id = evaluation.definition.id
  const current = draft.existing[id]
  if (!current) {
    recordNewUnlock(draft, brandId, evaluation, id)
    return
  }

  ensureRewardRecord(draft, brandId, id, evaluation.definition.reward)
  updateHighestTier(draft, evaluation, current, id)
}

/**
 * Durable achievement unlock store.
 */
export const useAchievementStore = create<AchievementStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      syncEvaluations: (brandId, evaluations, now = new Date()) => {
        const existing = get().unlockedByBrand[brandId] ?? {}
        const rewarded = get().rewardedByBrand[brandId] ?? {}
        const draft: AchievementSyncDraft = {
          existing,
          rewarded,
          nextBrandRecords: { ...existing },
          nextRewardRecords: { ...rewarded },
          recent: new Set(get().recentUnlocksByBrand[brandId] ?? []),
          now,
          changed: false,
          rewardsChanged: false,
        }

        for (const evaluation of evaluations) {
          applyAchievementEvaluation(draft, brandId, evaluation)
        }

        if (!draft.changed && !draft.rewardsChanged) return

        set((state) => ({
          unlockedByBrand: {
            ...state.unlockedByBrand,
            [brandId]: draft.nextBrandRecords,
          },
          rewardedByBrand: {
            ...state.rewardedByBrand,
            [brandId]: draft.nextRewardRecords,
          },
          recentUnlocksByBrand: {
            ...state.recentUnlocksByBrand,
            [brandId]: [...draft.recent],
          },
        }))
        if (draft.changed) {
          playAppSound('achievement.unlock')
        }
      },

      markSeen: (brandId, achievementId, now = new Date()) => {
        const existing = get().unlockedByBrand[brandId]?.[achievementId]
        if (!existing) return

        set((state) => ({
          unlockedByBrand: {
            ...state.unlockedByBrand,
            [brandId]: {
              ...(state.unlockedByBrand[brandId] ?? {}),
              [achievementId]: {
                ...existing,
                lastSeenAt: now.toISOString(),
              },
            },
          },
        }))
      },

      clearRecentUnlocks: (brandId) => {
        set((state) => ({
          recentUnlocksByBrand: {
            ...state.recentUnlocksByBrand,
            [brandId]: [],
          },
        }))
      },

      reset: () => {
        set(INITIAL_STATE)
      },
    }),
    {
      name: 'achievement-state',
      version: 1,
      partialize: (state) => ({ unlockedByBrand: state.unlockedByBrand, rewardedByBrand: state.rewardedByBrand }),
    },
  ),
)

/**
 * Reads persisted achievement unlock state for one brand.
 */
export function useAchievementProgressForBrand(brandId: BrandId) {
  return useAchievementStore(
    useShallow((state) => ({
      unlocked: state.unlockedByBrand[brandId] ?? EMPTY_UNLOCKED,
      rewards: state.rewardedByBrand[brandId] ?? EMPTY_REWARDED,
      recentUnlocks: state.recentUnlocksByBrand[brandId] ?? EMPTY_RECENT,
    })),
  )
}

/**
 * Returns stable achievement store actions.
 */
export function useAchievementActions() {
  return useAchievementStore(
    useShallow((state) => ({
      syncEvaluations: state.syncEvaluations,
      markSeen: state.markSeen,
      clearRecentUnlocks: state.clearRecentUnlocks,
      reset: state.reset,
    })),
  )
}
