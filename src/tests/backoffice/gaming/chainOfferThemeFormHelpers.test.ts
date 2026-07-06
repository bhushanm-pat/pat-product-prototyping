import { describe, expect, it } from 'vitest'
import { chainOfferFigmaThemes } from '@/backoffice/data'
import {
  type ChainOfferThemeOfferFormData,
  createEmptyOffer,
  generateOffers,
  getEmptyThemeFormData,
  isValidJson,
  isValidUrl,
  themeToFormData,
} from '@/backoffice/components/pages/chain-offer-themes/chainOfferThemeFormHelpers'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const makeOffer = (offerKey: string): ChainOfferThemeOfferFormData => ({
  offerKey,
  lockedImageUrl: `${offerKey}-locked.webp`,
  unlockedImageUrl: `${offerKey}-unlocked.webp`,
  claimedImageUrl: `${offerKey}-claimed.webp`,
  foregroundLockedImageUrl: `${offerKey}-foreground-locked.webp`,
  foregroundUnlockedImageUrl: `${offerKey}-foreground-unlocked.webp`,
  foregroundClaimedImageUrl: `${offerKey}-foreground-claimed.webp`,
  buttonDefaultIconUrl: `${offerKey}-button-default.webp`,
  buttonHoverIconUrl: `${offerKey}-button-hover.webp`,
  buttonActiveIconUrl: `${offerKey}-button-active.webp`,
  buttonDisabledIconUrl: `${offerKey}-button-disabled.webp`,
  buttonClaimedIconUrl: `${offerKey}-button-claimed.webp`,
  gcIconUrl: `${offerKey}-gc.webp`,
  scIconUrl: `${offerKey}-sc.webp`,
  freeSpinsIconUrl: `${offerKey}-free-spins.webp`,
  purchaseIconUrl: `${offerKey}-purchase.webp`,
})

describe('chainOfferThemeFormHelpers', () => {
  it('builds empty chain-offer theme form defaults', () => {
    expect(getEmptyThemeFormData()).toEqual({
      id: null,
      name: '',
      positionsJson: '',
      baseUrl: '',
      backgroundImageUrl: '',
      headerActiveImageUrl: '',
      headerSuccessImageUrl: '',
      headerFailImageUrl: '',
      offers: [],
    })
  })

  it('maps persisted theme data to form data', () => {
    const theme = first(chainOfferFigmaThemes, 'chainOfferFigmaTheme')
    const form = themeToFormData({
      ...theme,
      themeAssetsBaseUrl: null,
      offers: [makeOffer('offer9')],
    })

    expect({
      id: form.id,
      name: form.name,
      positionsJson: form.positionsJson,
      baseUrl: form.baseUrl,
      backgroundImageUrl: form.backgroundImageUrl,
      offerCount: form.offers.length,
      firstOfferKey: form.offers[0]?.offerKey,
      firstForegroundClaimedUrl: form.offers[0]?.foregroundClaimedImageUrl,
      firstPurchaseIconUrl: form.offers[0]?.purchaseIconUrl,
    }).toEqual({
      id: theme.id,
      name: theme.name,
      positionsJson: theme.positionsJson,
      baseUrl: '',
      backgroundImageUrl: theme.backgroundImageUrl,
      offerCount: 1,
      firstOfferKey: 'offer9',
      firstForegroundClaimedUrl: 'offer9-foreground-claimed.webp',
      firstPurchaseIconUrl: 'offer9-purchase.webp',
    })
  })

  it('generates offer assets from a normalized base URL and clamps offer count', () => {
    const generated = generateOffers('https://cdn.example.com/theme', 99)

    expect({
      backgroundImageUrl: generated.backgroundImageUrl,
      headerActiveImageUrl: generated.headerActiveImageUrl,
      offerCount: generated.offers?.length,
      firstLockedUrl: generated.offers?.[0]?.lockedImageUrl,
      firstButtonActiveUrl: generated.offers?.[0]?.buttonActiveIconUrl,
      lastOfferKey: generated.offers?.at(-1)?.offerKey,
    }).toEqual({
      backgroundImageUrl: 'https://cdn.example.com/theme/background.webp',
      headerActiveImageUrl: 'https://cdn.example.com/theme/header_active.webp',
      offerCount: 32,
      firstLockedUrl: 'https://cdn.example.com/theme/offer_offer1_locked.webp',
      firstButtonActiveUrl: 'https://cdn.example.com/theme/button_offer1_active_icon.webp',
      lastOfferKey: 'offer32',
    })
  })

  it('keeps generated asset fields empty when the base URL is empty', () => {
    const generated = generateOffers('', 0)

    expect({
      backgroundImageUrl: generated.backgroundImageUrl,
      headerActiveImageUrl: generated.headerActiveImageUrl,
      offerCount: generated.offers?.length,
      firstOfferKey: generated.offers?.[0]?.offerKey,
      firstLockedUrl: generated.offers?.[0]?.lockedImageUrl,
      firstPurchaseIconUrl: generated.offers?.[0]?.purchaseIconUrl,
    }).toEqual({
      backgroundImageUrl: undefined,
      headerActiveImageUrl: undefined,
      offerCount: 1,
      firstOfferKey: 'offer1',
      firstLockedUrl: '',
      firstPurchaseIconUrl: '',
    })
  })

  it('creates the next empty offer after the highest numeric offer key', () => {
    const offer = createEmptyOffer([makeOffer('offer2'), makeOffer('custom'), makeOffer('offer10')])

    expect({
      offerKey: offer.offerKey,
      lockedImageUrl: offer.lockedImageUrl,
      foregroundUnlockedImageUrl: offer.foregroundUnlockedImageUrl,
      buttonClaimedIconUrl: offer.buttonClaimedIconUrl,
      freeSpinsIconUrl: offer.freeSpinsIconUrl,
      purchaseIconUrl: offer.purchaseIconUrl,
    }).toEqual({
      offerKey: 'offer11',
      lockedImageUrl: '',
      foregroundUnlockedImageUrl: '',
      buttonClaimedIconUrl: '',
      freeSpinsIconUrl: '',
      purchaseIconUrl: '',
    })
  })

  it('validates URL and JSON inputs', () => {
    expect(isValidUrl('https://cdn.example.com/theme.webp')).toBe(true)
    expect(isValidUrl('/assets/theme.webp')).toBe(true)
    expect(isValidUrl('')).toBe(false)
    expect(isValidUrl('not a url')).toBe(false)
    expect(isValidJson('')).toBe(true)
    expect(isValidJson('{"positions":[]}')).toBe(true)
    expect(isValidJson('{bad json')).toBe(false)
  })
})
