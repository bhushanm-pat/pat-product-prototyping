import { describe, expect, it } from 'vitest'
import type { FreeSpinFallback } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import {
  appendFallback,
  buildFreeSpinSummary,
  firstFreeSpinError,
  hasFreeSpinError,
  nullableTextInput,
  parseIntegerInput,
  parseNullableIntegerInput,
  patchFallbackAt,
} from './FreeSpinForm.model'

const fallback: FreeSpinFallback = {
  type: 'free_spin',
  count: 5,
  gameCode: 'slot-a',
  supplierCode: 'bgaming',
  bonusCodePrefix: null,
  betValue: '0.10',
  betLevel: 1,
}

describe('FreeSpinForm model', () => {
  it('selects free-spin error state and first header error', () => {
    const fallbackErrors = new Map([[0, { gameCode: 'Fallback game required' }]])

    expect(hasFreeSpinError({ fallbacks: fallbackErrors })).toBe(true)
    expect(firstFreeSpinError({ gameCode: 'Game required', count: 'Count required' })).toBe('Game required')
  })

  it('builds collapsed free-spin summaries with fallback pluralization', () => {
    expect(buildFreeSpinSummary('Lucky Slot', 10, '0.20', 2)).toBe('Lucky Slot · 10 × 0.20 · +2 fallbacks')
    expect(buildFreeSpinSummary('', 3, '', 1)).toBe('3 × — · +1 fallback')
  })

  it('coerces number and nullable text inputs for backend payload fields', () => {
    expect(parseIntegerInput('12.9')).toBe(12)
    expect(parseIntegerInput('bad')).toBe(0)
    expect(parseNullableIntegerInput('')).toBeNull()
    expect(parseNullableIntegerInput('4')).toBe(4)
    expect(nullableTextInput('WELCOME')).toBe('WELCOME')
    expect(nullableTextInput('')).toBeNull()
  })

  it('patches fallback rows and enforces the fallback cap on append', () => {
    expect(patchFallbackAt([fallback], 0, { gameCode: 'slot-b', betLevel: null })).toEqual([
      { ...fallback, gameCode: 'slot-b', betLevel: null },
    ])
    expect(appendFallback([fallback, fallback])).toEqual([fallback, fallback])
  })
})
