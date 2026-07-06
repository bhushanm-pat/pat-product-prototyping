import { describe, expect, it } from 'vitest'
import {
  PREDEFINED_AVATAR_SETS,
  buildAvatarSets,
  findAvatarOptionById,
  isSelectableAvatarId,
} from '../userAvatarPresets'

describe('userAvatarPresets catalog adapter', () => {
  it('uses configured avatar set names and entries', () => {
    expect(PREDEFINED_AVATAR_SETS.length > 0).toBe(true)
    expect(PREDEFINED_AVATAR_SETS.map((set) => ({ id: set.id, label: set.label }))).toEqual([
      { id: 'starter-avatars', label: 'Starter Avatars' },
      { id: 'winter-2026', label: 'Winter 2026' },
      { id: 'reward-avatars', label: 'Reward Avatars' },
    ])
    expect(findAvatarOptionById(PREDEFINED_AVATAR_SETS, 'guy-grin-00001')).toMatchObject({
      label: 'Guy Grin',
      locked: true,
      unlockMode: 'reward',
      rewardCode: 'avatar.guy-grin',
    })
  })

  it('normalizes public asset paths for runtime usage', () => {
    const allAvatarOptions = PREDEFINED_AVATAR_SETS.flatMap((avatarSet) => avatarSet.options)
    expect(allAvatarOptions.length > 0).toBe(true)

    for (const avatarOption of allAvatarOptions) {
      expect(avatarOption.src.startsWith('/public/')).toBe(false)
    }
  })

  it('marks reward avatars as locked until the player unlocks them', () => {
    const lockedSets = buildAvatarSets()
    const unlockedSets = buildAvatarSets([], ['guy-grin-00001'])

    expect(findAvatarOptionById(lockedSets, 'ginger-happy-00001')).toMatchObject({ locked: false })
    expect(findAvatarOptionById(lockedSets, 'guy-grin-00001')).toMatchObject({ locked: true })
    expect(findAvatarOptionById(unlockedSets, 'guy-grin-00001')).toMatchObject({ locked: false })
    expect(isSelectableAvatarId('guy-grin-00001')).toBe(false)
    expect(isSelectableAvatarId('guy-grin-00001', ['guy-grin-00001'])).toBe(true)
  })

  it('keeps uploaded avatars selectable without mixing them into catalog config', () => {
    const sets = buildAvatarSets([{ id: 'uploaded-test', label: 'Uploaded Test', src: 'data:image/png;base64,test' }])

    expect(sets.at(-1)).toMatchObject({
      id: 'uploaded-avatars',
      label: 'Uploaded Avatars',
      options: [{ id: 'uploaded-test', locked: false, unlockMode: 'free', rewardCode: null }],
    })
    expect(isSelectableAvatarId('uploaded-test')).toBe(true)
  })
})
