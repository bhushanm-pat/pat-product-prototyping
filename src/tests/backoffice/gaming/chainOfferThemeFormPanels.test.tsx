import { fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ChainOfferThemeFormPanels } from '@/backoffice/components/pages/chain-offer-themes/ChainOfferThemeFormPanels'
import type {
  ChainOfferThemeFormData,
  ChainOfferThemeOfferFormData,
} from '@/backoffice/components/pages/chain-offer-themes/chainOfferThemeFormHelpers'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'

type PanelUpdateField = ComponentProps<typeof ChainOfferThemeFormPanels>['updateField']

const makeOffer = (
  offerKey: string,
  overrides: Partial<ChainOfferThemeOfferFormData> = {},
): ChainOfferThemeOfferFormData => ({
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
  ...overrides,
})

const makeFormData = (offers: ChainOfferThemeOfferFormData[] = []): ChainOfferThemeFormData => ({
  id: null,
  name: 'Cosmic Adventure',
  positionsJson: '{"positions":[]}',
  baseUrl: 'https://cdn.example.com/theme/',
  backgroundImageUrl: 'background.webp',
  headerActiveImageUrl: 'header-active.webp',
  headerSuccessImageUrl: 'header-success.webp',
  headerFailImageUrl: 'header-fail.webp',
  offers,
})

function renderOffersPanel({
  formData = makeFormData(),
  errors = {},
  translationAdapter = null,
}: {
  formData?: ChainOfferThemeFormData
  errors?: Record<string, string>
  translationAdapter?: TranslationAdapter | null
} = {}) {
  const updateField = vi.fn()

  render(
    <ChainOfferThemeFormPanels
      activeTab='offers'
      formData={formData}
      updateField={updateField as unknown as PanelUpdateField}
      errors={errors}
      onGenerateOffers={vi.fn()}
      translationAdapter={translationAdapter}
    />,
  )

  return { updateField }
}

describe('ChainOfferThemeFormPanels offers tab', () => {
  it('renders the empty state and adds the first offer manually', () => {
    const { updateField } = renderOffersPanel({ formData: makeFormData([]) })

    expect(screen.getByTestId('theme-offers-empty')).toBeInTheDocument()
    expect(screen.getByText('No offers configured yet.')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('theme-add-offer-empty'))

    expect(updateField).toHaveBeenCalledWith('offers', [
      {
        offerKey: 'offer1',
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
      },
    ])
  })

  it('selects an existing offer and updates its image URL through the offers field', () => {
    const offer1 = makeOffer('offer1')
    const offer2 = makeOffer('offer2')
    const { updateField } = renderOffersPanel({ formData: makeFormData([offer1, offer2]) })

    fireEvent.click(screen.getByRole('button', { name: 'offer2' }))
    expect(screen.getByTestId('offer-editor-offer2')).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('offer-offer2-locked-url'), {
      target: { value: 'https://cdn.example.com/theme/offer2-updated.webp' },
    })

    expect(updateField).toHaveBeenCalledWith('offers', [
      offer1,
      {
        ...offer2,
        lockedImageUrl: 'https://cdn.example.com/theme/offer2-updated.webp',
      },
    ])
  })

  it('deletes the selected offer and selects the next remaining offer', () => {
    const offer1 = makeOffer('offer1')
    const offer2 = makeOffer('offer2')
    const { updateField } = renderOffersPanel({ formData: makeFormData([offer1, offer2]) })

    expect(screen.getByTestId('offer-editor-offer1')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('offer-delete-offer1'))

    expect(updateField).toHaveBeenCalledWith('offers', [offer2])
    expect(screen.getByTestId('offer-editor-offer2')).toBeInTheDocument()
    expect(screen.queryByTestId('offer-editor-offer1')).not.toBeInTheDocument()
  })

  it('displays existing required error keys for selected offer image fields', () => {
    const errors = {
      offers: 'Offer images need attention.',
      offer1_locked: 'offer1: Locked Image URL is required.',
      offer1_unlocked: 'offer1: Unlocked Image URL is required.',
      offer1_claimed: 'offer1: Claimed Image URL is required.',
      offer1_gcIcon: 'offer1: GC Icon URL is required.',
      offer1_scIcon: 'offer1: SC Icon URL is required.',
      offer1_freeSpinsIcon: 'offer1: Free Spins Icon URL is required.',
      offer1_purchaseIcon: 'offer1: Purchase Icon URL is required.',
    }

    renderOffersPanel({ formData: makeFormData([makeOffer('offer1')]), errors })

    for (const message of Object.values(errors)) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }
  })

  it('keeps offer image fields translatable when a translation adapter is provided', () => {
    const translationAdapter: TranslationAdapter = {
      entityKey: 'theme-1',
      getTranslation: vi.fn(() => null),
      saveTranslation: vi.fn(),
    }

    renderOffersPanel({
      formData: makeFormData([makeOffer('offer1')]),
      translationAdapter,
    })

    expect(screen.getByRole('button', { name: 'Translate offer1 Locked Image URL' })).toBeInTheDocument()
  })
})
