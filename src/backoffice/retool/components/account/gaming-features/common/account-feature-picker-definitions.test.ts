import { describe, expect, it } from 'vitest'
import {
  buildRandomRewardParams,
  findFeatureRowByPickerCode,
  metaGameRowToOption,
  rowNumber,
} from './account-feature-picker-definitions'

describe('account-feature-picker-definitions', () => {
  it('projects meta-game template rows into picker options', () => {
    expect(
      metaGameRowToOption({
        id: 17,
        template_code: 'place-puzzle-weekend',
        template_name: 'Weekend Place Puzzle',
        display_name: 'Weekend Puzzle',
        is_active: false,
      }),
    ).toMatchObject({
      id: '17',
      code: 'place-puzzle-weekend',
      name: 'Weekend Place Puzzle',
      displayName: 'Weekend Puzzle',
      active: false,
      isAvailable: false,
    })
  })

  it('coerces Retool boolean-like account picker flags', () => {
    expect(
      metaGameRowToOption({
        id: 18,
        code: 'string-active',
        name: 'String Active',
        active: 'true',
        isAvailable: 'false',
      }),
    ).toMatchObject({
      active: true,
      isAvailable: false,
    })
  })

  it('finds feature rows from arrays or picker caches by normalized picker code', () => {
    const row = { id: 10, variantCode: 'xp-weekend' }
    const cache = new Map<string, unknown>([['xp-weekend', row]])

    expect(findFeatureRowByPickerCode([row], 'xp-weekend')).toEqual(row)
    expect(findFeatureRowByPickerCode(cache, 'xp-weekend')).toEqual(row)
  })

  it('builds active random-reward first-page params and numeric row ids', () => {
    expect(buildRandomRewardParams({ active: true })).toEqual({
      q: '',
      sortBy: 'name',
      sortDir: 'asc',
      limit: 20,
      offset: 0,
      active: true,
    })
    expect(rowNumber({ id: '42' }, 'id')).toBe(42)
    expect(rowNumber({ id: 42 }, 'id')).toBe(42)
    expect(rowNumber({ id: '1.5' }, 'id')).toBe(0)
    expect(rowNumber({ id: false }, 'id')).toBe(0)
  })
})
