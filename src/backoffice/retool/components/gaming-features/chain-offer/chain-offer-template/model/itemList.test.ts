import { describe, expect, it } from 'vitest'
import { blankItem, type ChainOfferItem } from './types'
import { appendItem, moveItem, patchItem, removeItem, rerankItems } from './itemList'

function item(position: number, overrides: Partial<ChainOfferItem> = {}): ChainOfferItem {
  return {
    ...blankItem(position),
    name: `Item ${String(position)}`,
    ...overrides,
  }
}

describe('chain-offer item list helpers', () => {
  it('reranks and moves items with clamped indices', () => {
    const moved = moveItem([item(1), item(2), item(3)], -5, 99)

    expect(moved.map((entry) => entry.name)).toEqual(['Item 2', 'Item 3', 'Item 1'])
    expect(moved.map((entry) => entry.position)).toEqual([1, 2, 3])
    expect(rerankItems([item(9), item(4)]).map((entry) => entry.position)).toEqual([1, 2])
  })

  it('removes and patches items without mutating siblings', () => {
    const items = [item(1), item(2), item(3)]

    expect(removeItem(items, 1).map((entry) => entry.name)).toEqual(['Item 1', 'Item 3'])
    expect(patchItem(items, 1, { name: 'Updated' }).map((entry) => entry.name)).toEqual(['Item 1', 'Updated', 'Item 3'])
    expect(items[1]?.name).toBe('Item 2')
  })

  it('appends an item after the current list', () => {
    const next = appendItem([item(1), item(2)])

    expect(next).toHaveLength(3)
    expect(next[2]?.position).toBe(3)
  })
})
