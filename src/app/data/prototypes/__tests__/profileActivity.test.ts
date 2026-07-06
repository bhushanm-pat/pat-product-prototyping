import { describe, expect, it } from 'vitest'

import { getProfileActivityHints } from '@/app/data/prototypes/profileActivity'

describe('profileActivity', () => {
  it('uses Jackpota catalog games for empty profile activity hints', () => {
    const hints = getProfileActivityHints('jackpota')

    expect(hints.suggestedFavorites).toHaveLength(3)
    expect(hints.nextGame?.title).toBe("Jackpota's Diamonds")
    expect(hints.suggestedFavorites[0]?.thumbnailPath).toContain('/assets/images/jackpota/game-thumbnails/')
  })

  it('uses MegaBonanza catalog games for empty profile activity hints', () => {
    const hints = getProfileActivityHints('megabonanza')

    expect(hints.suggestedFavorites).toHaveLength(3)
    expect(hints.nextGame?.title).toBe('Viking Crusade')
    expect(new Set(hints.suggestedFavorites.map((game) => game.code)).size).toBe(hints.suggestedFavorites.length)
  })
})
