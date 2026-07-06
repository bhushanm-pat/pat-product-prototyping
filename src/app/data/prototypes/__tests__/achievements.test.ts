import { describe, expect, it } from 'vitest'

import {
  ACHIEVEMENT_CONFIGS,
  evaluateAchievements,
  isAchievementSupportedBrand,
} from '@/shared/gamification/achievements'
import { makeAchievementFacts } from '@/shared/gamification/__tests__/factories'

const baseFacts = makeAchievementFacts()

describe('achievements data', () => {
  it('supports the target prototype brands', () => {
    expect(isAchievementSupportedBrand('megabonanza')).toBe(true)
    expect(isAchievementSupportedBrand('jackpota')).toBe(true)
    expect(isAchievementSupportedBrand('spindoo')).toBe(true)
    expect(isAchievementSupportedBrand('ace')).toBe(true)
    expect(isAchievementSupportedBrand('playfame')).toBe(false)
  })

  it('evaluates identity, collection, and event facts into progress states', () => {
    const evaluations = evaluateAchievements('megabonanza', {
      ...baseFacts,
      nicknameSet: true,
      collectionOwned: 40,
      queuedPacks: 5,
      seriesBestRank: 2,
    })

    const nickname = evaluations.find((item) => item.definition.id === 'identity.nickname')
    const collection = evaluations.find((item) => item.definition.id === 'collections.album-progress')
    const series = evaluations.find((item) => item.definition.id === 'events.series-rank')

    expect(nickname?.state).toBe('unlocked')
    expect(collection?.earnedTier).toBe(2)
    expect(collection?.definition.reward).toEqual({ type: 'card_pack', label: 'Gold pack route', packType: 'gold' })
    expect(series?.earnedTier).toBe(2)
  })

  it('exposes card-pack achievement rule metadata for backoffice editing', () => {
    const albumBuilder = ACHIEVEMENT_CONFIGS.find((config) => config.id === 'collections.album-progress')
    if (albumBuilder === undefined) throw new Error('Expected collections.album-progress config')

    expect(albumBuilder).toMatchObject({
      ruleKey: 'collection_ratio',
      visualStyle: 'album',
      progressKind: 'ratio',
      target: 0.6,
      reward: { type: 'card_pack', packType: 'gold' },
    })
  })

  it('formats multiple earned avatar frames as a count, not an impossible fraction', () => {
    const evaluations = evaluateAchievements('jackpota', {
      ...baseFacts,
      unlockedFrameCount: 3,
    })
    const frame = evaluations.find((item) => item.definition.id === 'cosmetics.series-frame')
    if (frame === undefined) throw new Error('Expected cosmetics.series-frame achievement')

    expect(frame.definition.formatProgress({ ...baseFacts, unlockedFrameCount: 3 }, frame)).toBe('3 frames')
  })

  it('evaluates Return Ticket and Play Pace facts as non-SC profile achievements', () => {
    const evaluations = evaluateAchievements('megabonanza', {
      ...baseFacts,
      returnTicketPlanned: true,
      returnTicketFulfilled: true,
      playPaceUniqueGames: 3,
    })
    const returnTicket = evaluations.find((item) => item.definition.id === 'habits.return-ticket')
    const playPace = evaluations.find((item) => item.definition.id === 'session.play-pace')

    expect(returnTicket?.state).toBe('unlocked')
    expect(returnTicket?.earnedTier).toBe(2)
    expect(returnTicket?.definition.reward).toEqual({ type: 'profile_badge', label: 'Comeback badge' })
    expect(playPace?.state).toBe('unlocked')
    expect(playPace?.earnedTier).toBe(3)
    expect(playPace?.definition.reward).toEqual({
      type: 'avatar',
      label: 'Guy Grin avatar',
      avatarId: 'guy-grin-00001',
    })
  })
})
