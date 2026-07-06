import { describe, expect, it } from 'vitest'

import { getStableUrlWheelWinningIndex } from '@/hooks/url-sync/dialogApplierModel'

describe('getStableUrlWheelWinningIndex', () => {
  it('derives a stable item index from theme text', () => {
    expect(getStableUrlWheelWinningIndex('default', 6)).toBe(3)
    expect(getStableUrlWheelWinningIndex('figma_wheel', 6)).toBe(4)
  })

  it('returns zero for empty prize tables', () => {
    expect(getStableUrlWheelWinningIndex('default', 0)).toBe(0)
  })
})
