import { describe, expect, it } from 'vitest'

import { readMustDropWindow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/bridge/retoolBridge'

describe('readMustDropWindow', () => {
  it('projects finite Retool values and drops missing or invalid windows', () => {
    expect(readMustDropWindow(null)).toBeNull()
    expect(readMustDropWindow({})).toBeNull()
    expect(readMustDropWindow({ must_drop_window: 'not-a-number' })).toBeNull()
    expect(readMustDropWindow({ must_drop_window: '15' })).toBe(15)
    expect(readMustDropWindow({ must_drop_window: null })).toBeNull()
    expect(readMustDropWindow({ must_drop_window: ['15'] })).toBeNull()
  })
})
