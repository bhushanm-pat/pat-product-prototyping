import { describe, expect, it } from 'vitest'
import {
  normalizeXpBalanceRow,
  normalizeXpLogRow,
  readRowString,
} from '@/backoffice/retool/components/account/gaming-features/loyalty/loyaltyRowNormalization'
import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'

describe('loyaltyRowNormalization', () => {
  it('projects legacy XP balance fields onto production table keys', () => {
    const row: FeatureRow = {
      variantId: 10,
      variantCode: 'xp-sc',
      variantName: 'SC XP',
      displayName: 'Sweeps XP',
      currentXp: 420,
    }

    expect(normalizeXpBalanceRow(row)).toMatchObject({
      id: 10,
      code: 'xp-sc',
      name: 'SC XP',
      display_name: 'Sweeps XP',
      current_xp: 420,
    })
  })

  it('keeps production XP balance fields over legacy aliases', () => {
    expect(
      normalizeXpBalanceRow({
        id: 20,
        variantId: 10,
        current_xp: 500,
        currentXp: 100,
      }),
    ).toMatchObject({ id: 20, current_xp: 500 })
  })

  it('projects legacy XP log fields onto production modal keys', () => {
    expect(
      normalizeXpLogRow({
        createdAt: '2026-01-01T00:00:00.000Z',
        sourceReference: 'questline:daily',
      }),
    ).toMatchObject({
      created_at: '2026-01-01T00:00:00.000Z',
      reference: 'questline:daily',
    })
  })

  it('reads the first non-empty row field as a string', () => {
    expect(readRowString({ first: '', second: 42 }, ['first', 'second'])).toBe('42')
    expect(readRowString({ first: false, second: ['bad'], third: 'fallback' }, ['first', 'second', 'third'])).toBe(
      'fallback',
    )
    expect(readRowString(null, ['missing'])).toBe('')
  })
})
