import React, { useState } from 'react'
import { Button, Divider } from '@/backoffice/components/ui'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import type { ChainOfferThemeFormData, ChainOfferThemeOfferFormData } from './chainOfferThemeFormHelpers'
import { createEmptyOffer } from './chainOfferThemeFormHelpers'
import { ChainOfferThemeUrlField } from './ChainOfferThemeUrlField'

interface ChainOfferThemeOffersPanelProps {
  formData: ChainOfferThemeFormData
  updateField: <K extends keyof ChainOfferThemeFormData>(key: K, value: ChainOfferThemeFormData[K]) => void
  errors: Record<string, string>
  translationAdapter?: TranslationAdapter | null
}

interface OfferEditorProps {
  offer: ChainOfferThemeOfferFormData
  onUpdate: (offerKey: string, field: keyof ChainOfferThemeOfferFormData, value: string) => void
  errors: Record<string, string>
  translationAdapter?: TranslationAdapter | null
}

const OfferEditor: React.FC<OfferEditorProps> = ({ offer, onUpdate, errors, translationAdapter }) => {
  const fieldTranslation = (field: keyof ChainOfferThemeOfferFormData, label: string) =>
    translationAdapter
      ? {
          ...translationAdapter,
          translationKey: `offer[${offer.offerKey}].${field}`,
          label: `${offer.offerKey} ${label}`,
          sourceValue: offer[field],
          isUrl: true,
        }
      : null

  return (
    <div data-testid={`offer-editor-${offer.offerKey}`} className='flex flex-col gap-5'>
      <h4 className='text-sm font-semibold text-bo-text-primary'>
        Offer: <code className='bg-bo-gray-100 px-2 py-0.5 rounded'>{offer.offerKey}</code>
      </h4>

      {/* State images */}
      <Divider label='State Images' className='mb-1' />
      <div className='grid grid-cols-3 gap-3'>
        <ChainOfferThemeUrlField
          data-testid={`offer-${offer.offerKey}-locked-url`}
          label='Locked Image URL'
          value={offer.lockedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'lockedImageUrl', v)
          }}
          error={errors[`${offer.offerKey}_locked`]}
          required
          translation={fieldTranslation('lockedImageUrl', 'Locked Image URL')}
        />
        <ChainOfferThemeUrlField
          data-testid={`offer-${offer.offerKey}-unlocked-url`}
          label='Unlocked Image URL'
          value={offer.unlockedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'unlockedImageUrl', v)
          }}
          error={errors[`${offer.offerKey}_unlocked`]}
          required
          translation={fieldTranslation('unlockedImageUrl', 'Unlocked Image URL')}
        />
        <ChainOfferThemeUrlField
          data-testid={`offer-${offer.offerKey}-claimed-url`}
          label='Claimed Image URL'
          value={offer.claimedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'claimedImageUrl', v)
          }}
          error={errors[`${offer.offerKey}_claimed`]}
          required
          translation={fieldTranslation('claimedImageUrl', 'Claimed Image URL')}
        />
      </div>

      {/* Foreground overlays */}
      <Divider label='Foreground Overlays' className='mb-1' />
      <div className='grid grid-cols-3 gap-3'>
        <ChainOfferThemeUrlField
          label='Foreground Locked URL'
          value={offer.foregroundLockedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'foregroundLockedImageUrl', v)
          }}
          translation={fieldTranslation('foregroundLockedImageUrl', 'Foreground Locked URL')}
        />
        <ChainOfferThemeUrlField
          label='Foreground Unlocked URL'
          value={offer.foregroundUnlockedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'foregroundUnlockedImageUrl', v)
          }}
          translation={fieldTranslation('foregroundUnlockedImageUrl', 'Foreground Unlocked URL')}
        />
        <ChainOfferThemeUrlField
          label='Foreground Claimed URL'
          value={offer.foregroundClaimedImageUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'foregroundClaimedImageUrl', v)
          }}
          translation={fieldTranslation('foregroundClaimedImageUrl', 'Foreground Claimed URL')}
        />
      </div>

      {/* Button icons */}
      <Divider label='Button Icons' className='mb-1' />
      <div className='grid grid-cols-3 gap-3'>
        {(['Default', 'Hover', 'Active', 'Disabled', 'Claimed'] as const).map((state) => {
          const field = `button${state}IconUrl` as keyof ChainOfferThemeOfferFormData
          return (
            <ChainOfferThemeUrlField
              key={state}
              label={`${state} Icon URL`}
              value={offer[field]}
              onChange={(v) => {
                onUpdate(offer.offerKey, field, v)
              }}
              translation={fieldTranslation(field, `${state} Icon URL`)}
            />
          )
        })}
      </div>

      {/* Reward icons */}
      <Divider label='Reward Icons' className='mb-1' />
      <div className='grid grid-cols-2 gap-3'>
        <ChainOfferThemeUrlField
          label='GC Icon URL'
          value={offer.gcIconUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'gcIconUrl', v)
          }}
          error={errors[`${offer.offerKey}_gcIcon`]}
          required
          translation={fieldTranslation('gcIconUrl', 'GC Icon URL')}
        />
        <ChainOfferThemeUrlField
          label='SC Icon URL'
          value={offer.scIconUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'scIconUrl', v)
          }}
          error={errors[`${offer.offerKey}_scIcon`]}
          required
          translation={fieldTranslation('scIconUrl', 'SC Icon URL')}
        />
        <ChainOfferThemeUrlField
          label='Free Spins Icon URL'
          value={offer.freeSpinsIconUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'freeSpinsIconUrl', v)
          }}
          error={errors[`${offer.offerKey}_freeSpinsIcon`]}
          required
          translation={fieldTranslation('freeSpinsIconUrl', 'Free Spins Icon URL')}
        />
        <ChainOfferThemeUrlField
          label='Purchase Icon URL'
          value={offer.purchaseIconUrl}
          onChange={(v) => {
            onUpdate(offer.offerKey, 'purchaseIconUrl', v)
          }}
          error={errors[`${offer.offerKey}_purchaseIcon`]}
          required
          translation={fieldTranslation('purchaseIconUrl', 'Purchase Icon URL')}
        />
      </div>
    </div>
  )
}

