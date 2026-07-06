import { beforeEach, describe, expect, it } from 'vitest'

import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import type { QuestlineConfig } from '@/app/questline-simulator/types'
import { createRng } from '@/app/questline-simulator/utils/generators/createRng'
import { must } from '@/shared/utils/guards'
import { nth } from '@/tests/setup'

const TEST_ID = 'invalid-spin-questline'

function createWagerConfig(): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [
      {
        progressEvent: 'WAGER',
        target: 200,
        rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
      },
    ],
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    durationMinutes: 5,
    claimWindowMinutes: 0.5,
  }
}

describe('questline recordSpin validation', () => {
  beforeEach(() => {
    useQuestlineRegistry.getState().clear()
  })

  it('rejects invalid spin results without mutating progress', () => {
    const { create, recordSpin } = useQuestlineRegistry.getState()
    create(TEST_ID, createWagerConfig(), createRng(42))

    for (const spinResult of [
      { bet: Number.NaN, win: 0 },
      { bet: 10, win: Number.POSITIVE_INFINITY },
      { bet: -1, win: 0 },
      { bet: 10, win: -1 },
    ]) {
      expect(recordSpin(TEST_ID, spinResult)).toEqual({ applied: false, reason: 'invalid_spin' })
    }

    const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
    expect(nth(questline.quests, 0).progressCurrent).toBe(0)
  })
})
