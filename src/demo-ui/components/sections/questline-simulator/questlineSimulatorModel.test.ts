import { describe, expect, it } from 'vitest'

import type { ActiveQuestline, ProgressEvent } from '@/app/questline-simulator'
import {
  QUESTLINE_REVIEW_PRESETS,
  createFigmaQuestlineConfig,
  createQuestlineConfig,
  createSimpleConfig,
  generateRandomQuests,
  getQuestlineLabel,
  isQuestlinePresetActive,
  resizeQuestList,
} from './questlineSimulatorModel'

function activeQuestline(config: ActiveQuestline['config']): ActiveQuestline {
  return {
    config,
    startedAt: 0,
    expiresAt: 1,
    allQuestsCompletedAt: 0,
    quests: [],
    bonusReward: { claimed: false, rewards: [] },
  }
}

describe('questlineSimulatorModel', () => {
  it('defines simulator presets with expected quest counts', () => {
    expect(createSimpleConfig()).toHaveLength(1)
    expect(createQuestlineConfig()).toHaveLength(2)
    expect(createFigmaQuestlineConfig()).toHaveLength(4)
  })

  it('matches active review presets by visual style and quest content', () => {
    const figmaPreset = QUESTLINE_REVIEW_PRESETS.find((preset) => preset.id === 'figma-four-step')
    if (!figmaPreset) throw new Error('figma preset missing')

    expect(isQuestlinePresetActive(figmaPreset, 'figma', createFigmaQuestlineConfig())).toBe(true)
    expect(isQuestlinePresetActive(figmaPreset, 'normal', createFigmaQuestlineConfig())).toBe(false)
    expect(isQuestlinePresetActive(figmaPreset, 'figma', createQuestlineConfig())).toBe(false)
  })

  it('builds compact status labels from runtime questlines', () => {
    expect(
      getQuestlineLabel(
        activeQuestline({
          visualStyle: 'normal',
          quests: createSimpleConfig(),
          bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          durationMinutes: 15,
          claimWindowMinutes: 5,
        }),
      ),
    ).toBe('Simple')
    expect(
      getQuestlineLabel(
        activeQuestline({
          visualStyle: 'sequential_slim',
          quests: createQuestlineConfig(),
          bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          durationMinutes: 15,
          claimWindowMinutes: 5,
        }),
      ),
    ).toBe('Slim 2Q')
  })
})

describe('random quest generation', () => {
  function sequenceRng(values: number[]): () => number {
    let index = 0
    return () => {
      const value = values[index % values.length] ?? 0
      index += 1
      return value
    }
  }

  const QUEST_TARGET_RANGES: Record<ProgressEvent, { min: number; max: number; step: number }> = {
    PLAY: { min: 3, max: 10, step: 1 },
    WAGER: { min: 50, max: 250, step: 25 },
    WIN: { min: 50, max: 150, step: 25 },
  }

  it('generates the requested number of quests with valid targets and rewards', () => {
    const quests = generateRandomQuests(4, sequenceRng([0, 0.2, 0.4, 0.6, 0.8, 0.99, 0.5, 0.1]))

    expect(quests).toHaveLength(4)
    for (const quest of quests) {
      const range = QUEST_TARGET_RANGES[quest.progressEvent]
      expect(quest.target).toBeGreaterThanOrEqual(range.min)
      expect(quest.target).toBeLessThanOrEqual(range.max)
      expect((quest.target - range.min) % range.step).toBe(0)

      const rewardEnabled =
        quest.rewards.gc ||
        quest.rewards.sc ||
        quest.rewards.freeSpins ||
        quest.rewards.collectiblePack ||
        quest.rewards.avatar === true
      expect(rewardEnabled).toBe(true)
    }
  })

  it('generates at least one quest for non-positive counts', () => {
    expect(generateRandomQuests(0, sequenceRng([0.5]))).toHaveLength(1)
  })

  it('keeps configured quests when resizing and appends random ones on growth', () => {
    const existing = createQuestlineConfig()

    const shrunk = resizeQuestList(existing, 1, sequenceRng([0.5]))
    expect(shrunk).toHaveLength(1)
    expect(shrunk[0]).toEqual(existing[0])

    const grown = resizeQuestList(existing, 4, sequenceRng([0.3, 0.7, 0.1, 0.9]))
    expect(grown).toHaveLength(4)
    expect(grown[0]).toEqual(existing[0])
    expect(grown[1]).toEqual(existing[1])
  })
})
