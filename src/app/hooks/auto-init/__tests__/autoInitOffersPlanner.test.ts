import { describe, expect, it } from 'vitest'
import {
  CHAIN_OFFER_PRESET_IDS,
  QUESTLINE_PRESET_IDS,
  RANDOM_REWARD_PRESETS,
  computeInitPlan,
  planHasWork,
  type InitPlan,
  type InitRegistrySnapshot,
  type InitSnapshot,
} from '@/app/hooks/auto-init/autoInitOffersPlanner'
import { CHAIN_OFFER_CONFIG, FIGMA_QUEST_CONFIG, PRESET_IDS, QUESTLINE_CONFIG } from '@/app/data/presets'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import type { ActiveQuest, ActiveQuestline, QuestStatus } from '@/app/questline-simulator/types'
import { getDefaultConfigForTheme } from '@/app/randomreward-simulator/constants'
import type { ActiveRandomReward } from '@/app/randomreward-simulator/types'

const NOW_MS = Date.UTC(2026, 0, 1, 12, 0, 0)
const FUTURE_MS = NOW_MS + 60 * 60 * 1000
const PAST_MS = NOW_MS - 60 * 1000

function createRegistrySnapshot<TItem>(
  items: [string, TItem][] = [],
  overrides: Partial<Omit<InitRegistrySnapshot<TItem>, 'items'>> = {},
): InitRegistrySnapshot<TItem> {
  return {
    hasInitialized: true,
    userClearedAll: false,
    items: new Map(items),
    ...overrides,
  }
}

function createChainOffer(overrides: Partial<ActiveChainOffer> = {}): ActiveChainOffer {
  return {
    config: CHAIN_OFFER_CONFIG,
    startedAt: NOW_MS - 60 * 1000,
    expiresAt: FUTURE_MS,
    items: [],
    completed: false,
    ...overrides,
  }
}

function createQuest(status: QuestStatus): ActiveQuest {
  return {
    progressCurrent: status === 'in_progress' ? 1 : 10,
    progressTarget: 10,
    progressEvent: 'PLAY',
    status,
    title: 'Test quest',
    description: 'Test quest description',
    rewards: [],
  }
}

function createQuestline(overrides: Partial<ActiveQuestline> = {}): ActiveQuestline {
  return {
    config: QUESTLINE_CONFIG,
    startedAt: NOW_MS - 60 * 1000,
    expiresAt: FUTURE_MS,
    allQuestsCompletedAt: 0,
    quests: [createQuest('in_progress')],
    bonusReward: {
      claimed: false,
      rewards: [],
    },
    ...overrides,
  }
}

function createRandomReward(overrides: Partial<ActiveRandomReward> = {}): ActiveRandomReward {
  return {
    id: 'preset-default',
    config: getDefaultConfigForTheme('default'),
    createdAt: NOW_MS - 60 * 1000,
    expiresAt: FUTURE_MS,
    status: 'available',
    prizes: [],
    ...overrides,
  }
}

function createSnapshot(overrides: Partial<InitSnapshot> = {}): InitSnapshot {
  return {
    visibleIconCount: 1,
    nowMs: NOW_MS,
    chain: createRegistrySnapshot<ActiveChainOffer>(),
    questline: createRegistrySnapshot<ActiveQuestline>(),
    randomReward: createRegistrySnapshot<ActiveRandomReward>(),
    ...overrides,
  }
}

function expectFullPresetPlan(plan: InitPlan, shouldResetRegistries: boolean): void {
  expect(plan).toEqual({
    shouldResetRegistries,
    chainPresetIdsToCreate: [...CHAIN_OFFER_PRESET_IDS],
    chainShouldMarkInitialized: true,
    questlinePresetIdsToCreate: [...QUESTLINE_PRESET_IDS],
    questlineShouldMarkInitialized: true,
    randomRewardPresetIdsToCreate: RANDOM_REWARD_PRESETS.map((preset) => preset.id),
    randomRewardShouldMarkInitialized: true,
  })
}

