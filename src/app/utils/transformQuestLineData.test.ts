import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import {
  formatRewardAmount,
  getRewardText,
  resolveQuestLineEndTime,
  transformQuestLineData,
} from './transformQuestLineData'

const NOW = Date.UTC(2026, 5, 7, 12)

describe('transformQuestLineData', () => {
  it('transforms complete raw data into QuestLineDialogProps', () => {
    const raw = {
      questlineCode: 'ql-001',
      title: 'Weekly Challenge',
      description: 'Complete quests for rewards',
      expiresAt: '2026-12-31T00:00:00Z',
      termsUrl: 'https://example.com/terms',
      quests: [
        {
          questCode: 'q-1',
          title: 'Play 5 Games',
          description: 'Play any game',
          status: 'active',
          progress: 3,
          ranking: 1,
          rewards: [{ type: 'GC', amount: 5000 }],
        },
      ],
      bonusReward: {
        claimed: false,
        progressRequired: 3,
        rewards: [{ type: 'SC', amount: 10 }],
      },
    }

    const result = transformQuestLineData(raw)

    expect(result.questlineCode).toBe('ql-001')
    expect(result.title).toBe('Weekly Challenge')
    expect(result.quests).toHaveLength(1)
    const quest0 = nth(result.quests, 0)
    expect(quest0.questCode).toBe('q-1')
    expect(quest0.status).toBe('active')
    expect(quest0.progress).toBe(3)
    const reward0 = nth(quest0.rewards, 0)
    expect(reward0.type).toBe('GC')
    expect(reward0.amount).toBe(5000)
    expect(reward0.iconUrl).toContain('gold-coins')
    expect(nth(result.bonusReward.rewards, 0).type).toBe('SC')
    expect(result.endTime).toBe('2026-12-31T00:00:00Z')
    expect(result.termsUrl).toBe('https://example.com/terms')
  })

  it('provides defaults for missing fields', () => {
    const result = transformQuestLineData({}, NOW)

    expect(result.questlineCode).toBe('')
    expect(result.title).toBe('')
    expect(result.quests).toHaveLength(0)
    expect(result.bonusReward.claimed).toBe(false)
    expect(result.bonusReward.rewards).toHaveLength(0)
    expect(result.termsUrl).toBe('#terms')
    expect(result.isOpen).toBe(true)
    expect(result.endTime).toBe(new Date(NOW + 7 * 24 * 3600 * 1000).toISOString())
  })

  it('handles quests with missing rewards', () => {
    const raw = {
      quests: [{ questCode: 'q-1', title: 'Quest', description: '' }],
    }
    const result = transformQuestLineData(raw)
    expect(nth(result.quests, 0).rewards).toHaveLength(0)
  })

  it('adds freeAdornmentUrl only for FREE_SPINS rewards', () => {
    const raw = {
      quests: [
        {
          rewards: [
            { type: 'FREE_SPINS', amount: 10 },
            { type: 'GC', amount: 1000 },
          ],
        },
      ],
    }
    const result = transformQuestLineData(raw)
    const q0rewards = nth(result.quests, 0).rewards
    expect(nth(q0rewards, 0).freeAdornmentUrl).toContain('free-label')
    expect(nth(q0rewards, 1).freeAdornmentUrl).toStrictEqual(undefined)
  })

  it('uses MegaBonanza dialog reward icons without PlayFame free adornments', () => {
    const raw = {
      quests: [
        {
          rewards: [
            { type: 'GC', amount: 1000 },
            { type: 'SC', amount: 10 },
            { type: 'FREE_SPINS', amount: 25 },
          ],
        },
      ],
    }

    const result = transformQuestLineData(raw, NOW, 'megabonanza')
    const rewards = nth(result.quests, 0).rewards

    expect(nth(rewards, 0).iconUrl).toBe('/assets/images/megabonanza/dialogs/reward-gc.png')
    expect(nth(rewards, 1).iconUrl).toBe('/assets/images/megabonanza/dialogs/reward-sc.png')
    expect(nth(rewards, 2).iconUrl).toBe('/assets/images/megabonanza/dialogs/reward-free-spins.png')
    expect(nth(rewards, 2).freeAdornmentUrl).toStrictEqual(undefined)
  })

  it('defaults reward type to GC when type is missing', () => {
    const raw = {
      quests: [{ rewards: [{ amount: 100 }] }],
    }
    const result = transformQuestLineData(raw)
    expect(nth(nth(result.quests, 0).rewards, 0).type).toBe('GC')
  })
})

