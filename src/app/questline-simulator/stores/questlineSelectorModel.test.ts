import { describe, expect, it } from 'vitest'
import type { ActiveQuest, ActiveQuestline, QuestlineConfig, QuestStatus } from '@/app/questline-simulator/types'
import {
  EMPTY_ICON_INFO,
  EMPTY_VIEW_MODEL,
  buildQuestlineIconInfo,
  buildQuestlineViewModel,
  statusToAssetKey,
} from '@/app/questline-simulator/stores/questlineSelectorModel'

const NOW = 1_700_000_000_000
const REWARD_CONFIG: QuestlineConfig['bonusReward'] = {
  gc: true,
  sc: false,
  freeSpins: false,
  collectiblePack: false,
}

function createConfig(overrides: Partial<QuestlineConfig> = {}): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [{ progressEvent: 'PLAY', target: 10, rewards: REWARD_CONFIG }],
    bonusReward: REWARD_CONFIG,
    durationMinutes: 5,
    claimWindowMinutes: 1,
    ...overrides,
  }
}

function createQuest(status: QuestStatus, overrides: Partial<ActiveQuest> = {}): ActiveQuest {
  const progressTarget = 10
  const progressCurrent = status === 'completed' || status === 'unclaimed' ? progressTarget : 0

  return {
    progressCurrent,
    progressTarget,
    progressEvent: 'PLAY',
    status,
    title: 'Play 10 spins',
    description: 'Play 10 spins to complete this quest.',
    rewards: [],
    ...overrides,
  }
}

function createQuestline(overrides: Partial<ActiveQuestline> = {}): ActiveQuestline {
  return {
    config: createConfig(),
    startedAt: NOW - 10_000,
    expiresAt: NOW + 60_000,
    allQuestsCompletedAt: 0,
    quests: [createQuest('in_progress')],
    bonusReward: {
      claimed: false,
      rewards: [],
    },
    ...overrides,
  }
}

describe('questlineSelectorModel', () => {
  it.each([
    ['locked', 'locked'],
    ['missed', 'locked'],
    ['in_progress', 'active'],
    ['unclaimed', 'unclaimed'],
    ['completed', 'completed'],
  ] as const)('maps %s status to %s asset key', (status, assetKey) => {
    expect(statusToAssetKey(status)).toBe(assetKey)
  })

  it('returns empty view model and icon info for null questlines', () => {
    expect(buildQuestlineViewModel(null, NOW)).toBe(EMPTY_VIEW_MODEL)
    expect(buildQuestlineIconInfo(null, NOW)).toBe(EMPTY_ICON_INFO)
  })

  it('does not mark an empty hydrated questline as claimable or unclaimed', () => {
    const questline = createQuestline({ quests: [] })

    const viewModel = buildQuestlineViewModel(questline, NOW)
    const iconInfo = buildQuestlineIconInfo(questline, NOW)

    expect(viewModel.bonusClaimable).toBe(false)
    expect(viewModel.overallStatus).toBe('in_progress')
    expect(iconInfo.progress).toBe(0)
    expect(iconInfo.questCount).toBe(0)
    expect(iconInfo.hasUnclaimedRewards).toBe(false)
  })

  it('marks completed questlines with claimed bonus as completed with the timer hidden', () => {
    const questline = createQuestline({
      allQuestsCompletedAt: NOW - 10_000,
      quests: [createQuest('completed')],
      bonusReward: {
        claimed: true,
        rewards: [],
      },
    })

    const viewModel = buildQuestlineViewModel(questline, NOW)

    expect(viewModel.overallStatus).toBe('completed')
    expect(viewModel.bonusClaimable).toBe(false)
    expect(viewModel.shouldShowTimer).toBe(false)
  })

  it('marks completed questlines with unclaimed bonus as unclaimed and claimable', () => {
    const questline = createQuestline({
      allQuestsCompletedAt: NOW - 10_000,
      quests: [createQuest('completed')],
      bonusReward: {
        claimed: false,
        rewards: [],
      },
    })

    const viewModel = buildQuestlineViewModel(questline, NOW)
    const iconInfo = buildQuestlineIconInfo(questline, NOW)

    expect(viewModel.overallStatus).toBe('unclaimed')
    expect(viewModel.bonusClaimable).toBe(true)
    expect(viewModel.canClaim).toBe(true)
    expect(viewModel.shouldShowTimer).toBe(true)
    expect(iconInfo.hasUnclaimedRewards).toBe(true)
  })
})