describe('computeInitPlan', () => {
  it('plans a full registry reset when no feature icons are visible', () => {
    const plan = computeInitPlan(
      createSnapshot({
        visibleIconCount: 0,
        chain: createRegistrySnapshot([[PRESET_IDS.chainOffer, createChainOffer()]], { userClearedAll: true }),
        questline: createRegistrySnapshot([[PRESET_IDS.figmaQuest, createQuestline()]], { userClearedAll: true }),
        randomReward: createRegistrySnapshot([['preset-default', createRandomReward()]], { userClearedAll: true }),
      }),
    )

    expectFullPresetPlan(plan, true)
    expect(planHasWork(plan)).toBe(true)
  })

  it('does not recreate user-cleared registries while icons remain visible', () => {
    const plan = computeInitPlan(
      createSnapshot({
        chain: createRegistrySnapshot([], { userClearedAll: true }),
        questline: createRegistrySnapshot([], { userClearedAll: true }),
        randomReward: createRegistrySnapshot([], { userClearedAll: true }),
      }),
    )

    expect(plan).toEqual({
      shouldResetRegistries: false,
      chainPresetIdsToCreate: [],
      chainShouldMarkInitialized: false,
      questlinePresetIdsToCreate: [],
      questlineShouldMarkInitialized: false,
      randomRewardPresetIdsToCreate: [],
      randomRewardShouldMarkInitialized: false,
    })
    expect(planHasWork(plan)).toBe(false)
  })

  it('plans missing or stale preset IDs without duplicating a usable Figma questline', () => {
    const plan = computeInitPlan(
      createSnapshot({
        chain: createRegistrySnapshot([
          [PRESET_IDS.chainOffer, createChainOffer()],
          [PRESET_IDS.figmaChainOffer, createChainOffer({ completed: true })],
          [PRESET_IDS.figmaChainOfferJackpota, createChainOffer({ expiresAt: PAST_MS })],
        ]),
        questline: createRegistrySnapshot([
          ['existing-figma-questline', createQuestline({ config: FIGMA_QUEST_CONFIG })],
        ]),
        randomReward: createRegistrySnapshot([
          ['preset-default', createRandomReward({ status: 'claimed' })],
          ['preset-loyalty', createRandomReward({ id: 'preset-loyalty' })],
          ['preset-birthday', createRandomReward({ id: 'preset-birthday', expiresAt: PAST_MS })],
        ]),
      }),
    )

    expect(plan).toEqual({
      shouldResetRegistries: false,
      chainPresetIdsToCreate: [PRESET_IDS.figmaChainOffer, PRESET_IDS.figmaChainOfferJackpota],
      chainShouldMarkInitialized: true,
      questlinePresetIdsToCreate: [PRESET_IDS.simpleQuest, PRESET_IDS.questline, PRESET_IDS.sequentialSlimQuest],
      questlineShouldMarkInitialized: true,
      randomRewardPresetIdsToCreate: ['preset-default', 'preset-birthday', 'preset-figma'],
      randomRewardShouldMarkInitialized: true,
    })
  })

  it('returns no work when initialized registries already have usable presets', () => {
    const plan = computeInitPlan(
      createSnapshot({
        chain: createRegistrySnapshot(CHAIN_OFFER_PRESET_IDS.map((presetId) => [presetId, createChainOffer()])),
        questline: createRegistrySnapshot(QUESTLINE_PRESET_IDS.map((presetId) => [presetId, createQuestline()])),
        randomReward: createRegistrySnapshot(
          RANDOM_REWARD_PRESETS.map((preset) => [preset.id, createRandomReward({ id: preset.id })]),
        ),
      }),
    )

    expect(plan).toEqual({
      shouldResetRegistries: false,
      chainPresetIdsToCreate: [],
      chainShouldMarkInitialized: false,
      questlinePresetIdsToCreate: [],
      questlineShouldMarkInitialized: false,
      randomRewardPresetIdsToCreate: [],
      randomRewardShouldMarkInitialized: false,
    })
    expect(planHasWork(plan)).toBe(false)
  })
})
