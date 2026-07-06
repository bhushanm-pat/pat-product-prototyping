import { describe, expect, it } from 'vitest'
import { countOneAwaySets, getTimeLeft } from '@/app/pages/AlbumsPage/AlbumHelpers'

describe('getTimeLeft', () => {
  it('formats remaining days and hours from an injected clock', () => {
    const now = new Date('2026-01-15T12:00:00.000Z')

    expect(getTimeLeft('2026-01-17T15:00:00.000Z', now)).toBe('2d 3h')
  })

  it('returns expired for elapsed album deadlines', () => {
    const now = new Date('2026-01-15T12:00:00.000Z')

    expect(getTimeLeft('2026-01-15T11:59:59.000Z', now)).toBe('Expired')
  })
})

describe('countOneAwaySets', () => {
  const sets = [
    { setId: 'set-a', owned: 8, total: 9 },
    { setId: 'set-b', owned: 7, total: 9 },
    { setId: 'set-c', owned: 9, total: 9 },
    { setId: 'set-d', owned: 5, total: 6 },
  ]

  it('counts only sets exactly one card short', () => {
    expect(countOneAwaySets(sets, new Set())).toBe(2)
  })

  it('excludes claimed sets from the count', () => {
    expect(countOneAwaySets(sets, new Set(['set-a']))).toBe(1)
  })

  it('returns zero for empty input', () => {
    expect(countOneAwaySets([], new Set())).toBe(0)
  })
})
