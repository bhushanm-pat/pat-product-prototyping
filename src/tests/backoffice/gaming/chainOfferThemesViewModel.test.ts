import { describe, expect, it } from 'vitest'
import type { ChainOfferFigmaTheme, ChainOfferThemeOffer } from '@/backoffice/data/offers/chainOfferThemeTypes'
import { getChainOfferThemeRows } from '@/backoffice/components/pages/chain-offer-themes/chainOfferThemesViewModel'

const makeOffer = (offerKey: string): ChainOfferThemeOffer => ({
  offerKey,
  lockedImageUrl: '',
  unlockedImageUrl: '',
  claimedImageUrl: '',
  foregroundLockedImageUrl: '',
  foregroundUnlockedImageUrl: '',
  foregroundClaimedImageUrl: '',
  buttonDefaultIconUrl: '',
  buttonHoverIconUrl: '',
  buttonActiveIconUrl: '',
  buttonDisabledIconUrl: '',
  buttonClaimedIconUrl: '',
  gcIconUrl: '',
  scIconUrl: '',
  freeSpinsIconUrl: '',
  purchaseIconUrl: '',
})

const makeTheme = (overrides: Partial<ChainOfferFigmaTheme>): ChainOfferFigmaTheme => ({
  id: 1,
  name: 'Theme One',
  positionsJson: '{}',
  themeAssetsBaseUrl: null,
  backgroundImageUrl: '',
  headerActiveImageUrl: '',
  headerSuccessImageUrl: '',
  headerFailImageUrl: '',
  offers: [],
  createdAt: '2026-01-01T12:00:00.000Z',
  modifiedAt: '2026-01-02T12:00:00.000Z',
  ...overrides,
})

describe('chainOfferThemesViewModel', () => {
  it('builds display rows for chain-offer theme tables', () => {
    const rows = getChainOfferThemeRows([
      makeTheme({
        id: 7,
        name: 'Cosmic Theme',
        offers: [makeOffer('offer_1'), makeOffer('offer_2')],
        createdAt: '2026-03-10T12:00:00.000Z',
        modifiedAt: '2026-03-20T12:00:00.000Z',
      }),
    ])

    expect(rows).toEqual([
      {
        editId: 7,
        id: '7',
        name: 'Cosmic Theme',
        offerCount: '2',
        created: '3/10/2026',
        modified: '3/20/2026',
      },
    ])
  })
})
