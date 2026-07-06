import { describe, expect, it } from 'vitest'
import { EMPTY_EVENT } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import {
  catalogOptions,
  currencyOptionsFor,
  eventTypeOptions,
  hasEventError,
  thresholdLabel,
  typeChangePatch,
} from '../EventsTab.model'

describe('EventsTab model', () => {
  it('gates contest join event type and maps currency options by event type', () => {
    expect(eventTypeOptions(false).map((option) => option.value)).toEqual(['purchase_trigger', 'play_trigger'])
    expect(eventTypeOptions(true).map((option) => option.value)).toEqual([
      'purchase_trigger',
      'play_trigger',
      'contest_join_trigger',
    ])
    expect(currencyOptionsFor('purchase_trigger')).toEqual([{ value: 'USD', label: 'USD' }])
    expect(currencyOptionsFor('play_trigger')).toEqual([
      { value: 'GC', label: 'GC' },
      { value: 'SC', label: 'SC' },
    ])
  })

  it('resets invalid scoped game filters when switching to purchase trigger', () => {
    const event = {
      ...EMPTY_EVENT,
      type: 'play_trigger',
      currency: 'GC',
      gameCodes: ['blackjack'],
      gameSuppliers: ['internal'],
      gameTypes: ['slot'],
    }

    expect(typeChangePatch(event, 'purchase_trigger')).toEqual({
      type: 'purchase_trigger',
      currency: 'USD',
      gameCodes: [],
      gameSuppliers: [],
      gameTypes: [],
    })
  })

  it('preserves scoped game filters when switching between non-purchase triggers', () => {
    const event = {
      ...EMPTY_EVENT,
      type: 'play_trigger',
      currency: 'SC',
      gameCodes: ['blackjack'],
      gameSuppliers: ['internal'],
      gameTypes: ['table'],
    }

    expect(typeChangePatch(event, 'contest_join_trigger')).toEqual({
      type: 'contest_join_trigger',
      currency: 'GC',
      gameCodes: ['blackjack'],
      gameSuppliers: ['internal'],
      gameTypes: ['table'],
    })
    expect(typeChangePatch(event, 'unknown_trigger')).toEqual({})
  })

  it('builds labels and row error state from prod-shaped inputs', () => {
    expect(thresholdLabel('contest_join_trigger')).toBe('Min Join Fee')
    expect(catalogOptions([{ code: 'slot' }, { code: 'internal', title: 'Internal Supplier' }])).toEqual([
      { value: 'slot', label: 'slot' },
      { value: 'internal', label: 'Internal Supplier' },
    ])
    expect(hasEventError({ threshold: 'Required' })).toBe(true)
    expect(hasEventError({})).toBe(false)
  })
})
