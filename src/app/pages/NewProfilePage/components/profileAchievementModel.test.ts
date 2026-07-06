import { describe, expect, it } from 'vitest'
import {
  buildOwnerAchievements,
  buildReadOnlyAchievements,
  formatEarnedDate,
  getModalButtonLabel,
  getModalStateBadgeLabel,
} from '@/app/pages/NewProfilePage/components/profileAchievementModel'

describe('profileAchievementModel', () => {
  it('builds owner achievements with supplied badge images and account-gated states', () => {
    const achievements = buildOwnerAchievements(true, true, 12, ['badge-a.webp', 'badge-b.webp'])

    expect(achievements[0]).toMatchObject({
      id: 'newsletter-sub',
      state: 'completed',
      imageSrc: 'badge-a.webp',
    })
    expect(achievements[1]?.imageSrc).toBe('badge-b.webp')
  })

  it('creates a read-only deep copy of requirement rows', () => {
    const ownerAchievements = buildOwnerAchievements(false, false, 0, [])
    const readonlyAchievements = buildReadOnlyAchievements(ownerAchievements)

    expect(readonlyAchievements).not.toBe(ownerAchievements)
    expect(readonlyAchievements[0]?.requirements).not.toBe(ownerAchievements[0]?.requirements)
  })

  it('formats modal labels from achievement state and context', () => {
    const [locked] = buildOwnerAchievements(false, false, 0, [])
    if (!locked) throw new Error('Expected locked achievement')

    expect(getModalStateBadgeLabel(locked)).toBe('Locked')
    expect(getModalButtonLabel(locked, true)).toBe('Complete Requirement')
    expect(formatEarnedDate('not-a-date')).toBe('')
  })
})
