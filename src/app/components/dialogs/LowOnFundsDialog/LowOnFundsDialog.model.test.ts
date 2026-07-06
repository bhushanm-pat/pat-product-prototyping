import { describe, expect, it } from 'vitest'

import {
  getLowFundsBrandUrls,
  getLowFundsContinueSubheader,
  getLowFundsDialogCopy,
  getLowFundsOfferHeaderText,
  shouldShowLowFundsContinueState,
} from './LowOnFundsDialog.model'

describe('LowOnFundsDialog model', () => {
  it('returns brand legal URLs with PlayFame fallback', () => {
    expect(getLowFundsBrandUrls('jackpota')).toEqual({
      terms: 'https://www.jackpota.com/terms',
      sweepstakes: 'https://www.jackpota.com/sweepstakes-rules',
    })
    expect(getLowFundsBrandUrls('unknown')).toEqual({
      terms: 'https://www.playfame.com/terms',
      sweepstakes: 'https://www.playfame.com/sweepstakes-rules',
    })
  })

  it('normalizes Jackpota Mega offer copy only for Jackpota', () => {
    expect(getLowFundsOfferHeaderText('jackpota', 'MEGA SPECIAL OFFER')).toBe('SPECIAL OFFER')
    expect(getLowFundsOfferHeaderText('playfame', 'MEGA SPECIAL OFFER')).toBe('MEGA SPECIAL OFFER')
  })

  it('returns currency-specific dialog copy and actions', () => {
    expect(getLowFundsDialogCopy('GC')).toEqual({
      isGoldCoin: true,
      headerText: "You're running low on Gold Coins!",
      subHeaderText: 'Play unlimited Gold Games or buy coins.',
      secondaryActionText: 'PLAY UNLIMITED',
      primaryActionText: 'BUY GOLD COINS',
    })
    expect(getLowFundsDialogCopy('SC')).toEqual({
      isGoldCoin: false,
      headerText: "You're running low on Sweepstake Coins!",
      subHeaderText: 'Get more Sweepstake Coins to keep winning!',
      secondaryActionText: 'SWITCH TO GC',
      primaryActionText: 'GET PACKAGE',
    })
  })

  it('identifies continue-state brands and purchase confirmation copy', () => {
    expect(shouldShowLowFundsContinueState('megabonanza')).toBe(true)
    expect(shouldShowLowFundsContinueState('playfame')).toBe(false)
    expect(
      getLowFundsContinueSubheader({
        code: 'offer',
        goldMoney: 1000,
        formattedGoldCoins: '1,000',
        sweepstakeMoney: 5,
        price: 1.99,
        formattedPrice: '$1.99',
        headerText: 'Deal',
        isVip: false,
        tags: [],
      }),
    ).toBe('1,000 Gold Coins added. 5 Free SC granted as a promotional bonus.')
  })
})