/**
 * Renders the chain-offer theme offers list and selected-offer image editor.
 *
 * @param props - Offers form state, field updater, validation errors, and optional translation adapter.
 * @returns The offers tab panel body.
 */
export const ChainOfferThemeOffersPanel: React.FC<ChainOfferThemeOffersPanelProps> = ({
  formData,
  updateField,
  errors,
  translationAdapter,
}) => {
  const [selectedOfferKey, setSelectedOfferKey] = useState<string | null>(formData.offers[0]?.offerKey ?? null)

  const selectedOffer = formData.offers.find((o) => o.offerKey === selectedOfferKey)

  const handleUpdateOffer = (offerKey: string, field: keyof ChainOfferThemeOfferFormData, value: string) => {
    updateField(
      'offers',
      formData.offers.map((o) => (o.offerKey === offerKey ? { ...o, [field]: value } : o)),
    )
  }

  const handleAddOffer = () => {
    const newOffer = createEmptyOffer(formData.offers)
    updateField('offers', [...formData.offers, newOffer])
    setSelectedOfferKey(newOffer.offerKey)
  }

  const handleDeleteOffer = (offerKey: string) => {
    const remaining = formData.offers.filter((o) => o.offerKey !== offerKey)
    updateField('offers', remaining)
    if (selectedOfferKey === offerKey) {
      setSelectedOfferKey(remaining[0]?.offerKey ?? null)
    }
  }

  if (formData.offers.length === 0) {
    return (
      <div className='p-6'>
        <div data-testid='theme-offers-empty' className='flex flex-col items-center justify-center py-12 text-center'>
          <p className='text-bo-text-muted text-sm mb-2'>No offers configured yet.</p>
          <p className='text-bo-text-muted text-xs mb-4'>
            Go to the <strong>Basic & JSON</strong> tab and click <strong>"Generate Offers"</strong> to bulk-create
            offers, or add one manually below.
          </p>
          <Button data-testid='theme-add-offer-empty' variant='primary' onClick={handleAddOffer}>
            + Add Offer
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div data-testid='theme-form-offers-panel' className='p-6'>
      {errors.offers && <p className='text-bo-danger text-sm mb-4'>{errors.offers}</p>}
      <div className='flex items-center gap-2 mb-4'>
        <h3 className='text-sm font-semibold text-bo-text-primary'>
          {formData.offers.length} Offer{formData.offers.length !== 1 ? 's' : ''} Configured
        </h3>
      </div>
      <div className='grid grid-cols-4 gap-4'>
        {/* Left: Offer list */}
        <div className='border border-bo-border-default rounded-md p-3 bg-bo-gray-50'>
          <h4 className='text-xs font-semibold text-bo-text-secondary uppercase tracking-wide mb-2'>Offers</h4>
          <div className='flex flex-col gap-1'>
            {formData.offers.map((offer) => (
              <div key={offer.offerKey} className='flex items-center gap-1'>
                <Button
                  data-testid='offer-select-button'
                  variant='ghost'
                  onClick={() => {
                    setSelectedOfferKey(offer.offerKey)
                  }}
                  className={`flex-1 text-left px-3 py-2 rounded text-sm transition-colors cursor-pointer h-auto ${
                    offer.offerKey === selectedOfferKey
                      ? 'bg-bo-primary text-white font-medium'
                      : 'bg-white border border-bo-border-default hover:bg-bo-gray-100 text-bo-text-primary'
                  }`}
                >
                  {offer.offerKey}
                </Button>
                <Button
                  data-testid={`offer-delete-${offer.offerKey}`}
                  variant='ghost'
                  onClick={() => {
                    handleDeleteOffer(offer.offerKey)
                  }}
                  className='shrink-0 w-7 h-7 flex items-center justify-center rounded text-bo-text-muted hover:text-bo-danger hover:bg-bo-danger/10 transition-colors !p-0'
                  title={`Delete ${offer.offerKey}`}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>
          <Button
            data-testid='theme-add-offer'
            variant='ghost'
            onClick={handleAddOffer}
            className='w-full mt-2 text-sm text-bo-text-secondary hover:text-bo-primary border border-dashed border-bo-border-default hover:border-bo-primary rounded h-auto py-2'
          >
            + Add Offer
          </Button>
        </div>

        {/* Right: Offer editor */}
        <div className='col-span-3 border border-bo-border-default rounded-md p-4 bg-white'>
          {selectedOffer ? (
            <OfferEditor
              offer={selectedOffer}
              onUpdate={handleUpdateOffer}
              errors={errors}
              translationAdapter={translationAdapter}
            />
          ) : (
            <p className='text-bo-text-muted text-center py-8'>Select an offer from the list</p>
          )}
        </div>
      </div>
    </div>
  )
}
