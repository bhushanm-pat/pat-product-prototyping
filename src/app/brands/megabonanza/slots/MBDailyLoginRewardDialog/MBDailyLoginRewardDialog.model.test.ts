import { describe, expect, it } from 'vitest'

import { getMegaBonanzaDailyReward, getMegaBonanzaDailyView } from '@/app/data/daily-login/megabonanzaDailyLogin'

import {
  MB_DAILY_COIN_ICON,
  MB_DAILY_COINS_HERO,
  MB_DAILY_MYSTERY_GIFT,
  getMBDailyHeroRewardDisplay,
  getMBDailyLegalDomain,
  getMBDailyUpcomingCardModel,
  getMBDailyUpcomingSectionModel,
} from './MBDailyLoginRewardDialog.model'

describe('MBDailyLoginRewardDialog.model', () => {
  it('keeps unrevealed mystery rewards on gift art and reveal copy', () => {
    expect(getMBDailyHeroRewardDisplay(getMegaBonanzaDailyReward(7), false, false)).toEqual({
      imageSrc: MB_DAILY_MYSTERY_GIFT,
      showMysteryHero: true,
      showBonusPill: false,
      amount: { kind: 'mystery', label: 'Mystery reward' },
      note: 'Revealed the moment you claim.',
    })
  })

  it('resolves bonus coin hero copy and hides bonus pills after claim', () => {
    expect([
      getMBDailyHeroRewardDisplay(getMegaBonanzaDailyReward(3), true, false),
      getMBDailyHeroRewardDisplay(getMegaBonanzaDailyReward(3), true, true),
    ]).toEqual([
      {
        imageSrc: MB_DAILY_COINS_HERO,
        showMysteryHero: false,
        showBonusPill: true,
        amount: {
          kind: 'coins',
          gcText: 'GC 500',
          plusText: ' + ',
          scText: 'SC 0.25',
          freeText: 'Free',
        },
        note: 'Normally GC 250 — doubled today!',
      },
      {
        imageSrc: MB_DAILY_COINS_HERO,
        showMysteryHero: false,
        showBonusPill: false,
        amount: {
          kind: 'coins',
          gcText: 'GC 500',
          plusText: ' + ',
          scText: 'SC 0.25',
          freeText: 'Free',
        },
        note: 'Normally GC 250 — doubled today!',
      },
    ])
  })

  it('derives upcoming-card icons, reward copy, badges, and mystery countdown copy', () => {
    const view = getMegaBonanzaDailyView(4, false)

    expect([
      getMBDailyUpcomingCardModel(view[4]!),
      getMBDailyUpcomingCardModel(view[5]!),
      getMBDailyUpcomingCardModel(view[6]!),
      getMBDailyUpcomingSectionModel(view, 4),
    ]).toEqual([
      {
        day: 5,
        isBonus: false,
        isMystery: false,
        iconSrc: MB_DAILY_COIN_ICON,
        gcText: 'GC 750',
        scText: '+ SC 0.30',
      },
      {
        day: 6,
        isBonus: true,
        isMystery: false,
        iconSrc: MB_DAILY_COIN_ICON,
        gcText: 'GC 1,000',
        scText: '+ SC 0.50',
      },
      {
        day: 7,
        isBonus: false,
        isMystery: true,
        iconSrc: MB_DAILY_MYSTERY_GIFT,
        gcText: 'Mystery',
        scText: null,
      },
      {
        cards: [
          {
            day: 5,
            isBonus: false,
            isMystery: false,
            iconSrc: MB_DAILY_COIN_ICON,
            gcText: 'GC 750',
            scText: '+ SC 0.30',
          },
          {
            day: 6,
            isBonus: true,
            isMystery: false,
            iconSrc: MB_DAILY_COIN_ICON,
            gcText: 'GC 1,000',
            scText: '+ SC 0.50',
          },
          {
            day: 7,
            isBonus: false,
            isMystery: true,
            iconSrc: MB_DAILY_MYSTERY_GIFT,
            gcText: 'Mystery',
            scText: null,
          },
        ],
        nudgeText: "3 more days to the Mystery Reveal — don't break your streak!",
      },
    ])
  })

  it('resolves mystery-unlocked and legal-domain fallback copy', () => {
    expect(getMBDailyUpcomingSectionModel(getMegaBonanzaDailyView(7, true), 7)).toEqual({
      cards: [],
      nudgeText: 'Mystery reward unlocked — claim it now!',
    })
    expect(getMBDailyLegalDomain(undefined)).toBe('megabonanza.com')
    expect(getMBDailyLegalDomain('example.test')).toBe('example.test')
  })
})
