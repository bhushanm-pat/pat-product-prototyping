import { describe, expect, it } from 'vitest'

import {
  hasAnyErrorField,
  hasNestedStringError,
  hasRowErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/errorFields'

describe('loyalty error field helpers', () => {
  it('detects non-empty nested string errors for tab and issue summaries', () => {
    expect(hasNestedStringError({ label: '', benefits: [{ label: '' }] })).toBe(false)
    expect(hasNestedStringError({ label: '', benefits: [{ label: 'Required' }] })).toBe(true)
  })

  it('detects populated scalar, nested array, and nested object error fields', () => {
    expect(hasAnyErrorField({ label: undefined, benefits: [{}] })).toBe(false)
    expect(hasAnyErrorField({ label: 'Required' })).toBe(true)
    expect(hasRowErrors([{ label: '' }, { benefits: [{ label: 'Required' }] }])).toBe(true)
    expect(hasAnyErrorField({ nested: {} })).toBe(true)
  })
})
