import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { useProfileShowcaseStore } from '../useProfileShowcaseStore'

describe('useProfileShowcaseStore', () => {
  beforeEach(() => {
    useProfileShowcaseStore.getState().reset()
  })

  afterEach(() => {
    useProfileShowcaseStore.getState().reset()
  })

  it('persists a selected showcase per supported brand', () => {
    useProfileShowcaseStore.getState().selectShowcase('jackpota', 'series-regular', new Date('2026-06-07T12:00:00Z'))
    useProfileShowcaseStore.getState().selectShowcase('megabonanza', 'pack-opener', new Date('2026-06-07T13:00:00Z'))

    expect(useProfileShowcaseStore.getState().selectedByBrand).toMatchObject({
      jackpota: 'series-regular',
      megabonanza: 'pack-opener',
    })
    expect(useProfileShowcaseStore.getState().selectedAtByBrand.jackpota).toBe('2026-06-07T12:00:00.000Z')
  })

  it('ignores unsupported brands', () => {
    useProfileShowcaseStore.getState().selectShowcase('playfame', 'avatar-set')
    useProfileShowcaseStore.getState().selectShowcase('jackpota', 'avatar-set')

    expect(useProfileShowcaseStore.getState().selectedByBrand).toEqual({ jackpota: 'avatar-set' })
  })
})
