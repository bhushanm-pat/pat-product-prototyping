import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useChainOfferRegistry, type ChainOfferConfig } from '@/app/chainoffer-simulator'
import { useBrandStore } from '@/app/brands'
import { useQuestlineRegistry, type QuestlineConfig } from '@/app/questline-simulator'
import {
  getDefaultConfigForTheme,
  useRandomRewardRegistry,
  type RandomRewardConfig,
} from '@/app/randomreward-simulator'
import {
  DEFAULT_REVEAL_DELAY_MS,
  DEFAULT_SPIN_DURATION_MS,
  useRandomRewardAnimationStore,
} from '@/app/stores/features/useRandomRewardAnimationStore'
import { useRandomRewardStore } from '@/app/stores/features/useRandomRewardStore'
import { ChainOfferSimulatorSection } from '@/demo-ui/components/sections/chainoffer-simulator'
import { LiveStatusDisplay as ChainOfferLiveStatusDisplay } from '@/demo-ui/components/sections/chainoffer-simulator/LiveStatusDisplay'
import { QuestlineSimulatorSection } from '@/demo-ui/components/sections/questline-simulator'
import { RandomRewardSimulatorSection } from '@/demo-ui/components/sections/randomreward-simulator'
import { LiveStatusDisplay as RandomRewardLiveStatusDisplay } from '@/demo-ui/components/sections/randomreward-simulator/LiveStatusDisplay'
import { nth } from '@/tests/setup'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('Simulator quick-start actions', () => {
  beforeEach(() => {
    localStorage.clear()
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useChainOfferRegistry.getState().clear()
    useQuestlineRegistry.getState().clear()
    useRandomRewardRegistry.getState().clear()
    useRandomRewardAnimationStore.setState({
      revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
      showSpinAnimation: false,
      spinDurationMs: DEFAULT_SPIN_DURATION_MS,
    })
    useRandomRewardStore.setState({
      isListDialogOpen: false,
      isSpinning: false,
      placementRewardId: null,
      rewards: new Map(),
      wheelRewardId: null,
      wonPrize: null,
    })
  })

  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  it('generates a chain offer directly from the empty state', async () => {
    render(<ChainOfferSimulatorSection />)

    fireEvent.click(screen.getByTestId('chainoffer-empty-generate'))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(1)
    })
    expect(screen.getByTestId('chainoffer-list-section')).toHaveTextContent('Active Offers (1)')
    expect(screen.getByRole('status', { name: 'Chain offer live status' })).toHaveTextContent('Active')
  })

  it('numbers duplicate active chain offers for selection and removal', () => {
    const config = duplicateChainOfferConfig()
    useChainOfferRegistry.getState().create('chain-a', config)
    useChainOfferRegistry.getState().create('chain-b', config)

    render(<ChainOfferSimulatorSection />)

    expect(screen.getByText('Chain #1')).toBeInTheDocument()
    expect(screen.getByText('Chain #2')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select chain offer 1, 0\/3 claimed/ })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select chain offer 2, 0\/3 claimed/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remove chain offer 2, 0\/3 claimed/ })).toBeInTheDocument()
  })

  it('generates another chain offer from the active list header', async () => {
    useChainOfferRegistry.getState().create('chain-a', duplicateChainOfferConfig())

    render(<ChainOfferSimulatorSection />)

    fireEvent.click(screen.getByTestId('chainoffer-quick-generate'))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(2)
    })
    expect(screen.getByTestId('chainoffer-list-section')).toHaveTextContent('Active Offers (2)')
  })

  it('generates a Figma Dynamic chain offer from explicit controls', async () => {
    render(<ChainOfferSimulatorSection />)

    expect(screen.queryByRole('group', { name: 'Chain offer review presets' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'Dynamic' }))
    fireEvent.click(screen.getByRole('button', { name: 'Generate Random Offer' }))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(1)
    })

    const generatedOffer = Array.from(useChainOfferRegistry.getState().items.values())[0]
    expect(generatedOffer?.config).toMatchObject({
      offerType: 'CHAIN_OFFER',
      visualStyle: 'figma-dynamic',
    })
  })

  it('generates the classic Figma chain offer from explicit controls', async () => {
    render(<ChainOfferSimulatorSection />)

    fireEvent.click(screen.getByRole('radio', { name: 'Figma' }))
    fireEvent.click(screen.getByRole('button', { name: 'Generate Random Offer' }))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(1)
    })

    const generatedOffer = Array.from(useChainOfferRegistry.getState().items.values())[0]
    expect(generatedOffer?.config).toMatchObject({
      offerType: 'CHAIN_OFFER',
      visualStyle: 'figma',
    })
    expect(generatedOffer?.config.items).toHaveLength(2)
  })

  it('generates Jackpota classic Figma chain offers with three offers', async () => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })
    render(<ChainOfferSimulatorSection />)

    fireEvent.click(screen.getByRole('radio', { name: 'Figma' }))
    fireEvent.click(screen.getByRole('button', { name: 'Generate Random Offer' }))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(1)
    })

    const generatedOffer = Array.from(useChainOfferRegistry.getState().items.values())[0]
    expect(generatedOffer?.config).toMatchObject({
      offerType: 'CHAIN_OFFER',
      visualStyle: 'figma',
    })
    expect(generatedOffer?.config.items).toHaveLength(3)
  })

  it('generates exactly one Jackpota classic Figma multioptional offer from the selected configuration', async () => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })
    render(<ChainOfferSimulatorSection />)

    fireEvent.click(screen.getByRole('radio', { name: 'Figma' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Multioptional' }))
    fireEvent.click(screen.getByRole('button', { name: 'Generate Random Offer' }))

    await waitFor(() => {
      expect(useChainOfferRegistry.getState().items.size).toBe(1)
    })

    const generatedOffer = Array.from(useChainOfferRegistry.getState().items.values())[0]
    expect(generatedOffer?.config).toMatchObject({
      offerType: 'MULTIOPTIONAL',
      visualStyle: 'figma',
    })
    expect(generatedOffer?.config.items).toHaveLength(3)
    expect(generatedOffer?.config.items.every((item) => item.type === 'PURCHASE')).toBe(true)
    expect(screen.getByTestId('chainoffer-list-section')).toHaveTextContent('Active Offers (1)')
  })

  it('names chain-offer setup toggle groups for quick review navigation', () => {
    render(<ChainOfferSimulatorSection />)

    expect(screen.getByRole('radiogroup', { name: 'Offer type' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Chain offer visual style' })).toBeInTheDocument()
  })

  it('opens chain offer add controls when empty even if the section was previously collapsed', () => {
    localStorage.setItem('section-state-chainoffer-add-section', 'false')

    render(<ChainOfferSimulatorSection />)

    expect(screen.getByTestId('chainoffer-add-section-header')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('radiogroup', { name: 'Offer type' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Chain offer visual style' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Chain offer review presets' })).not.toBeInTheDocument()
  })

  it('shows a visible missing state for stale chain-offer selections', () => {
    render(<ChainOfferLiveStatusDisplay offerId='missing-offer' />)

    expect(screen.getByText('Offer not found')).toBeInTheDocument()
  })

  it('starts a questline directly from the empty state', async () => {
    render(<QuestlineSimulatorSection />)

    fireEvent.click(screen.getByTestId('questline-empty-start'))

    await waitFor(() => {
      expect(useQuestlineRegistry.getState().items.size).toBe(1)
    })
    expect(screen.getByTestId('questline-list-section')).toHaveTextContent('Active Questlines (1)')
    expect(screen.getByRole('status', { name: 'Questline live status' })).toHaveTextContent('Active')
    expect(screen.getByTestId('live-status-display-debug-complete-quest-1')).toHaveAccessibleName('Complete quest 1')
  })

  it('numbers duplicate active questlines for selection and removal', () => {
    const config = duplicateQuestlineConfig()
    useQuestlineRegistry.getState().create('questline-a', config)
    useQuestlineRegistry.getState().create('questline-b', config)

    render(<QuestlineSimulatorSection />)

    expect(screen.getByText('2 Quests #1')).toBeInTheDocument()
    expect(screen.getByText('2 Quests #2')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select 2 Quests questline 1, 0\/2 complete/ })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select 2 Quests questline 2, 0\/2 complete/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remove 2 Quests questline 2, 0\/2 complete/ })).toBeInTheDocument()
  })

  it('starts a questline directly from a review preset', async () => {
    render(<QuestlineSimulatorSection />)

    expect(screen.getByRole('group', { name: 'Questline review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('questline-preset-figma-four-step'))

    await waitFor(() => {
      expect(useQuestlineRegistry.getState().items.size).toBe(1)
    })

    const generatedQuestline = Array.from(useQuestlineRegistry.getState().items.values())[0]
    expect(generatedQuestline?.config.visualStyle).toBe('figma')
    expect(generatedQuestline?.config.quests).toHaveLength(4)
    expect(screen.getByTestId('questline-preset-figma-four-step')).toHaveAttribute('aria-pressed', 'true')
  })

  it('starts a Sequential Slim questline from quick style controls', async () => {
    render(<QuestlineSimulatorSection />)

    fireEvent.click(screen.getByRole('radio', { name: 'Slim' }))

    expect(screen.getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '1' })).toBeDisabled()

    fireEvent.click(screen.getByTestId('questline-simulator-start'))

    await waitFor(() => {
      expect(useQuestlineRegistry.getState().items.size).toBe(1)
    })

    const generatedQuestline = Array.from(useQuestlineRegistry.getState().items.values())[0]
    expect(generatedQuestline?.config.visualStyle).toBe('sequential_slim')
    expect(generatedQuestline?.config.quests).toHaveLength(2)
    expect(screen.getByTestId('questline-list-section')).toHaveTextContent('Slim 2Q')
  })

  it('advances questline debug completion through locked quests and claim phase', async () => {
    render(<QuestlineSimulatorSection />)

    fireEvent.click(screen.getByTestId('questline-preset-figma-four-step'))

    await waitFor(() => {
      expect(useQuestlineRegistry.getState().items.size).toBe(1)
    })

    const [questlineId] = nth(Array.from(useQuestlineRegistry.getState().items.entries()), 0)
    const completeQuest1 = screen.getByTestId('live-status-display-debug-complete-quest-1')
    const completeQuest2 = screen.getByTestId('live-status-display-debug-complete-quest-2')

    expect(completeQuest1).not.toBeDisabled()
    expect(completeQuest2).toBeDisabled()

    fireEvent.click(completeQuest1)

    expect(nth(useQuestlineRegistry.getState().items.get(questlineId)?.quests ?? [], 0).status).toBe('unclaimed')
    expect(nth(useQuestlineRegistry.getState().items.get(questlineId)?.quests ?? [], 1).status).toBe('in_progress')
    expect(screen.getByTestId('live-status-display-debug-complete-quest-2')).not.toBeDisabled()

    fireEvent.click(screen.getByTestId('live-status-display-debug-complete-quest-2'))
    fireEvent.click(screen.getByTestId('live-status-display-debug-complete-quest-3'))
    fireEvent.click(screen.getByTestId('live-status-display-debug-complete-quest-4'))

    expect(screen.getByRole('status', { name: 'Questline live status' })).toHaveTextContent('Claim')
    expect(screen.getByRole('status', { name: 'Questline live status' })).toHaveTextContent('BonusClaimable')
  })

  it('clears questline preset active state after editing the preset quest structure', async () => {
    render(<QuestlineSimulatorSection />)

    const preset = screen.getByTestId('questline-preset-figma-four-step')
    fireEvent.click(preset)

    await waitFor(() => {
      expect(preset).toHaveAttribute('aria-pressed', 'true')
    })

    fireEvent.click(screen.getByTestId('questline-advanced-options'))

    const firstSpinTarget = nth(screen.getAllByRole('spinbutton', { name: 'Target (spins)' }), 0)
    fireEvent.focus(firstSpinTarget)
    fireEvent.change(firstSpinTarget, {
      target: { value: '6' },
    })
    fireEvent.blur(firstSpinTarget)

    expect(preset).toHaveAttribute('aria-pressed', 'false')
  })

  it('names questline setup toggle groups for quick review navigation', () => {
    render(<QuestlineSimulatorSection />)

    expect(screen.getByRole('radiogroup', { name: 'Quest count' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Questline visual style' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Claim window' })).toBeInTheDocument()
  })

  it('opens questline add controls when empty even if the section was previously collapsed', () => {
    localStorage.setItem('section-state-questline-add-section', 'false')

    render(<QuestlineSimulatorSection />)

    expect(screen.getByTestId('questline-add-section-header')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('group', { name: 'Questline review presets' })).toBeInTheDocument()
  })

  it('adds a random reward directly from the empty state', () => {
    render(<RandomRewardSimulatorSection />)

    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('default')

    fireEvent.click(screen.getByTestId('randomreward-empty-add'))

    expect(useRandomRewardRegistry.getState().items.size).toBe(1)
    expect(screen.getByTestId('randomreward-list-section')).toHaveTextContent('Active Rewards (1)')
    expect(screen.getByRole('status', { name: 'Random reward live status' })).toHaveTextContent('Available')
    expect(screen.getByTestId('live-status-display-debug-set-won-prize-1')).toHaveAccessibleName(
      /Force .+ as winning prize/,
    )
  })

  it('normalizes stale animation defaults when creating random rewards', () => {
    useRandomRewardAnimationStore.setState({
      revealDelayMs: Number.POSITIVE_INFINITY,
      showSpinAnimation: true,
      spinDurationMs: Number.NaN,
    })

    render(<RandomRewardSimulatorSection />)

    fireEvent.click(screen.getByTestId('randomreward-empty-add'))

    const generatedReward = Array.from(useRandomRewardRegistry.getState().items.values())[0]
    expect(generatedReward?.config).toMatchObject({
      revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
      showSpinAnimation: true,
      spinDurationMs: DEFAULT_SPIN_DURATION_MS,
    })
  })

  it('numbers duplicate active random rewards for selection and removal', () => {
    const config = duplicateRandomRewardConfig()
    useRandomRewardRegistry.getState().create('reward-a', config)
    useRandomRewardRegistry.getState().create('reward-b', config)

    render(<RandomRewardSimulatorSection />)

    expect(screen.getByText('Daily Spin #1')).toBeInTheDocument()
    expect(screen.getByText('Daily Spin #2')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select random reward Daily Spin 1, Default theme/ })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select random reward Daily Spin 2, Default theme/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remove random reward Daily Spin 2, Default theme/ })).toBeInTheDocument()
  })

  it('keeps duplicate random reward prize buttons keyed by index', () => {
    const originalConsoleError = console.error
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((message?: unknown, ...args: unknown[]) => {
      if (typeof message === 'string' && message.includes('Encountered two children with the same key')) {
        throw new Error(message)
      }
      originalConsoleError(message, ...args)
    })

    try {
      useRandomRewardRegistry.getState().create('reward-duplicate-prizes', {
        ...duplicateRandomRewardConfig(),
        prizes: [
          { type: 'GC', amount: 1000, label: 'Same Prize', weight: 10 },
          { type: 'GC', amount: 1000, label: 'Same Prize', weight: 10 },
          { type: 'GC', amount: 1000, label: 'Same Prize', weight: 10 },
        ],
      })

      render(<RandomRewardLiveStatusDisplay rewardId='reward-duplicate-prizes' />)

      const secondPrize = screen.getByTestId('live-status-display-debug-set-won-prize-2')
      expect(secondPrize).toHaveAccessibleName('Force Same Prize as winning prize')

      fireEvent.click(secondPrize)

      expect(secondPrize).toHaveAttribute('aria-pressed', 'true')
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })

  it('adds a random reward directly from a review preset', () => {
    render(<RandomRewardSimulatorSection />)

    expect(screen.getByRole('group', { name: 'Random reward review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('randomreward-preset-figma-wheel'))

    expect(useRandomRewardRegistry.getState().items.size).toBe(1)

    const generatedReward = Array.from(useRandomRewardRegistry.getState().items.values())[0]
    expect(generatedReward?.config).toMatchObject({
      theme: 'figma_wheel',
      name: 'Figma Wheel',
    })
    expect(generatedReward?.config.prizes).toHaveLength(6)
    expect(screen.getByTestId('randomreward-preset-figma-wheel')).toHaveAttribute('aria-pressed', 'true')
  })

  it('clears random reward preset active state after editing preset duration', () => {
    render(<RandomRewardSimulatorSection />)

    const preset = screen.getByTestId('randomreward-preset-figma-wheel')
    fireEvent.click(preset)
    expect(preset).toHaveAttribute('aria-pressed', 'true')

    fireEvent.change(screen.getByLabelText('Duration'), { target: { value: '60' } })

    expect(preset).toHaveAttribute('aria-pressed', 'false')
  })

  it('opens random reward add controls when empty even if the section was previously collapsed', () => {
    localStorage.setItem('section-state-randomreward-add-section', 'false')

    render(<RandomRewardSimulatorSection />)

    expect(screen.getByTestId('randomreward-add-section-header')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('group', { name: 'Random reward review presets' })).toBeInTheDocument()
  })

  it('refreshes random reward dialog availability when a reward expires on the timer tick', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'))
    render(<RandomRewardSimulatorSection />)

    fireEvent.click(screen.getByTestId('randomreward-empty-add'))

    expect(useRandomRewardRegistry.getState().items.size).toBe(1)

    const [rewardId, reward] = nth(Array.from(useRandomRewardRegistry.getState().items.entries()), 0)
    act(() => {
      useRandomRewardRegistry.setState((state) => {
        const items = new Map(state.items)
        items.set(rewardId, { ...reward, expiresAt: Date.now() + 500 })
        return { items }
      })
    })

    expect(screen.getByTestId('live-status-display-select-reward')).not.toBeDisabled()

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByTestId('live-status-display-select-reward')).toBeDisabled()
    expect(screen.getByRole('status', { name: 'Random reward live status' })).toHaveTextContent('Expired')
    expect(screen.getByTestId('randomreward-debug-popup')).toBeDisabled()

    fireEvent.click(screen.getByTestId('randomreward-debug-reset'))

    expect(screen.getByRole('status', { name: 'Random reward live status' })).toHaveTextContent('Available')
    expect(screen.getByTestId('live-status-display-select-reward')).not.toBeDisabled()
    expect(screen.getByTestId('randomreward-debug-popup')).not.toBeDisabled()
  })

  it('closes converted random reward previews when removing the simulator reward', () => {
    render(<RandomRewardSimulatorSection />)

    fireEvent.click(screen.getByTestId('randomreward-empty-add'))
    const [rewardId] = nth(Array.from(useRandomRewardRegistry.getState().items.entries()), 0)

    fireEvent.click(screen.getByTestId('live-status-display-select-reward'))

    expect(useRandomRewardStore.getState().wheelRewardId).toBe(rewardId)

    fireEvent.click(screen.getByTestId(`status-table-remove-${rewardId}`))

    expect(useRandomRewardRegistry.getState().items.size).toBe(0)
    expect(useRandomRewardStore.getState().wheelRewardId).toBeNull()
    expect(useRandomRewardStore.getState().rewards.size).toBe(0)
  })

  it('disables random reward creation shortcuts while the converted preview is open', () => {
    render(<RandomRewardSimulatorSection />)

    fireEvent.click(screen.getByTestId('randomreward-empty-add'))
    const [rewardId] = nth(Array.from(useRandomRewardRegistry.getState().items.entries()), 0)
    fireEvent.click(screen.getByTestId('live-status-display-select-reward'))

    expect(useRandomRewardStore.getState().wheelRewardId).toBe(rewardId)
    expect(screen.getByTestId('live-status-display-select-reward')).toBeDisabled()
    expect(screen.getByTestId('add-random-reward-btn')).toBeDisabled()
    expect(screen.getByTestId('randomreward-preset-daily-spin')).toBeDisabled()

    fireEvent.click(screen.getByTestId('close-wheel-btn'))

    expect(useRandomRewardStore.getState().wheelRewardId).toBeNull()
    expect(screen.getByTestId('add-random-reward-btn')).not.toBeDisabled()
    expect(screen.getByTestId('randomreward-preset-daily-spin')).not.toBeDisabled()
  })
})

function duplicateChainOfferConfig(): ChainOfferConfig {
  return {
    durationMinutes: 30,
    offerType: 'CHAIN_OFFER',
    visualStyle: 'normal',
    items: [
      { type: 'FREE', rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
      { type: 'PURCHASE', price: 4.99, rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
      { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
    ],
  }
}

function duplicateQuestlineConfig(): QuestlineConfig {
  return {
    claimWindowMinutes: 0,
    durationMinutes: 5,
    visualStyle: 'normal',
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    quests: [
      { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
      {
        progressEvent: 'WAGER',
        target: 100,
        rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
      },
    ],
  }
}

function duplicateRandomRewardConfig(): RandomRewardConfig {
  return getDefaultConfigForTheme('default')
}
