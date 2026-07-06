import { describe, expect, it } from 'vitest'

import {
  describeJsonShape,
  summariseJson,
} from '@/backoffice/retool/shared/ui/composites/JsonValidityHint/JsonValidityHint.helpers'

describe('JsonValidityHint helpers', () => {
  it('summarises object, array, primitive, and invalid JSON shapes', () => {
    expect(summariseJson('{"a":1,"b":2}')).toMatchObject({ valid: true, kind: 'object', size: 2 })
    expect(describeJsonShape(summariseJson('[1,2,3]'))).toBe('3 elements')
    expect(describeJsonShape(summariseJson('true'))).toBe('primitive value')
    expect(summariseJson('{')).toMatchObject({ valid: false, kind: null, size: 0 })
  })
})
