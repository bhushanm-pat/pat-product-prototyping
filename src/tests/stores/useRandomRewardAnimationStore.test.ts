import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_REVEAL_DELAY_MS,
  DEFAULT_SPIN_DURATION_MS,
  useRandomRewardAnimationStore,
} from '@/app/stores/features/useRandomRewardAnimationStore'

const STORAGE_KEY = 'random-reward-animation-storage'

function persistedBlob(state: Record<string, unknown>): string {
  return JSON.stringify({ state, version: 0 })
}

describe('useRandomRewardAnimationStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useRandomRewardAnimationStore.getState().resetToDefaults()
  })
  afterEach(() => {
    localStorage.clear()
    useRandomRewardAnimationStore.getState().resetToDefaults()
  })

  describe('setSpinDuration', () => {
    it('clamps to the [1000, 6000] range and passes in-range values through exactly', () => {
      const { setSpinDuration } = useRandomRewardAnimationStore.getState()

      setSpinDuration(50)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(1000)

      setSpinDuration(99999)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(6000)

      setSpinDuration(4250)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(4250)
    })

    it('rounds fractional ms and falls back to the default for non-finite input', () => {
      const { setSpinDuration } = useRandomRewardAnimationStore.getState()

      setSpinDuration(2500.6)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(2501)

      setSpinDuration(Number.NaN)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(DEFAULT_SPIN_DURATION_MS)

      setSpinDuration(Number.POSITIVE_INFINITY)
      expect(useRandomRewardAnimationStore.getState().spinDurationMs).toBe(DEFAULT_SPIN_DURATION_MS)
    })
  })

  describe('setRevealDelay', () => {
    it('clamps to the [0, 1000] range and passes in-range values through exactly', () => {
      const { setRevealDelay } = useRandomRewardAnimationStore.getState()

      setRevealDelay(-200)
      expect(useRandomRewardAnimationStore.getState().revealDelayMs).toBe(0)

      setRevealDelay(5000)
      expect(useRandomRewardAnimationStore.getState().revealDelayMs).toBe(1000)

      setRevealDelay(350)
      expect(useRandomRewardAnimationStore.getState().revealDelayMs).toBe(350)
    })

    it('falls back to the default for non-finite input', () => {
      useRandomRewardAnimationStore.getState().setRevealDelay(Number.NaN)
      expect(useRandomRewardAnimationStore.getState().revealDelayMs).toBe(DEFAULT_REVEAL_DELAY_MS)
    })
  })

  describe('setShowSpinAnimation', () => {
    it('stores the boolean value as given', () => {
      const { setShowSpinAnimation } = useRandomRewardAnimationStore.getState()

      setShowSpinAnimation(true)
      expect(useRandomRewardAnimationStore.getState().showSpinAnimation).toBe(true)

      setShowSpinAnimation(false)
      expect(useRandomRewardAnimationStore.getState().showSpinAnimation).toBe(false)
    })
  })

  describe('persist merge', () => {
    it('sanitizes a corrupted persisted blob through the rehydrate path', async () => {
      localStorage.setItem(
        STORAGE_KEY,
        persistedBlob({
          spinDurationMs: Number.NaN,
          revealDelayMs: -500,
          showSpinAnimation: 'enabled',
        }),
      )

      await useRandomRewardAnimationStore.persist.rehydrate()

      expect(useRandomRewardAnimationStore.getState()).toMatchObject({
        spinDurationMs: DEFAULT_SPIN_DURATION_MS,
        revealDelayMs: 0,
        showSpinAnimation: false,
      })
    })

    it('coerces a truthy boolean flag only when it is strictly true', async () => {
      localStorage.setItem(
        STORAGE_KEY,
        persistedBlob({
          spinDurationMs: 4000,
          revealDelayMs: 250,
          showSpinAnimation: true,
        }),
      )

      await useRandomRewardAnimationStore.persist.rehydrate()

      expect(useRandomRewardAnimationStore.getState()).toMatchObject({
        spinDurationMs: 4000,
        revealDelayMs: 250,
        showSpinAnimation: true,
      })
    })
  })

  describe('resetToDefaults', () => {
    it('restores every setting to its default', () => {
      const { setSpinDuration, setRevealDelay, setShowSpinAnimation, resetToDefaults } =
        useRandomRewardAnimationStore.getState()

      setSpinDuration(5500)
      setRevealDelay(900)
      setShowSpinAnimation(true)

      resetToDefaults()

      expect(useRandomRewardAnimationStore.getState()).toMatchObject({
        spinDurationMs: DEFAULT_SPIN_DURATION_MS,
        revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
        showSpinAnimation: false,
      })
    })
  })
})
