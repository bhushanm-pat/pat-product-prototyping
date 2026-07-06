/**
 * Chain Offer Theme Form Tab Panels
 *
 * - Basic: Name, Positions JSON textarea, Base URL + auto-fill
 * - Global Images: Background + header state images
 * - Offers: Item list on left + per-offer image fields on right
 */

import React, { useState } from 'react'
import { Input, Divider, Button, Textarea } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import type { ChainOfferThemeFormData } from './chainOfferThemeFormHelpers'
import { ChainOfferThemeOffersPanel } from './ChainOfferThemeOffersPanel'
import { ChainOfferThemeUrlField } from './ChainOfferThemeUrlField'

interface PanelProps {
  activeTab: string
  formData: ChainOfferThemeFormData
  updateField: <K extends keyof ChainOfferThemeFormData>(key: K, value: ChainOfferThemeFormData[K]) => void
  errors: Record<string, string>
  onGenerateOffers: (offerCount: number) => void
  generateMessage?: string | null
  translationAdapter?: TranslationAdapter | null
}

// =============================================================================
// Basic Tab
// =============================================================================

const BasicPanel: React.FC<PanelProps> = ({ formData, updateField, errors, onGenerateOffers, generateMessage }) => {
  const [offerCount, setOfferCount] = useState(formData.offers.length || 3)

  return (
    <div data-testid='theme-form-basic-panel' className='p-6 flex flex-col gap-6'>
      <div>
        <Divider label='Theme Identity' className='mb-4' />
        <Input
          data-testid='theme-name-input'
          label='Theme Name'
          value={formData.name}
          onChange={(e) => {
            updateField('name', e.target.value)
          }}
          placeholder='e.g., Cosmic Adventure'
          required
          error={errors.name}
        />
      </div>

      <div>
        <Divider label='Positions JSON' className='mb-4' />
        <Textarea
          data-testid='theme-positions-json-textarea'
          label='Positions JSON *'
          textareaClassName='font-mono'
          value={formData.positionsJson}
          onChange={(e) => {
            updateField('positionsJson', e.target.value)
          }}
          placeholder='Paste the positions_full.json content from your Figma export here...'
          rows={14}
          error={errors.positionsJson}
          hint='Copy the entire content of positions_full.json (or positions.json) from your Figma plugin export ZIP.'
        />
      </div>

      <div>
        <Divider label='Generate Offers' className='mb-4' />
        <p className='text-bo-text-muted text-sm mb-3'>
          Set the number of offers and an optional base URL. Clicking generate will replace all existing offers and
          auto-fill every image URL from the base URL.
        </p>
        <div className='flex gap-3 items-end'>
          <div className='flex-1'>
            <Input
              data-testid='theme-base-url-input'
              label='Base URL'
              value={formData.baseUrl}
              onChange={(e) => {
                updateField('baseUrl', e.target.value)
              }}
              placeholder='https://cdn.example.com/my-theme/'
            />
          </div>
          <div className='w-28'>
            <Input
              data-testid='theme-offer-count-input'
              label='Offers'
              type='number'
              value={String(offerCount)}
              onChange={(e) => {
                setOfferCount(Math.max(1, Math.min(32, Number(e.target.value) || 1)))
              }}
              min={1}
              max={32}
            />
          </div>
          <Button
            data-testid='chain-offer-theme-form-autofill'
            variant='primary'
            onClick={() => {
              onGenerateOffers(offerCount)
            }}
          >
            Generate Offers
          </Button>
        </div>
        {generateMessage && (
          <p
            data-testid='theme-autofill-message'
            className='text-sm text-bo-success bg-bo-success/10 border border-bo-success/20 rounded px-3 py-2 mt-2'
          >
            {generateMessage}
          </p>
        )}
      </div>
    </div>
  )
}

// =============================================================================
// Global Images Tab
// =============================================================================

const GlobalImagesPanel: React.FC<PanelProps> = ({ formData, updateField, errors, translationAdapter }) => {
  const fieldTranslation = (
    field: 'backgroundImageUrl' | 'headerActiveImageUrl' | 'headerSuccessImageUrl' | 'headerFailImageUrl',
    label: string,
  ) =>
    translationAdapter
      ? {
          ...translationAdapter,
          translationKey: `theme.${field}`,
          label,
          sourceValue: formData[field],
          isUrl: true,
        }
      : null

  return (
    <div data-testid='theme-form-global-panel' className='p-6 flex flex-col gap-6'>
      <Divider label='Background' className='mb-2' />
      <ChainOfferThemeUrlField
        data-testid='theme-background-url'
        label='Background Image URL'
        value={formData.backgroundImageUrl}
        onChange={(v) => {
          updateField('backgroundImageUrl', v)
        }}
        error={errors.backgroundImageUrl}
        required
        translation={fieldTranslation('backgroundImageUrl', 'Background Image URL')}
      />

      <Divider label='Header State Images' className='mb-2' />
      <div className='grid grid-cols-3 gap-4'>
        <ChainOfferThemeUrlField
          data-testid='theme-header-active-url'
          label='Header Active'
          value={formData.headerActiveImageUrl}
          onChange={(v) => {
            updateField('headerActiveImageUrl', v)
          }}
          error={errors.headerActiveImageUrl}
          required
          translation={fieldTranslation('headerActiveImageUrl', 'Header Active')}
        />
        <ChainOfferThemeUrlField
          data-testid='theme-header-success-url'
          label='Header Success'
          value={formData.headerSuccessImageUrl}
          onChange={(v) => {
            updateField('headerSuccessImageUrl', v)
          }}
          error={errors.headerSuccessImageUrl}
          required
          translation={fieldTranslation('headerSuccessImageUrl', 'Header Success')}
        />
        <ChainOfferThemeUrlField
          data-testid='theme-header-fail-url'
          label='Header Fail'
          value={formData.headerFailImageUrl}
          onChange={(v) => {
            updateField('headerFailImageUrl', v)
          }}
          error={errors.headerFailImageUrl}
          required
          translation={fieldTranslation('headerFailImageUrl', 'Header Fail')}
        />
      </div>
    </div>
  )
}

// =============================================================================
// Main Panel Router
// =============================================================================

/**
 * Renders the Chain Offer Theme Form Panels mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferThemeFormPanels: React.FC<PanelProps> = (props) => (
  <>
    <TabPanel id='basic' activeId={props.activeTab}>
      <BasicPanel {...props} />
    </TabPanel>
    <TabPanel id='global' activeId={props.activeTab}>
      <GlobalImagesPanel {...props} />
    </TabPanel>
    <TabPanel id='offers' activeId={props.activeTab}>
      <ChainOfferThemeOffersPanel
        formData={props.formData}
        updateField={props.updateField}
        errors={props.errors}
        translationAdapter={props.translationAdapter}
      />
    </TabPanel>
  </>
)
