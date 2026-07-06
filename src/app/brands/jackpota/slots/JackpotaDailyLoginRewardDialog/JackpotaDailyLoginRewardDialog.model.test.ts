import { describe, expect, it } from 'vitest'

import { getJackpotaDailyReward, getJackpotaDailyView } from '@/app/data/daily-login/jackpotaDailyLogin'

import {
  JACKPOTA_DAILY_CHEST_HERO,
  JACKPOTA_DAILY_COIN_PILE,
  JACKPOTA_DAILY_FREE_SPINS_ICON,
  JACKPOTA_DAILY_GIFT_ICON,
  getJackpotaCompactRewardText,
  getJackpotaDailyLegalDomain,
  getJackpotaHeroRewardDisplay,
  getJackpotaUpcomingCardModel,
  getJackpotaUpcomingSectionModel,
} from './JackpotaDailyLoginRewardDialog.model'

describe('JackpotaDailyLoginRewardDialog.model', () => {
  it('formats compact reward copy for coin, dual-currency, and Free Spins rewards', () => {
    expect([
      getJackpotaCompactRewardText(getJackpotaDailyReward(1)),
      getJackpotaCompactRewardText(getJackpotaDailyReward(3)),
      getJackpotaCompactRewardText(getJackpotaDailyReward(6)),
    ]).toEqual([
      { primary: 'GC 100,000', secondary: 'Free SC 0.25' },
      { primary: 'GC 200,000', secondary: 'Free SC 1.00' },
      { primary: '10 Free Spins' },
    ])
  })

  it('keeps unrevealed mystery rewards on chest art and reveal copy', () => {
    expect(getJackpotaHeroRewardDisplay(getJackpotaDailyReward(7), false, false)).toEqual({
      imageSrc: JACKPOTA_DAILY_CHEST_HERO,
      label: 'Prize Chest',
      showBoost: false,
      note: 'Open the chest to reveal the prize.',
      amount: { kind: 'mystery', label: 'Mystery prize chest' },
    })
  })

  it('resolves revealed hero rewards for coins and Free Spins', () => {
    expect([
      getJackpotaHeroRewardDisplay(getJackpotaDailyReward(3), true, false),
      getJackpotaHeroRewardDisplay(getJackpotaDailyReward(6), true, true),
    ]).toEqual([
      {
        imageSrc: JACKPOTA_DAILY_COIN_PILE,
        label: 'Your Vault Prize',
        showBoost: true,
        note: 'Added instantly after you claim.',
        amount: {
          kind: 'coins',
          gcText: 'GC 200,000',
          plusText: ' + ',
          scText: 'SC 1.00',
          freeText: 'Free',
        },
      },
      {
        imageSrc: JACKPOTA_DAILY_COIN_PILE,
        label: 'Power Spins',
        showBoost: false,
        note: 'Added instantly after you claim.',
        amount: { kind: 'spins', spinsText: '10 Free Spins', freeText: 'Free' },
      },
    ])
  })

  it('derives upcoming-card icons, labels, and chest countdown copy', () => {
    const view = getJackpotaDailyView(4, false)

    expect([
      getJackpotaUpcomingCardModel(view[4]!),
      getJackpotaUpcomingCardModel(view[5]!),
      getJackpotaUpcomingCardModel(view[6]!),
      getJackpotaUpcomingSectionModel(view, 4),
    ]).toEqual([
      {
        day: 5,
        tag: 'Day 5',
        iconSrc: JACKPOTA_DAILY_GIFT_ICON,
        rewardKind: 'coins',
        reward: { primary: 'GC 325,000', secondary: 'Free SC 1.50' },
      },
      {
        day: 6,
        tag: 'Power Spins',
        iconSrc: JACKPOTA_DAILY_FREE_SPINS_ICON,
        rewardKind: 'spins',
        reward: { primary: '10 Free Spins' },
      },
      {
        day: 7,
        tag: 'Day 7 Chest',
        iconSrc: JACKPOTA_DAILY_CHEST_HERO,
        rewardKind: 'mystery',
        reward: { primary: 'Prize chest' },
      },
      {
        cards: [
          {
            day: 5,
            tag: 'Day 5',
            iconSrc: JACKPOTA_DAILY_GIFT_ICON,
            rewardKind: 'coins',
            reward: { primary: 'GC 325,000', secondary: 'Free SC 1.50' },
          },
          {
            day: 6,
            tag: 'Power Spins',
            iconSrc: JACKPOTA_DAILY_FREE_SPINS_ICON,
            rewardKind: 'spins',
            reward: { primary: '10 Free Spins' },
          },
          {
            day: 7,
            tag: 'Day 7 Chest',
            iconSrc: JACKPOTA_DAILY_CHEST_HERO,
            rewardKind: 'mystery',
            reward: { primary: 'Prize chest' },
          },
        ],
        nudgeText: 'Chest unlocks Day 7 - 3 days left.',
      },
    ])
  })

  it('resolves chest-unlocked and legal-domain fallback copy', () => {
    expect(getJackpotaUpcomingSectionModel(getJackpotaDailyView(7, true), 7)).toEqual({
      cards: [],
      nudgeText: 'Day 7 chest unlocked.',
    })
    expect(getJackpotaDailyLegalDomain(undefined)).toBe('jackpota.com')
    expect(getJackpotaDailyLegalDomain('example.test')).toBe('example.test')
  })
})