describe('resolveQuestLineEndTime', () => {
  it('keeps backend expiry when present', () => {
    const expiresAt = '2026-12-31T00:00:00Z'

    expect(resolveQuestLineEndTime(expiresAt, NOW)).toBe(expiresAt)
  })

  it('defaults missing expiry from the injected clock', () => {
    expect(resolveQuestLineEndTime(undefined, NOW)).toBe(new Date(NOW + 7 * 24 * 3600 * 1000).toISOString())
  })
})

describe('formatRewardAmount', () => {
  it('formats GC >= 1000 as compact K notation', () => {
    expect(formatRewardAmount({ type: 'GC', amount: 5000, iconUrl: '' })).toBe('5K')
    expect(formatRewardAmount({ type: 'GC', amount: 50000, iconUrl: '' })).toBe('50K')
  })

  it('formats GC < 1000 as plain number', () => {
    expect(formatRewardAmount({ type: 'GC', amount: 500, iconUrl: '' })).toBe('500')
  })

  it('formats SC as plain number', () => {
    expect(formatRewardAmount({ type: 'SC', amount: 10, iconUrl: '' })).toBe('10')
  })

  it('formats FREE_SPINS as plain number', () => {
    expect(formatRewardAmount({ type: 'FREE_SPINS', amount: 20, iconUrl: '' })).toBe('20')
  })

  it('formats BADGE with name', () => {
    expect(formatRewardAmount({ type: 'BADGE', amount: 1, name: 'Gold Badge', iconUrl: '' })).toBe('Gold Badge')
  })

  it('formats BADGE without name as "Badge"', () => {
    expect(formatRewardAmount({ type: 'BADGE', amount: 1, iconUrl: '' })).toBe('Badge')
  })

  it('formats RANDOM with name', () => {
    expect(formatRewardAmount({ type: 'RANDOM', amount: 1, name: 'Mystery Box', iconUrl: '' })).toBe('Mystery Box')
  })

  it('returns empty string for COLLECTIBLE_PACK', () => {
    expect(formatRewardAmount({ type: 'COLLECTIBLE_PACK', amount: 1, iconUrl: '' })).toBe('')
  })

  it('returns empty string for AVATAR_FRAME amount', () => {
    expect(formatRewardAmount({ type: 'AVATAR_FRAME', amount: 1, frameId: 'finisher', iconUrl: '' })).toBe('')
  })
})

describe('getRewardText', () => {
  it('returns "GC" for GC type', () => {
    expect(getRewardText({ type: 'GC', amount: 1000, iconUrl: '' })).toBe('GC')
  })

  it('returns "FREE SC" for SC type', () => {
    expect(getRewardText({ type: 'SC', amount: 5, iconUrl: '' })).toBe('FREE SC')
  })

  it('returns singular "Free Spin" for amount 1', () => {
    expect(getRewardText({ type: 'FREE_SPINS', amount: 1, iconUrl: '' })).toBe('Free Spin')
  })

  it('returns plural "Free Spins" for amount > 1', () => {
    expect(getRewardText({ type: 'FREE_SPINS', amount: 10, iconUrl: '' })).toBe('Free Spins')
  })

  it('returns "Card Pack" for COLLECTIBLE_PACK', () => {
    expect(getRewardText({ type: 'COLLECTIBLE_PACK', amount: 1, iconUrl: '' })).toBe('Card Pack')
  })

  it('returns frame label for AVATAR_FRAME', () => {
    expect(getRewardText({ type: 'AVATAR_FRAME', amount: 1, frameId: 'champion', iconUrl: '' })).toBe(
      'Series Champion Frame',
    )
  })

  it('returns name for RANDOM type', () => {
    expect(getRewardText({ type: 'RANDOM', amount: 1, name: 'Lucky Box', iconUrl: '' })).toBe('Lucky Box')
  })

  it('returns "Mystery Reward" for RANDOM without name', () => {
    expect(getRewardText({ type: 'RANDOM', amount: 1, iconUrl: '' })).toBe('Mystery Reward')
  })
})
