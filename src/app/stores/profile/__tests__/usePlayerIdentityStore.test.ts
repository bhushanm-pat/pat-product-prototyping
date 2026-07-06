import { beforeEach, describe, expect, it } from 'vitest'

import { getDefaultNickname, resolvePlayerNickname, usePlayerIdentityStore } from '../usePlayerIdentityStore'

describe('usePlayerIdentityStore', () => {
  beforeEach(() => {
    usePlayerIdentityStore.getState().reset()
  })

  it('resolves brand defaults until a nickname is saved', () => {
    expect(getDefaultNickname('megabonanza')).toBe('Mega Player')
    expect(resolvePlayerNickname({}, 'jackpota')).toBe('Slotty McSlotFace')
  })

  it('persists nicknames independently per brand', () => {
    usePlayerIdentityStore.getState().setNickname('megabonanza', 'MegaMaven')
    usePlayerIdentityStore.getState().setNickname('jackpota', 'JackpotPilot')

    expect(resolvePlayerNickname(usePlayerIdentityStore.getState().nicknamesByBrand, 'megabonanza')).toBe('MegaMaven')
    expect(resolvePlayerNickname(usePlayerIdentityStore.getState().nicknamesByBrand, 'jackpota')).toBe('JackpotPilot')
  })
})
