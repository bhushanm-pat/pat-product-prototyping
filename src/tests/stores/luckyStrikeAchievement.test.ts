import { beforeEach, describe, expect, it } from 'vitest'
import {
  ACHIEVEMENT_DEFINITIONS,
  evaluateAchievements,
  getAchievementDefinitionsForBrand,
  type AchievementFacts,
} from '@/shared/gamification/achievements'
import { useAchievementStore } from '@/app/stores/features/prototypes/useAchievementStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'

const BASE_FACTS: AchievementFacts = {
  nicknameSet: false,
  avatarCustomized: false,
  collectionOwned: 0,
  collectionTotal: 10,
  queuedPacks: 0,
  activePackReady: false,
  unlockedFrameCount: 0,
  equippedFrame: false,
  seriesBankedResult: false,
  seriesBestRank: null,
  returnTicketPlanned: false,
  returnTicketFulfilled: false,
  playPaceUniqueGames: 0,
  luckyDropBestMultiplier: 0,
  luckyDropStrikeCount: 0,
}

function luckyStrikeEvaluation(facts: Partial<AchievementFacts>) {
  const evaluation = evaluateAchievements('jackpota', { ...BASE_FACTS, ...facts }).find(
    (entry) => entry.definition.id === 'events.lucky-strike',
  )
  if (!evaluation) throw new Error('lucky-strike evaluation missing')
  return evaluation
}

describe('events.lucky-strike', () => {
  beforeEach(() => {
    useAchievementStore.setState({ unlockedByBrand: {}, rewardedByBrand: {}, recentUnlocksByBrand: {} })
  })

  it('is defined for all four target brands and absent on playfame', () => {
    for (const brand of ['ace', 'spindoo', 'jackpota', 'megabonanza'] as const) {
      expect(getAchievementDefinitionsForBrand(brand).some((d) => d.id === 'events.lucky-strike')).toBe(true)
    }
    expect(getAchievementDefinitionsForBrand('playfame').some((d) => d.id === 'events.lucky-strike')).toBe(false)
  })

  it('stays locked with honest copy before any strike', () => {
    const evaluation = luckyStrikeEvaluation({})
    expect(evaluation.state).toBe('locked')
    expect(evaluation.earnedTier).toBe(0)
    expect(evaluation.definition.formatProgress({ ...BASE_FACTS }, evaluation)).toBe('No strikes yet')
  })

  it('maps best multiplier to tiers without fractional progress copy', () => {
    const two = luckyStrikeEvaluation({ luckyDropBestMultiplier: 2, luckyDropStrikeCount: 1 })
    expect(two.state).toBe('unlocked')
    expect(two.earnedTier).toBe(1)
    expect(
      two.definition.formatProgress({ ...BASE_FACTS, luckyDropBestMultiplier: 2, luckyDropStrikeCount: 1 }, two),
    ).toBe('Best strike ×2 · 1 strike')

    const three = luckyStrikeEvaluation({ luckyDropBestMultiplier: 3, luckyDropStrikeCount: 4 })
    expect(three.earnedTier).toBe(2)

    const five = luckyStrikeEvaluation({ luckyDropBestMultiplier: 5, luckyDropStrikeCount: 2 })
    expect(five.earnedTier).toBe(3)
    expect(five.nextTier).toBeNull()
  })

  it('routes the pack reward exactly once across tier upgrades', () => {
    const store = useAchievementStore.getState()
    const packQueueBefore = useCardPackStore.getState().queue.length

    store.syncEvaluations('jackpota', [luckyStrikeEvaluation({ luckyDropBestMultiplier: 2, luckyDropStrikeCount: 1 })])
    const afterFirst = useCardPackStore.getState().queue.length
    expect(afterFirst).toBe(packQueueBefore + 1)

    store.syncEvaluations('jackpota', [luckyStrikeEvaluation({ luckyDropBestMultiplier: 5, luckyDropStrikeCount: 3 })])
    expect(useCardPackStore.getState().queue.length).toBe(afterFirst)

    const rewarded = useAchievementStore.getState().rewardedByBrand.jackpota?.['events.lucky-strike']
    expect(rewarded?.type).toBe('card_pack')
    expect(rewarded?.packType).toBe('gold')
  })

  it('keeps the definition catalog complete', () => {
    expect(ACHIEVEMENT_DEFINITIONS.some((d) => d.id === 'events.lucky-strike')).toBe(true)
  })
})
