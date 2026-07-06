import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'
import { useFreeRewardPreviewStore } from '@/app/stores/features/useFreeRewardPreviewStore'
import { FreeRewardPreviewSection } from '@/demo-ui/components/sections/free-reward-preview/FreeRewardPreviewSection'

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

describe('FreeRewardPreviewSection', () => {
  beforeEach(() => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: FREE_REWARD_FEATURE_KEYS,
      isOpen: false,
      prizes: [],
      replayKey: 0,
    })
  })

  it('exposes prize pool chips as pressed toggle controls', () => {
    render(<FreeRewardPreviewSection />)

    expect(screen.getByRole('group', { name: 'Free reward prize pool' })).toBeInTheDocument()

    const scChip = screen.getByTestId('free-reward-pool-sc')
    expect(scChip).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(scChip)

    expect(scChip).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('6 / 7')).toBeInTheDocument()
    expect(useFreeRewardPreviewStore.getState().enabledTypes).not.toContain('sc')

    fireEvent.click(scChip)

    expect(scChip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('7 / 7')).toBeInTheDocument()
    expect(useFreeRewardPreviewStore.getState().enabledTypes).toContain('sc')
  })

  it('launches a free reward review preset directly', () => {
    render(<FreeRewardPreviewSection />)

    expect(screen.getByRole('group', { name: 'Free reward review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('free-reward-preset-pack-vault'))

    const state = useFreeRewardPreviewStore.getState()
    expect(state.isOpen).toBe(true)
    expect(state.enabledTypes).toEqual(['xp_variant', 'collectible_pack', 'avatar'])
    expect(state.prizes.map((prize) => prize.featureKey)).toEqual(['collectible_pack', 'avatar', 'xp_variant'])
    expect(screen.getByTestId('free-reward-preset-pack-vault')).toHaveAttribute('aria-pressed', 'true')
  })

  it('clears active preset state after reviewers change the generated combo', () => {
    render(<FreeRewardPreviewSection />)

    fireEvent.click(screen.getByTestId('free-reward-preset-pack-vault'))
    expect(screen.getByTestId('free-reward-preset-pack-vault')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('free-reward-regenerate'))

    expect(screen.getByTestId('free-reward-preset-pack-vault')).toHaveAttribute('aria-pressed', 'false')
  })

  it('displays stale prize pool feature keys normalized, then sanitizes on the next write', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['gc', 'gc', 'removed_reward' as never],
      prizes: [],
    })

    render(<FreeRewardPreviewSection />)

    // The store no longer rewrites seeded state on mount; the section displays it normalized.
    expect(screen.getByText('1 / 7')).toBeInTheDocument()
    expect(screen.getByTestId('free-reward-pool-gc')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('free-reward-pool-sc')).toHaveAttribute('aria-pressed', 'false')

    // The next action goes through the store's sanitizing writer, which fixes the persisted state.
    fireEvent.click(screen.getByTestId('free-reward-pool-sc'))

    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['gc', 'sc'])
  })

  it('displays a usable prize pool when all persisted keys are stale', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['removed_reward' as never],
      prizes: [],
    })

    render(<FreeRewardPreviewSection />)

    expect(screen.getByText('1 / 7')).toBeInTheDocument()
    expect(screen.getByTestId('free-reward-pool-gc')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('free-reward-regenerate')).not.toBeDisabled()

    // Regenerating routes through the store writer, replacing the stale pool with the displayed one.
    fireEvent.click(screen.getByTestId('free-reward-regenerate'))

    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['removed_reward'])
    expect(useFreeRewardPreviewStore.getState().prizes.map((prize) => prize.featureKey)).toEqual(['gc'])
  })

  it('displays stale prizes filtered to the enabled prize pool', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['gc'],
      prizes: [{ code: 'removed-prize', featureKey: 'removed_reward' as never }],
    })

    render(<FreeRewardPreviewSection />)

    expect(screen.getByText('Current combo: gc')).toBeInTheDocument()
    expect(screen.queryByText(/removed_reward/)).not.toBeInTheDocument()
    expect(screen.getByTestId('free-reward-open')).not.toBeDisabled()
  })

  it('keeps at least one prize pool type enabled', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['gc'],
      prizes: [],
    })

    render(<FreeRewardPreviewSection />)

    const gcChip = screen.getByTestId('free-reward-pool-gc')
    expect(gcChip).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(gcChip)

    expect(gcChip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1 / 7')).toBeInTheDocument()
    expect(screen.getByTestId('free-reward-regenerate')).not.toBeDisabled()
    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['gc'])
  })

  it('regenerates the current combo when reviewers change the prize pool', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['gc', 'sc'],
      prizes: [
        { code: 'preset-gc', featureKey: 'gc', data: { gcAmount: 25_000 } },
        { code: 'preset-sc', featureKey: 'sc', data: { scAmount: 25 } },
      ],
    })

    render(<FreeRewardPreviewSection />)

    expect(screen.getByText('Current combo: gc • sc')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('free-reward-pool-sc'))

    expect(screen.getByText('Current combo: gc')).toBeInTheDocument()
    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['gc'])
    expect(useFreeRewardPreviewStore.getState().prizes.map((prize) => prize.featureKey)).toEqual(['gc'])
  })
})
