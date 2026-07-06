/**
 * Questline + Wallet Cross-Store Integration Test
 *
 * Tests that questline progress, reward claiming, and wallet balance
 * changes work correctly across store boundaries.
 * Uses real stores — no mocks.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { createRng } from '@/app/questline-simulator/utils/generators/createRng'
import type { QuestlineConfig } from '@/app/questline-simulator/types'

/** Get a questline item by ID, throwing if not found (avoids non-null assertions). */
function getItem(id: string) {
  const item = useQuestlineRegistry.getState().items.get(id)
  if (item === undefined) throw new Error(`Questline "${id}" not found in registry`)
  return item
}

function createConfig(overrides: Partial<QuestlineConfig> = {}): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [
      {
        progressEvent: 'WAGER',
        target: 100,
        rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
      },
    ],
    bonusReward: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
    durationMinutes: 5,
    claimWindowMinutes: 5,
    ...overrides,
  }
}

describe('Questline + Wallet Integration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useQuestlineRegistry.getState().clear()
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('WAGER quest progress matches the bet amount deducted from wallet', () => {
    const { create, recordSpin } = useQuestlineRegistry.getState()
    create('ql-1', createConfig(), createRng(42))

    const initialSC = useWalletStore.getState().sc

    // Simulate a wager of 50 SC
    const betAmount = 50
    useWalletStore.getState().subtractSC(betAmount)
    recordSpin('ql-1', { bet: betAmount, win: 0 })

    // Wallet decreased by bet
    expect(useWalletStore.getState().sc).toBe(initialSC - betAmount)

    // Questline progress increased by bet
    const questline = getItem('ql-1')
    expect(questline.quests[0]!.progressCurrent).toBe(betAmount)
  })

  it('multiple spins accumulate progress toward quest completion', () => {
    const { create, recordSpin } = useQuestlineRegistry.getState()
    const config = createConfig({
      quests: [
        {
          progressEvent: 'PLAY',
          target: 3,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    create('ql-2', config, createRng(42))

    recordSpin('ql-2', { bet: 10, win: 0 })
    recordSpin('ql-2', { bet: 10, win: 0 })

    let questline = getItem('ql-2')
    expect(questline.quests[0]!.progressCurrent).toBe(2)
    expect(questline.quests[0]!.status).toBe('in_progress')

    recordSpin('ql-2', { bet: 10, win: 0 })

    questline = getItem('ql-2')
    expect(questline.quests[0]!.progressCurrent).toBe(3)
    expect(questline.quests[0]!.status).toBe('unclaimed')
  })

  it('full lifecycle: create → progress → claim quest → claim bonus', () => {
    const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
    const config = createConfig({
      quests: [
        {
          progressEvent: 'PLAY',
          target: 2,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    create('ql-lifecycle', config, createRng(42))

    // Progress to completion
    recordSpin('ql-lifecycle', { bet: 10, win: 0 })
    recordSpin('ql-lifecycle', { bet: 10, win: 0 })

    let ql = getItem('ql-lifecycle')
    expect(ql.quests[0]!.status).toBe('unclaimed')

    // Claim quest
    const claimResult = claimQuestReward('ql-lifecycle', 0)
    expect(claimResult.success).toBe(true)

    ql = getItem('ql-lifecycle')
    expect(ql.quests[0]!.status).toBe('completed')

    // Claim bonus
    const bonusResult = claimBonusReward('ql-lifecycle')
    expect(bonusResult.success).toBe(true)

    ql = getItem('ql-lifecycle')
    expect(ql.bonusReward.claimed).toBe(true)
  })

  it('expired questline blocks all progress and claims', () => {
    const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
    const config = createConfig({ durationMinutes: 5, claimWindowMinutes: 5 })
    create('ql-expired', config, createRng(42))

    // Complete quest during active phase
    for (let i = 0; i < 100; i++) {
      recordSpin('ql-expired', { bet: 1, win: 0 })
    }

    // Advance past expiry AND claim window
    vi.advanceTimersByTime(15 * 60 * 1000) // 15 minutes

    // Progress blocked
    const spinResult = recordSpin('ql-expired', { bet: 10, win: 0 })
    expect(spinResult.applied).toBe(false)

    // Claim blocked
    const claimResult = claimQuestReward('ql-expired', 0)
    expect(claimResult.success).toBe(false)
    expect(claimResult.reason).toBe('expired')
  })

  it('multi-quest with WIN carryover: excess win from quest 1 transfers to quest 2', () => {
    const { create, recordSpin } = useQuestlineRegistry.getState()
    const config = createConfig({
      quests: [
        {
          progressEvent: 'WIN',
          target: 50,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
        {
          progressEvent: 'WIN',
          target: 50,
          rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    create('ql-carryover', config, createRng(42))

    // Win 80 — quest 1 caps at 50, excess 30 carries to quest 2
    recordSpin('ql-carryover', { bet: 10, win: 80 })

    const ql = getItem('ql-carryover')
    expect(ql.quests[0]!.progressCurrent).toBe(50)
    expect(ql.quests[0]!.status).toBe('unclaimed')
    expect(ql.quests[1]!.progressCurrent).toBe(30)
    expect(ql.quests[1]!.status).toBe('in_progress')
  })

  it('no carryover between different progress event types', () => {
    const { create, recordSpin } = useQuestlineRegistry.getState()
    const config = createConfig({
      quests: [
        {
          progressEvent: 'WIN',
          target: 50,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
        {
          progressEvent: 'PLAY',
          target: 5,
          rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    create('ql-no-carry', config, createRng(42))

    // Win 80 — quest 1 caps at 50, quest 2 is PLAY so no carryover
    recordSpin('ql-no-carry', { bet: 10, win: 80 })

    const ql = getItem('ql-no-carry')
    expect(ql.quests[0]!.progressCurrent).toBe(50)
    expect(ql.quests[1]!.progressCurrent).toBe(0) // PLAY event, not WIN — no carryover
  })
})
