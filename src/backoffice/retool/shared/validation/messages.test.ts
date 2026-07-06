import { describe, expect, it } from 'vitest'

import { hasPresentMessageInFields, hasPresentMessages, isPresentMessage } from './messages'

describe('validation message helpers', () => {
  it('treats only non-empty strings as present messages', () => {
    expect(isPresentMessage('Required')).toBe(true)
    expect(isPresentMessage('')).toBe(false)
    expect(isPresentMessage(null)).toBe(false)
    expect(isPresentMessage(undefined)).toBe(false)
    expect(isPresentMessage(0)).toBe(false)
  })

  it('detects present messages in collections and selected object fields', () => {
    expect(hasPresentMessages([undefined, '', 'Invalid'])).toBe(true)
    expect(hasPresentMessages([undefined, '', null])).toBe(false)
    expect(hasPresentMessageInFields({ name: '', title: 'Required', other: 'Ignored' }, ['name', 'title'])).toBe(true)
    expect(hasPresentMessageInFields({ name: '', title: undefined, other: 'Ignored' }, ['name', 'title'])).toBe(false)
  })
})
