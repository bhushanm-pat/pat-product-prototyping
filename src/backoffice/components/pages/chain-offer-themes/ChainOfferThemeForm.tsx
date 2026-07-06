/**
 * Chain Offer Theme Form
 *
 * Form shell with header, error display, and tab navigation.
 * Tab content rendered by ChainOfferThemeFormPanels.
 */

import React, { useState, useCallback } from 'react'
import { Button } from '@/backoffice/components/ui'
import { Tabs } from '@/backoffice/retool/shared/ui'
import { FormErrorSummary } from '@/backoffice/components/pages/shared/FormErrorSummary'
import type { ChainOfferThemeFormData, ChainOfferThemeFormProps } from './chainOfferThemeFormHelpers'
import { THEME_TABS, isValidJson, isValidUrl, generateOffers } from './chainOfferThemeFormHelpers'
import { ChainOfferThemeFormPanels } from './ChainOfferThemeFormPanels'

/**
 * Renders the Chain Offer Theme Form mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferThemeForm: React.FC<ChainOfferThemeFormProps> = ({
  formData,
  setFormData,
  onBack,
  onSave,
  isEdit,
  translationAdapter,
}) => {
  const [activeTab, setActiveTab] = useState('basic')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [generateMessage, setGenerateMessage] = useState<string | null>(null)

  const updateField = <K extends keyof ChainOfferThemeFormData>(key: K, value: ChainOfferThemeFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)))
    }
    setGenerateMessage(null)
  }

  const handleGenerateOffers = useCallback(
    (offerCount: number) => {
      const generated = generateOffers(formData.baseUrl, offerCount)
      setFormData((prev) => ({ ...prev, ...generated }))
      setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== 'offers')))

      const count = generated.offers?.length ?? offerCount
      const hasUrls = formData.baseUrl.trim().length > 0
      setGenerateMessage(
        hasUrls
          ? `Generated ${String(count)} offer(s) with auto-filled URLs.`
          : `Generated ${String(count)} offer(s). Add a Base URL and re-generate to auto-fill URLs.`,
      )
    },
    [formData.baseUrl, setFormData],
  )

  const handleSave = useCallback(() => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required.'
    }
    if (!formData.positionsJson.trim()) {
      newErrors.positionsJson = 'Positions JSON is required.'
    } else if (!isValidJson(formData.positionsJson)) {
      newErrors.positionsJson = 'Invalid JSON format.'
    }
    if (!isValidUrl(formData.backgroundImageUrl)) {
      newErrors.backgroundImageUrl = 'Background Image URL is required.'
    }
    if (!isValidUrl(formData.headerActiveImageUrl)) {
      newErrors.headerActiveImageUrl = 'Header Active Image URL is required.'
    }
    if (!isValidUrl(formData.headerSuccessImageUrl)) {
      newErrors.headerSuccessImageUrl = 'Header Success Image URL is required.'
    }
    if (!isValidUrl(formData.headerFailImageUrl)) {
      newErrors.headerFailImageUrl = 'Header Fail Image URL is required.'
    }

    if (formData.offers.length === 0) {
      newErrors.offers = 'At least one offer is required. Paste JSON and click "Generate Offers".'
    }

    for (const offer of formData.offers) {
      if (!isValidUrl(offer.lockedImageUrl)) {
        newErrors[`${offer.offerKey}_locked`] = `${offer.offerKey}: Locked Image URL is required.`
      }
      if (!isValidUrl(offer.unlockedImageUrl)) {
        newErrors[`${offer.offerKey}_unlocked`] = `${offer.offerKey}: Unlocked Image URL is required.`
      }
      if (!isValidUrl(offer.claimedImageUrl)) {
        newErrors[`${offer.offerKey}_claimed`] = `${offer.offerKey}: Claimed Image URL is required.`
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSave()
  }, [formData, onSave])

  return (
    <div data-testid='theme-form' className='flex flex-col gap-6'>
      <div className='flex items-center gap-4'>
        <Button
          data-testid='chain-offer-theme-form-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary text-sm font-medium'
        >
          ← Back
        </Button>
        <h2 data-testid='theme-form-title' className='text-xl font-semibold text-bo-text-primary'>
          {isEdit ? `Edit Theme: ${formData.name}` : 'Create New Chain Offer Theme'}
        </h2>
      </div>

      <FormErrorSummary errors={errors} data-testid='theme-form-errors' />

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
        <div className='flex items-center justify-end px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
          <Button data-testid='chain-offer-theme-form-save' variant='success' onClick={handleSave}>
            {isEdit ? 'Save Changes' : 'Create Theme'}
          </Button>
        </div>

        <div className='p-4 border-b border-bo-border-default'>
          <Tabs tabs={THEME_TABS} value={activeTab} onChange={setActiveTab} data-testid='chain-offer-theme-form-tabs' />
        </div>

        <ChainOfferThemeFormPanels
          activeTab={activeTab}
          formData={formData}
          updateField={updateField}
          errors={errors}
          onGenerateOffers={handleGenerateOffers}
          generateMessage={generateMessage}
          translationAdapter={translationAdapter}
        />
      </div>
    </div>
  )
}
