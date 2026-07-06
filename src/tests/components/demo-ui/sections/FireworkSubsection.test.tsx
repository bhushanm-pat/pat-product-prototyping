import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FireworkSubsection } from '@/demo-ui/components/sections/FireworkSubsection'
import { FIREWORK_DEFAULT_CONFIG, useFireworkStore } from '@/app/stores/features/useFireworkStore'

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

describe('FireworkSubsection', () => {
  beforeEach(() => {
    useFireworkStore.setState({ isActive: false, triggerCount: 0 })
    useFireworkStore.getState().resetConfig()
  })

  afterEach(() => {
    useFireworkStore.setState({ isActive: false, triggerCount: 0 })
    useFireworkStore.getState().resetConfig()
  })

  it('applies celebration presets without manual slider setup', () => {
    render(<FireworkSubsection />)

    expect(screen.getByRole('group', { name: 'Firework review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('firework-preset-coin-shower'))

    expect(useFireworkStore.getState().config).toMatchObject({
      particleType: 'images',
      burstCount: 5,
      particlesPerBurst: 65,
      spreadWidth: 240,
      spreadHeight: 320,
      duration: 1.2,
      gravityDistance: 260,
    })
    expect(useFireworkStore.getState()).toMatchObject({
      isActive: true,
      triggerCount: 1,
    })
    expect(screen.getByTestId('firework-preset-coin-shower')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('firework-subsection-trigger'))

    expect(useFireworkStore.getState()).toMatchObject({
      isActive: true,
      triggerCount: 2,
    })
  })

  it('fires the default celebration after resetting a preset', () => {
    render(<FireworkSubsection />)

    fireEvent.click(screen.getByTestId('firework-preset-big-burst'))
    expect(useFireworkStore.getState()).toMatchObject({
      isActive: true,
      triggerCount: 1,
    })
    expect(screen.getByTestId('firework-subsection-reset-config')).toBeEnabled()

    fireEvent.click(screen.getByTestId('firework-subsection-reset-config'))

    expect(useFireworkStore.getState()).toMatchObject({
      isActive: true,
      triggerCount: 2,
      config: FIREWORK_DEFAULT_CONFIG,
    })
    expect(screen.getByTestId('firework-subsection-reset-config')).toBeDisabled()
  })

  it('sanitizes invalid config writes to review control ranges at the store boundary', () => {
    const { updateConfig } = useFireworkStore.getState()

    // Non-finite, wrong-type, and out-of-range writes are clamped/snapped or fall back to defaults.
    updateConfig('burstCount', Number.NaN)
    updateConfig('duration', 0.25)
    updateConfig('gravityDistance', 'far' as never)
    updateConfig('particleImages', [42] as never)
    updateConfig('particleType', 'removed-particles' as never)
    updateConfig('particlesPerBurst', Infinity)
    updateConfig('spreadHeight', 999)
    updateConfig('spreadWidth', -20)

    expect(useFireworkStore.getState().config).toMatchObject({
      burstCount: FIREWORK_DEFAULT_CONFIG.burstCount,
      duration: 0.5,
      gravityDistance: FIREWORK_DEFAULT_CONFIG.gravityDistance,
      particleImages: FIREWORK_DEFAULT_CONFIG.particleImages,
      particleType: 'dots',
      particlesPerBurst: FIREWORK_DEFAULT_CONFIG.particlesPerBurst,
      spreadHeight: 400,
      spreadWidth: 100,
    })

    render(<FireworkSubsection />)
    expect(screen.getByRole('combobox', { name: 'PARTICLE TYPE' })).toHaveValue('dots')

    fireEvent.click(screen.getByTestId('firework-subsection-trigger'))
    expect(useFireworkStore.getState()).toMatchObject({
      isActive: true,
      triggerCount: 1,
    })
  })
})
