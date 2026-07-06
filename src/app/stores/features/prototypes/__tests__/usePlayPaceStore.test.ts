import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { usePlayPaceStore } from '@/app/stores/features/prototypes/usePlayPaceStore'

const T0 = new Date('2026-06-06T21:30:00').getTime()

describe('usePlayPaceStore', () => {
  beforeEach(() => {
    usePlayPaceStore.getState().reset()
  })

  afterEach(() => {
    usePlayPaceStore.getState().reset()
  })

  it('records target-brand routes and dedupes repeated path hits', () => {
    const store = usePlayPaceStore.getState()

    store.recordRoute('megabonanza', '/home', T0)
    store.recordRoute('megabonanza', '/home', T0 + 1)
    store.recordRoute('megabonanza', '/game/wolf-gold', T0 + 2)
    store.recordRoute('megabonanza', '/game/wolf-gold', T0 + 3)

    const session = usePlayPaceStore.getState().sessionsByBrand.megabonanza
    expect(session).toMatchObject({
      startedAt: T0,
      lastSeenAt: T0 + 3,
      lastPathname: '/game/wolf-gold',
      routeCount: 2,
      gameCodes: ['wolf-gold'],
    })
  })

  it('syncs wallet baseline once and current balance thereafter', () => {
    const store = usePlayPaceStore.getState()

    store.syncWallet('ace', { gc: 10000, sc: 1000 }, T0)
    store.syncWallet('ace', { gc: 10250, sc: 994.75 }, T0 + 10)

    const session = usePlayPaceStore.getState().sessionsByBrand.ace
    expect(session?.walletBaseline).toEqual({ gc: 10000, sc: 1000 })
    expect(session?.walletCurrent).toEqual({ gc: 10250, sc: 994.75 })
  })

  it('isolates brands and ignores unsupported PlayFame', () => {
    const store = usePlayPaceStore.getState()

    store.recordRoute('playfame', '/game/ignored', T0)
    store.recordRoute('spindoo', '/game/oa_power_sun', T0)
    store.recordRoute('jackpota', '/game/jackpot-hunt', T0)

    expect(Object.keys(usePlayPaceStore.getState().sessionsByBrand).sort()).toEqual(['jackpota', 'spindoo'])
  })

  it('resets one brand with current wallet as new baseline', () => {
    const store = usePlayPaceStore.getState()

    store.recordRoute('spindoo', '/game/oa_power_sun', T0)
    store.syncWallet('spindoo', { gc: 10000, sc: 1000 }, T0)
    store.syncWallet('spindoo', { gc: 11000, sc: 990 }, T0 + 5)
    store.recordRoute('ace', '/game/ace-bonus', T0)

    store.resetBrand('spindoo', { gc: 11000, sc: 990 }, T0 + 10)

    const state = usePlayPaceStore.getState()
    expect(state.sessionsByBrand.spindoo).toMatchObject({
      startedAt: T0 + 10,
      routeCount: 0,
      gameCodes: [],
      walletBaseline: { gc: 11000, sc: 990 },
      walletCurrent: { gc: 11000, sc: 990 },
    })
    expect(state.sessionsByBrand.ace?.gameCodes).toEqual(['ace-bonus'])
  })
})
