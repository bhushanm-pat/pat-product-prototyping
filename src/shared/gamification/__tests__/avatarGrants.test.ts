import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { getGrantedAvatarIds, useAvatarGrantStore } from '@/shared/gamification/avatarGrants'

describe('avatar grants', () => {
  beforeEach(() => {
    useAvatarGrantStore.getState().reset()
  })
  afterEach(() => {
    useAvatarGrantStore.getState().reset()
  })

  it('grants avatars to each listed player, additively and deduped', () => {
    useAvatarGrantStore.getState().grantAvatars(['u1', 'u2'], ['a1', 'a2'])
    useAvatarGrantStore.getState().grantAvatars(['u1'], ['a2', 'a3'])

    expect(getGrantedAvatarIds('u1').sort()).toEqual(['a1', 'a2', 'a3'])
    expect(getGrantedAvatarIds('u2').sort()).toEqual(['a1', 'a2'])
  })

  it('treats empty user or avatar lists as a no-op', () => {
    useAvatarGrantStore.getState().grantAvatars([], ['a1'])
    useAvatarGrantStore.getState().grantAvatars(['u1'], [])
    expect(getGrantedAvatarIds('u1')).toEqual([])
  })

  it('returns an empty list for a player with no grants', () => {
    expect(getGrantedAvatarIds('nobody')).toEqual([])
  })

  it('revokes a single avatar from a player', () => {
    useAvatarGrantStore.getState().grantAvatars(['u1'], ['a1', 'a2'])
    useAvatarGrantStore.getState().revokeAvatar('u1', 'a1')
    expect(getGrantedAvatarIds('u1')).toEqual(['a2'])
  })
})
