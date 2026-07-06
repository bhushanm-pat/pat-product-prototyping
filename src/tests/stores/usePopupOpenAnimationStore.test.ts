import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POPUP_OPEN_INTENSITY_GROUPS } from '@/app/animations/popupOpen/popupOpenPresets'
import { usePopupOpenAnimationStore } from '@/app/stores/core/usePopupOpenAnimationStore'

describe('usePopupOpenAnimationStore', () => {
  beforeEach(() => {
    usePopupOpenAnimationStore.getState().reset()
  })
  afterEach(() => {
    usePopupOpenAnimationStore.getState().reset()
    vi.useRealTimers()
  })

  it('defaults to fly-in with immediate content reveal', () => {
    const state = usePopupOpenAnimationStore.getState()
    const feather = POPUP_OPEN_INTENSITY_GROUPS['fly-in'][0]!
    expect(feather.id).toBe('feather')
    expect(state.style).toBe('fly-in')
    expect(state.intensity).toBe(feather.intensity)
    expect(state.durationMs).toBe(feather.durationMs)
    expect(state.contentRevealAt).toBe(0)
    expect(state.origin).toBeNull()
  })

  it('updates style and clamps intensity into [0, 1]', () => {
    const state = usePopupOpenAnimationStore.getState()
    state.setStyle('fly-in')
    state.setIntensity(1.7)
    expect(usePopupOpenAnimationStore.getState().style).toBe('fly-in')
    expect(usePopupOpenAnimationStore.getState().intensity).toBe(1)

    state.setIntensity(-0.3)
    expect(usePopupOpenAnimationStore.getState().intensity).toBe(0)
  })

  it('clamps duration to a sane floor and reveal into [0, 100]', () => {
    const state = usePopupOpenAnimationStore.getState()
    state.setDurationMs(10)
    state.setContentRevealAt(140)
    expect(usePopupOpenAnimationStore.getState().durationMs).toBe(100)
    expect(usePopupOpenAnimationStore.getState().contentRevealAt).toBe(100)
  })

  it('applies a bundled intensity group', () => {
    const group = POPUP_OPEN_INTENSITY_GROUPS['fly-in'][3]!
    usePopupOpenAnimationStore.getState().applyIntensityGroup(group)
    const state = usePopupOpenAnimationStore.getState()
    expect(state.intensity).toBe(group.intensity)
    expect(state.durationMs).toBe(group.durationMs)
    expect(state.contentRevealAt).toBe(group.contentRevealAt)
  })

  it('returns a captured origin while fresh without clearing it', () => {
    const state = usePopupOpenAnimationStore.getState()
    state.captureOrigin({ x: 120, y: 340 })

    expect(state.getFreshOrigin()).toEqual({ x: 120, y: 340 })
    // Pure read: a second read still returns the origin (StrictMode safety)
    expect(state.getFreshOrigin()).toEqual({ x: 120, y: 340 })

    state.clearOrigin()
    expect(state.getFreshOrigin()).toBeNull()
  })

  it('treats origins older than the freshness window as stale', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-11T12:00:00Z'))

    const state = usePopupOpenAnimationStore.getState()
    state.captureOrigin({ x: 10, y: 20 })

    vi.setSystemTime(new Date('2026-06-11T12:00:01Z'))
    expect(state.getFreshOrigin()).toEqual({ x: 10, y: 20 })

    vi.setSystemTime(new Date('2026-06-11T12:00:03Z'))
    expect(state.getFreshOrigin()).toBeNull()
  })

  it('reset restores defaults and drops the origin', () => {
    const state = usePopupOpenAnimationStore.getState()
    state.setStyle('none')
    state.setIntensity(0.9)
    state.captureOrigin({ x: 1, y: 2 })

    state.reset()

    const next = usePopupOpenAnimationStore.getState()
    expect(next.style).toBe('fly-in')
    expect(next.intensity).toBe(0.02)
    expect(next.contentRevealAt).toBe(0)
    expect(next.origin).toBeNull()
  })
})
