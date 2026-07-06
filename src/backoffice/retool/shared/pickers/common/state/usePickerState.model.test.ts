import { describe, expect, it } from 'vitest'
import {
  isOnlyQueryChange,
  makePickerReducer,
  paramsEqual,
  splitRowsByStaged,
  type PickerLocalState,
} from './usePickerState.model'
import type { BasePickerParams } from '../types'

type Params = BasePickerParams<'name' | 'created_at'> & { active: boolean }

function initialParams(active: boolean): Params {
  return { q: '', sortBy: 'name', sortDir: 'asc', limit: 20, offset: 0, active }
}

function state(patch: Partial<PickerLocalState<Params>> = {}): PickerLocalState<Params> {
  return {
    staged: [],
    params: initialParams(true),
    rawQuery: '',
    ...patch,
  }
}

describe('usePickerState model', () => {
  it('stages selections with block and replace overflow policies', () => {
    const block = makePickerReducer<Params, boolean, Params['sortBy']>({ initialParams, overflow: 'block' })
    const replace = makePickerReducer<Params, boolean, Params['sortBy']>({ initialParams, overflow: 'replace' })

    expect(block(state({ staged: ['a', 'b'] }), { type: 'stage', code: 'c', max: 2 }).staged).toEqual(['a', 'b'])
    expect(block(state({ staged: ['a'] }), { type: 'stage', code: 'b', max: 2 }).staged).toEqual(['a', 'b'])
    expect(replace(state({ staged: ['a'] }), { type: 'stage', code: 'b', max: 1 }).staged).toEqual(['b'])
  })

  it('resets selection and params from the next filter', () => {
    const reducer = makePickerReducer<Params, boolean, Params['sortBy']>({ initialParams, overflow: 'block' })

    expect(
      reducer(state({ staged: ['old'], rawQuery: 'vip' }), {
        type: 'reset',
        initial: ['a', 'b'],
        filter: false,
        max: 1,
      }),
    ).toEqual({
      staged: ['a'],
      params: initialParams(false),
      rawQuery: '',
    })
  })

  it('commits query, sort, page, and limit transitions with offset resets', () => {
    const reducer = makePickerReducer<Params, boolean, Params['sortBy']>({ initialParams, overflow: 'block' })
    const queried = reducer(state({ rawQuery: 'vip', params: { ...initialParams(true), offset: 40 } }), {
      type: 'commitQuery',
    })
    const sorted = reducer(state({ params: { ...initialParams(true), offset: 40 } }), {
      type: 'setSort',
      sortBy: 'created_at',
      sortDir: 'desc',
    })
    const paged = reducer(state(), { type: 'setPage', page: 5, totalCount: 45 })
    const limited = reducer(state({ params: { ...initialParams(true), offset: 40 } }), { type: 'setLimit', limit: 50 })

    expect(queried.params).toMatchObject({ q: 'vip', offset: 0 })
    expect(sorted.params).toMatchObject({ sortBy: 'created_at', sortDir: 'desc', offset: 0 })
    expect(paged.params).toMatchObject({ offset: 40 })
    expect(limited.params).toMatchObject({ limit: 50, offset: 0 })
  })

  it('splits staged rows and identifies query-only param changes', () => {
    const rows = [{ code: 'a' }, { code: 'b' }, { code: 'c' }]
    const previous = initialParams(true)
    const nextQuery = { ...previous, q: 'vip' }
    const nextPage = { ...previous, offset: 20 }

    expect(splitRowsByStaged(rows, ['b'])).toEqual({ shown: [rows[0], rows[2]], hidden: 1 })
    expect(paramsEqual(previous, { ...previous })).toBe(true)
    expect(isOnlyQueryChange(previous, nextQuery)).toBe(true)
    expect(isOnlyQueryChange(previous, nextPage)).toBe(false)
  })
})
