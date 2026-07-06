import { beforeEach, describe, expect, it, vi } from 'vitest'

import { playAppSound } from '@/app/audio/appAudioManager'
import { evaluateAchievements } from '@/shared/gamification/achievements'
import { makeAchievementFacts } from '@/shared/gamification/__tests__/factories'
import { unlockedFrames } from '@/app/data/prototypes/seriesFrames'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { mergedCareerFacts, useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useUserAvatarStore } from '@/app/stores/features/useUserAvatarStore'
import { useAchievementStore } from '../useAchievementStore'

vi.mock('@/app/audio/appAudioManager', () => ({
  playAppSound: vi.fn(),
}))

const baseFacts = makeAchievementFacts()

describe('useAchievementStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAchievementStore.getState().reset()
    useCosmeticsStore.getState().reset()
    useUserAvatarStore.getState().resetAvatarState()
    useCardPackStore.setState({
      queue: [],
      activePack: null,
      phase: 'closed',
      showToast: false,
    })
  })

  it('records new unlocks and tier improvements monotonically per brand', () => {
    useAchievementStore
      .getState()
      .syncEvaluations(
        'megabonanza',
        evaluateAchievements('megabonanza', { ...baseFacts, collectionOwned: 20, queuedPacks: 5 }),
        new Date('2026-06-06T12:00:00Z'),
      )

    expect(Object.keys(useAchievementStore.getState().unlockedByBrand.megabonanza ?? {}).sort()).toEqual([
      'collections.album-progress',
      'collections.pack-ready',
    ])
    expect(
      useAchievementStore.getState().unlockedByBrand.megabonanza?.['collections.album-progress']?.highestTier,
    ).toBe(1)

    useAchievementStore
      .getState()
      .syncEvaluations(
        'megabonanza',
        evaluateAchievements('megabonanza', { ...baseFacts, collectionOwned: 40 }),
        new Date('2026-06-06T13:00:00Z'),
      )

    expect(
      useAchievementStore.getState().unlockedByBrand.megabonanza?.['collections.album-progress']?.highestTier,
    ).toBe(2)
  })

  it('keeps brand unlock records isolated', () => {
    useAchievementStore
      .getState()
      .syncEvaluations('jackpota', evaluateAchievements('jackpota', { ...baseFacts, nicknameSet: true }))

    expect(Object.keys(useAchievementStore.getState().unlockedByBrand.jackpota ?? {})).toEqual(['identity.nickname'])
    expect(Object.keys(useAchievementStore.getState().unlockedByBrand.megabonanza ?? {})).toEqual([])
  })

  it('routes achievement rewards once without duplicating card packs', () => {
    const evaluations = evaluateAchievements('megabonanza', { ...baseFacts, collectionOwned: 40 })

    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T14:00:00Z'))

    expect(useAchievementStore.getState().rewardedByBrand.megabonanza?.['collections.album-progress']).toEqual({
      routedAt: '2026-06-06T14:00:00.000Z',
      type: 'card_pack',
      label: 'Gold pack route',
      packType: 'gold',
      status: 'routed',
    })
    expect(useCardPackStore.getState().queue).toHaveLength(1)
    expect(useCardPackStore.getState().queue[0]?.packType).toBe('gold')

    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T15:00:00Z'))

    expect(useCardPackStore.getState().queue).toHaveLength(1)
  })

  it('plays unlock audio for new achievement events without repeating on idempotent sync', () => {
    const evaluations = evaluateAchievements('megabonanza', { ...baseFacts, nicknameSet: true })

    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T16:00:00Z'))

    expect(playAppSound).toHaveBeenCalledWith('achievement.unlock')
    expect(playAppSound).toHaveBeenCalledTimes(1)

    vi.clearAllMocks()
    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T17:00:00Z'))

    expect(playAppSound).not.toHaveBeenCalled()
  })

  it('routes avatar frame rewards through the existing cosmetics unlock store without equipping them', () => {
    useAchievementStore
      .getState()
      .syncEvaluations(
        'megabonanza',
        evaluateAchievements('megabonanza', { ...baseFacts, unlockedFrameCount: 1 }),
        new Date('2026-06-06T18:00:00Z'),
      )

    expect(useAchievementStore.getState().rewardedByBrand.megabonanza?.['cosmetics.series-frame']).toEqual({
      routedAt: '2026-06-06T18:00:00.000Z',
      type: 'avatar_frame',
      label: 'Series Finisher frame',
      frameId: 'finisher',
      status: 'routed',
    })
    expect(unlockedFrames(mergedCareerFacts(useCosmeticsStore.getState().facts))).toEqual(['finisher'])
    expect(useCosmeticsStore.getState().equippedFrame).toBeNull()
  })

  it('routes avatar achievement rewards through the profile avatar store once', () => {
    const evaluations = evaluateAchievements('megabonanza', { ...baseFacts, playPaceUniqueGames: 3 })

    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T19:00:00Z'))

    expect(useAchievementStore.getState().rewardedByBrand.megabonanza?.['session.play-pace']).toEqual({
      routedAt: '2026-06-06T19:00:00.000Z',
      type: 'avatar',
      label: 'Guy Grin avatar',
      avatarId: 'guy-grin-00001',
      status: 'routed',
    })
    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual(['guy-grin-00001'])

    useAchievementStore.getState().syncEvaluations('megabonanza', evaluations, new Date('2026-06-06T20:00:00Z'))

    expect(useUserAvatarStore.getState().unlockedAvatarIds).toEqual(['guy-grin-00001'])
  })
})
