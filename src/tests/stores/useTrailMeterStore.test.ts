import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { TRAIL_METER_DAILY_CAP, TRAIL_METER_TARGET } from '@/app/data/prototypes/frontierTrail'
import { useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useTrailMeterStore } from '@/app/stores/features/prototypes/useTrailMeterStore'

const DAY_ONE = new Date('2026-06-10T12:00:00Z')
const DAY_TWO = new Date('2026-06-11T12:00:00Z')

function spinTimes(count: number, now = DAY_ONE) {
  for (let i = 0; i < count; i++) {
    useTrailMeterStore.getState().recordSpin('megabonanza', now)
  }
}

describe('useTrailMeterStore', () => {
  beforeEach(() => {
    useBrandStore.getState().setBrand('megabonanza')
    useTrailMeterStore.getState().reset()
    useCardPackStore.getState().reset()
    useAlbumStore.getState().reset()
  })

  afterEach(() => {
    useTrailMeterStore.getState().reset()
    useCardPackStore.getState().reset()
    useAlbumStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
  })

  it('accumulates ticks per settled spin', () => {
    spinTimes(5)
    expect(useTrailMeterStore.getState().ticks).toBe(5)
    expect(useTrailMeterStore.getState().dailyGrants).toBe(0)
  })

  it('grants exactly one basic pack when the meter fills, then resets ticks', () => {
    const before = useCardPackStore.getState().queue.length
    spinTimes(TRAIL_METER_TARGET)

    const state = useTrailMeterStore.getState()
    expect(state.ticks).toBe(0)
    expect(state.dailyGrants).toBe(1)

    const queue = useCardPackStore.getState().queue
    expect(queue.length).toBe(before + 1)
    expect(queue[queue.length - 1]?.packType).toBe('basic')
  })

  it('stops accruing at the daily cap and shows no silent progress', () => {
    spinTimes(TRAIL_METER_TARGET * TRAIL_METER_DAILY_CAP)
    expect(useTrailMeterStore.getState().dailyGrants).toBe(TRAIL_METER_DAILY_CAP)

    spinTimes(5)
    expect(useTrailMeterStore.getState().ticks).toBe(0)
    expect(useTrailMeterStore.getState().dailyGrants).toBe(TRAIL_METER_DAILY_CAP)
  })

  it('resets the daily grant counter on day rollover', () => {
    spinTimes(TRAIL_METER_TARGET * TRAIL_METER_DAILY_CAP)
    expect(useTrailMeterStore.getState().dailyGrants).toBe(TRAIL_METER_DAILY_CAP)

    spinTimes(1, DAY_TWO)
    expect(useTrailMeterStore.getState().dailyGrants).toBe(0)
    expect(useTrailMeterStore.getState().ticks).toBe(1)
  })

  it('ignores spins on unsupported brands', () => {
    useTrailMeterStore.getState().recordSpin('playfame', DAY_ONE)
    useTrailMeterStore.getState().recordSpin('jackpota', DAY_ONE)
    expect(useTrailMeterStore.getState().ticks).toBe(0)
  })
})
