import { describe, expect, it } from 'vitest'
import { defineDto } from './defineDto'
import { bool, nonEmptyStringElement, nullableInteger, requiredNumber, stringArray } from './fields'

interface StringArrayDto {
  tags: string[]
}

interface NumericDto {
  count: number
  rank: number | null
}

interface BooleanDto {
  enabled: boolean
  locked: boolean
}

describe('dto field builders', () => {
  it('builds string arrays that drop malformed or empty entries', () => {
    const dto = defineDto<StringArrayDto>({
      identity: null,
      fields: {
        tags: stringArray('displayTags'),
      },
    })

    expect(dto.Empty).toEqual({ tags: [] })
    expect(dto.coerce({ displayTags: ['live', '', 123, 'vip'] })).toEqual({ tags: ['live', 'vip'] })
    expect(dto.coerce({ display_tags: ['snake'] })).toEqual({ tags: ['snake'] })
    expect(dto.coerce({ displayTags: null })).toEqual({ tags: [] })
  })

  it('exposes the non-empty string element coercer for custom array specs', () => {
    expect(nonEmptyStringElement('value')).toBe('value')
    expect(nonEmptyStringElement('')).toBeNull()
    expect(nonEmptyStringElement(1)).toBeNull()
  })

  it('coerces numeric strings without treating whitespace as zero', () => {
    const dto = defineDto<NumericDto>({
      identity: null,
      fields: {
        count: requiredNumber('count', undefined, { loadDefault: 7 }),
        rank: nullableInteger('rank'),
      },
    })

    expect(dto.coerce({ count: ' 2.5 ', rank: '4' })).toEqual({ count: 2.5, rank: 4 })
    expect(dto.coerce({ count: ' ', rank: ' ' })).toEqual({ count: 7, rank: null })
    expect(dto.coerce({ count: '2', rank: '4.5' })).toEqual({ count: 2, rank: null })
  })

  it('coerces boolean-like Retool cells', () => {
    const dto = defineDto<BooleanDto>({
      identity: null,
      fields: {
        enabled: bool('enabled'),
        locked: bool('locked', undefined, { loadDefault: true }),
      },
    })

    expect(dto.coerce({ enabled: 'true', locked: 'false' })).toEqual({ enabled: true, locked: false })
    expect(dto.coerce({ enabled: 1, locked: 0 })).toEqual({ enabled: true, locked: false })
    expect(dto.coerce({ enabled: 'unknown', locked: 'unknown' })).toEqual({ enabled: false, locked: true })
  })
})
