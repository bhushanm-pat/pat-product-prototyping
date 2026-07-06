/**
 * Quest Title Override Tests
 *
 * Verifies QuestConfig.title flows into the active quest while omitted
 * titles keep the generated template title.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { useQuestlineRegistry } from '../stores/useQuestlineRegistry'
import { createRng } from '../utils/generators/createRng'
import type { QuestlineConfig } from '../types'
import { must } from '@/shared/utils/guards'

const TEST_ID = 'test-questline-title-override'

const config: QuestlineConfig = {
  visualStyle: 'sequential_slim',
  quests: [
    {
      progressEvent: 'PLAY',
      target: 5,
      title: 'Win FREE SC 25 on slot games',
      rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WAGER',
      target: 25,
      rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
    },
  ],
  bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
  durationMinutes: 5,
  claimWindowMinutes: 0.5,
}

describe('quest title override', () => {
  beforeEach(() => {
    useQuestlineRegistry.getState().clear()
  })

  it('uses the config quest title when provided and falls back to the generated title', () => {
    const result = useQuestlineRegistry.getState().create(TEST_ID, config, createRng(42))

    expect(result.success).toBe(true)
    const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
    expect(questline.quests[0]?.title).toBe('Win FREE SC 25 on slot games')
    expect(questline.quests[1]?.title).toBe('Quest 2: High Roller')
  })
})
