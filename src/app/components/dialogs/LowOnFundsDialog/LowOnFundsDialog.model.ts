import type { LowFundsOffer } from '@/app/data/getLowFundsOffers'

const PLAYFAME_URLS = {
  terms: 'https://www.playfame.com/terms',
  sweepstakes: 'https://www.playfame.com/sweepstakes-rules',
}

const BRAND_URLS: Record<string, { terms: string; sweepstakes: string }> = {
  playfame: PLAYFAME_URLS,
  megabonanza: {
    terms: 'https://www.megabonanza.com/terms',
    sweepstakes: 'https://www.megabonanza.com/sweepstakes-rules',
  },
  jackpota: {
    terms: 'https://www.jackpota.com/terms',
    sweepstakes: 'https://www.jackpota.com/sweepstakes-rules',
  },
  spindoo: {
    terms: 'https://www.spindoo.us/terms',
    sweepstakes: 'https://www.spindoo.us/sweepstakes-rules',
  },
  ace: {
    terms: 'https://www.ace.com/terms-of-service',
    sweepstakes: 'https://www.ace.com/sweepstakes-rules',
  },
}

const TARGET_CONTINUE_BRANDS = new Set(['jackpota', 'megabonanza'])

export interface LowFundsDialogCopy {
  headerText: string
  isGoldCoin: boolean
  primaryActionText: string
  secondaryActionText: string
  subHeaderText: string
}

/** Returns legal URLs for a brand, falling back to PlayFame. */
export function getLowFundsBrandUrls(brandId: string): { terms: string; sweepstakes: string } {
  return BRAND_URLS[brandId] ?? PLAYFAME_URLS
}

/** Returns whether a brand keeps the dialog open after mock purchase. */
export function shouldShowLowFundsContinueState(brandId: string): boolean {
  return TARGET_CONTINUE_BRANDS.has(brandId)
}

/** Normalizes brand-specific offer header copy. */
export function getLowFundsOfferHeaderText(brandId: string, headerText: string): string {
  if (brandId === 'jackpota' && headerText.startsWith('MEGA ')) {
    return headerText.replace(/^MEGA /, '')
  }

  return headerText
}

/** Returns currency-specific low-funds dialog copy. */
export function getLowFundsDialogCopy(currency: 'GC' | 'SC'): LowFundsDialogCopy {
  const isGoldCoin = currency === 'GC'
  return {
    isGoldCoin,
    headerText: isGoldCoin ? "You're running low on Gold Coins!" : "You're running low on Sweepstake Coins!",
    subHeaderText: isGoldCoin
      ? 'Play unlimited Gold Games or buy coins.'
      : 'Get more Sweepstake Coins to keep winning!',
    secondaryActionText: isGoldCoin ? 'PLAY UNLIMITED' : 'SWITCH TO GC',
    primaryActionText: isGoldCoin ? 'BUY GOLD COINS' : 'GET PACKAGE',
  }
}

/** Returns the confirmation subheader after a mock purchase. */
export function getLowFundsContinueSubheader(offer: LowFundsOffer): string {
  const promotionalCopy =
    offer.sweepstakeMoney > 0 ? ` ${String(offer.sweepstakeMoney)} Free SC granted as a promotional bonus.` : ''
  return `${offer.formattedGoldCoins} Gold Coins added.${promotionalCopy}`
}
