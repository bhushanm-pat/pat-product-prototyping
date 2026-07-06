import { describe, expect, it } from 'vitest'

import { coerceRows, collectFirstSeenKeys, removeAt, reorder, updateAt } from './index'

describe('shared array helpers', () => {
  it('reorders items immutably and ignores out-of-range moves', () => {
    const source = ['a', 'b', 'c']

    expect(reorder(source, 0, 1)).toEqual(['b', 'a', 'c'])
    expect(reorder(source, -1, 1)).toEqual(source)
    expect(reorder(source, 2, 1)).toEqual(source)
    expect(source).toEqual(['a', 'b', 'c'])
  })

  it('removes and patches by index without mutating the input', () => {
    const source = [
      { code: 'a', rank: 1 },
      { code: 'b', rank: 2 },
    ]

    expect(removeAt(source, 0)).toEqual([{ code: 'b', rank: 2 }])
    expect(updateAt(source, 1, { rank: 3 })).toEqual([
      { code: 'a', rank: 1 },
      { code: 'b', rank: 3 },
    ])
    expect(source).toEqual([
      { code: 'a', rank: 1 },
      { code: 'b', rank: 2 },
    ])
  })

  it('coerces rows and drops null results', () => {
    expect(
      coerceRows([1, '2', 'bad'], (raw) => {
        const n = Number(raw)
        return Number.isFinite(n) ? n : null
      }),
    ).toEqual([1, 2])
  })

  it('collects first-seen keys across object rows', () => {
    expect(
      collectFirstSeenKeys([
        { code: 'a', id: 1 },
        { name: 'Alpha', code: 'b' },
      ]),
    ).toEqual(['code', 'id', 'name'])
  })
})
