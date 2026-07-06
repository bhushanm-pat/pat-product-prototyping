import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { getDefaultConfigForTheme, useRandomRewardRegistry } from '@/app/randomreward-simulator'
import { reinitializePresets, useAutoInitOffers } from '@/app/hooks/auto-init/useAutoInitOffers'
import { CHAIN_OFFER_CONFIG, FIGMA_QUEST_CONFIG, PRESET_IDS } from '@/app/data/presets'

function resetOfferRegistries(): void {
  localStorage.clear()

  const chainRegistry = useChainOfferRegistry.getState()
  chainRegistry.clear()
  chainRegistry.resetInitFlags()

  const questlineRegistry = useQuestlineRegistry.getState()
  questlineRegistry.clear()
  questlineRegistry.resetInitFlags()

  const randomRewardRegistry = useRandomRewardRegistry.getState()
  randomRewardRegistry.clear()
  randomRewardRegistry.resetInitFlags()
  randomRewardRegistry.clearSelection()
}

describe('reinitializePresets', () => {
  beforeEach(() => {
    resetOfferRegistries()
  })

  afterEach(() => {
    resetOfferRegistries()
  })

  it('recreates the default random reward presets from the shared preset definition', () => {
    reinitializePresets()

    const randomRewardRegistry = useRandomRewardRegistry.getState()
    const rewards = [...randomRewardRegistry.items.values()]

    expect([...randomRewardRegistry.items.keys()]).toEqual([
      'preset-default',
      'preset-loyalty',
      'preset-birthday',
      'preset-figma',
    ])
    expect(rewards.map((reward) => reward.config.theme)).toEqual([
      'default',
      'loyalty_wheel',
      'playfame_birthday',
      'figma_wheel',
    ])
    expect(randomRewardRegistry.hasInitialized).toBe(true)
    expect(randomRewardRegistry.userClearedAll).toBe(false)
  })
})

describe('useAutoInitOffers', () => {
  beforeEach(() => {
    resetOfferRegistries()
  })

  afterEach(() => {
    resetOfferRegistries()
  })

  it('adds missing load-time presets without duplicating an existing figma questline', async () => {
    act(() => {
      const chainRegistry = useChainOfferRegistry.getState()
      chainRegistry.create(PRESET_IDS.chainOffer, CHAIN_OFFER_CONFIG)
      chainRegistry.markInitialized()

      const questlineRegistry = useQuestlineRegistry.getState()
      questlineRegistry.create('existing-figma-questline', FIGMA_QUEST_CONFIG)
      questlineRegistry.markInitialized()

      const randomRewardRegistry = useRandomRewardRegistry.getState()
      randomRewardRegistry.create('preset-default', getDefaultConfigForTheme('default'))
      randomRewardRegistry.markInitialized()
    })

    renderHook(() => {
      useAutoInitOffers()
    })

    await waitFor(() => {
      expect([...useQuestlineRegistry.getState().items.keys()]).toEqual([
        'existing-figma-questline',
        PRESET_IDS.simpleQuest,
        PRESET_IDS.questline,
        PRESET_IDS.sequentialSlimQuest,
      ])
      expect([...useChainOfferRegistry.getState().items.keys()]).toEqual([
        PRESET_IDS.chainOffer,
        PRESET_IDS.figmaChainOffer,
        PRESET_IDS.figmaChainOfferJackpota,
      ])
      expect([...useRandomRewardRegistry.getState().items.keys()]).toEqual([
        'preset-default',
        'preset-loyalty',
        'preset-birthday',
        'preset-figma',
      ])
    })

    const figmaQuestlines = [...useQuestlineRegistry.getState().items.values()].filter(
      (questline) => questline.config.visualStyle === 'figma',
    )
    expect(figmaQuestlines).toHaveLength(1)
  })

  it('refreshes expired preset IDs so home feature icons fill back in after time away', async () => {
    const chainPresetIds = [PRESET_IDS.chainOffer, PRESET_IDS.figmaChainOffer, PRESET_IDS.figmaChainOfferJackpota]
    const questlinePresetIds = [
      PRESET_IDS.simpleQuest,
      PRESET_IDS.questline,
      PRESET_IDS.sequentialSlimQuest,
      PRESET_IDS.figmaQuest,
    ]
    const randomRewardPresetIds = ['preset-default', 'preset-loyalty', 'preset-birthday', 'preset-figma']

    act(() => {
      reinitializePresets()

      const chainRegistry = useChainOfferRegistry.getState()
      chainPresetIds.forEach((presetId) => {
        chainRegistry.debug_expire(presetId)
      })

      const questlineRegistry = useQuestlineRegistry.getState()
      questlinePresetIds.forEach((presetId) => {
        questlineRegistry.debug_expire(presetId)
      })
      useQuestlineRegistry.setState((state) => {
        const items = new Map(state.items)
        const expiredAt = Date.now() - 10 * 60 * 1000
        questlinePresetIds.forEach((presetId) => {
          const questline = items.get(presetId)
          if (questline) items.set(presetId, { ...questline, expiresAt: expiredAt })
        })
        return { items }
      })

      const randomRewardRegistry = useRandomRewardRegistry.getState()
      randomRewardPresetIds.forEach((presetId) => {
        randomRewardRegistry.debug_expire(presetId)
      })
    })

    renderHook(() => {
      useAutoInitOffers()
    })

    await waitFor(() => {
      const now = Date.now()

      chainPresetIds.forEach((presetId) => {
        expect(useChainOfferRegistry.getState().items.get(presetId)?.expiresAt).toBeGreaterThan(now)
      })
      questlinePresetIds.forEach((presetId) => {
        expect(useQuestlineRegistry.getState().items.get(presetId)?.expiresAt).toBeGreaterThan(now)
      })
      randomRewardPresetIds.forEach((presetId) => {
        const reward = useRandomRewardRegistry.getState().items.get(presetId)
        expect(reward?.expiresAt).toBeGreaterThan(now)
        expect(reward?.status).toBe('available')
      })
    })
  })
})
