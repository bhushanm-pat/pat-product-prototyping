import { describe, expect, it } from 'vitest'

import {
  getSessionEncoreState,
  getSessionMomentumSuggestion,
  isSessionEncoreSupported,
  isSessionMomentumSupported,
} from '@/app/data/prototypes/sessionMomentum'

describe('sessionMomentum', () => {
  it('is disabled for PlayFame', () => {
    expect(isSessionMomentumSupported('playfame')).toBe(false)
    expect(getSessionMomentumSuggestion('playfame', 'oa_power_sun')).toBeNull()
  })

  it('returns current and next games for a non-PlayFame game', () => {
    const suggestion = getSessionMomentumSuggestion('spindoo', 'oa_power_sun')

    expect(suggestion?.currentGame.code).toBe('oa_power_sun')
    expect(suggestion?.nextGame.code).not.toBe('oa_power_sun')
    expect(suggestion?.nextGame.thumbnailPath).toContain('/assets/images/spindoo/')
  })

  it('does not invent a suggestion for an unknown game', () => {
    expect(getSessionMomentumSuggestion('megabonanza', 'missing-game')).toBeNull()
  })

  it('supports Encore only for target brands', () => {
    expect(isSessionEncoreSupported('jackpota')).toBe(true)
    expect(isSessionEncoreSupported('megabonanza')).toBe(true)
    expect(isSessionEncoreSupported('spindoo')).toBe(false)
    expect(isSessionEncoreSupported('playfame')).toBe(false)
  })

  it('builds repeat-spin Encore copy without rewards or odds language', () => {
    expect(getSessionEncoreState('jackpota', 0)).toBeNull()

    const building = getSessionEncoreState('jackpota', 2)
    expect(building).toMatchObject({
      count: 2,
      isReady: false,
      eyebrow: 'Encore · 2/3',
      title: 'Build an encore',
      nextActionLabel: 'Try next',
    })

    const ready = getSessionEncoreState('megabonanza', 3)
    expect(ready).toMatchObject({
      count: 3,
      isReady: true,
      eyebrow: 'Encore · 3/3',
      title: 'Encore ready',
      nextActionLabel: 'Try nearby',
    })
    expect(`${ready?.title ?? ''} ${ready?.text ?? ''}`).not.toMatch(/reward|prize|odds|boost|guarantee|free sc/i)
  })
})
