import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { FIREWORK_DEFAULT_CONFIG, useFireworkStore, type FireworkConfig } from '@/app/stores/features/useFireworkStore'

function resetFireworkStore(): void {
  useFireworkStore.setState({ isActive: false, triggerCount: 0, activeConfig: { ...FIREWORK_DEFAULT_CONFIG } })
  useFireworkStore.getState().resetConfig()
}

describe('useFireworkStore', () => {
  beforeEach(resetFireworkStore)
  afterEach(resetFireworkStore)

  it('trigger without overrides snapshots the persistent config and activates', () => {
    useFireworkStore.getState().updateConfig('burstCount', 7)
    useFireworkStore.getState().updateConfig('particleType', 'images')

    useFireworkStore.getState().trigger()

    const state = useFireworkStore.getState()
    expect(state.isActive).toBe(true)
    expect(state.triggerCount).toBe(1)
    // Burst renders the current persistent config.
    expect(state.activeConfig.burstCount).toBe(7)
    expect(state.activeConfig.particleType).toBe('images')
    // Persistent config is the edited config, unchanged by triggering.
    expect(state.config.burstCount).toBe(7)
    expect(state.config.particleType).toBe('images')
  })

  it('trigger with overrides merges them into the burst without touching persistent config', () => {
    // Simulate the demo-ui editor having configured a specific persistent config.
    useFireworkStore.getState().updateConfig('burstCount', 3)
    useFireworkStore.getState().updateConfig('spreadWidth', 180)
    useFireworkStore.getState().updateConfig('duration', 1)
    const persistedBefore: FireworkConfig = { ...useFireworkStore.getState().config }

    const overrides: Partial<FireworkConfig> = {
      burstCount: 5,
      spreadWidth: 350,
      particleType: 'images',
    }
    useFireworkStore.getState().trigger(overrides)

    const state = useFireworkStore.getState()
    expect(state.isActive).toBe(true)
    expect(state.triggerCount).toBe(1)

    // The burst uses merged values: overrides win, unspecified keys fall back to config.
    expect(state.activeConfig).toMatchObject({
      burstCount: 5,
      spreadWidth: 350,
      particleType: 'images',
      duration: 1,
    })

    // The persistent config is untouched — the override did not leak.
    expect(state.config).toEqual(persistedBefore)
    expect(state.config.burstCount).toBe(3)
    expect(state.config.spreadWidth).toBe(180)
    expect(state.config.particleType).toBe('dots')
  })

  it('a later override-trigger does not leak into a subsequent plain trigger', () => {
    // Caller A fires a heavily-customised burst.
    useFireworkStore.getState().trigger({ burstCount: 8, particleType: 'images', spreadWidth: 400 })
    expect(useFireworkStore.getState().activeConfig.burstCount).toBe(8)

    // Caller B fires with no overrides and must see the default persistent config.
    useFireworkStore.getState().trigger()

    const state = useFireworkStore.getState()
    expect(state.triggerCount).toBe(2)
    expect(state.activeConfig.burstCount).toBe(FIREWORK_DEFAULT_CONFIG.burstCount)
    expect(state.activeConfig.particleType).toBe(FIREWORK_DEFAULT_CONFIG.particleType)
    expect(state.activeConfig.spreadWidth).toBe(FIREWORK_DEFAULT_CONFIG.spreadWidth)
  })

  it('override object is copied, not stored by reference', () => {
    const overrides: Partial<FireworkConfig> = { burstCount: 6 }
    useFireworkStore.getState().trigger(overrides)
    overrides.burstCount = 1

    expect(useFireworkStore.getState().activeConfig.burstCount).toBe(6)
  })
})
