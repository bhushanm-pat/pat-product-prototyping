/**
 * Theme Form Tab Panels
 * Individual tab panel content for each asset category in the theme editor
 */

import React, { useState } from 'react'
import { Input, Divider, Button, Textarea } from '@/backoffice/components/ui'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import type { ThemeFormData } from './themeFormHelpers'
import { TicketsPanel, CountdownPanel, MetaPanel, ModalPanel, ParticlesPanel } from './ThemeFormExtraPanels'

// ============================================================================
// Helper Components
// ============================================================================

interface SectionHeaderProps {
  title: string
  description?: string
}

/**
 * Renders the Section Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, description }) => (
  <div className='flex flex-col gap-2'>
    <h3 className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>{title}</h3>
    {description && <p className='text-xs text-bo-text-secondary'>{description}</p>}
    <Divider variant='info' />
  </div>
)

interface UrlInputWithPreviewProps {
  label: string
  value: string
  onChange: (value: string) => void
  compact?: boolean
  required?: boolean
  error?: string
}

/**
 * Renders the Url Input With Preview mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const UrlInputWithPreview: React.FC<UrlInputWithPreviewProps> = ({
  label,
  value,
  onChange,
  compact = false,
  required = true,
  error,
}) => {
  const [showPreview, setShowPreview] = useState(false)

  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-center justify-between'>
        <label className='text-sm font-medium text-bo-text-primary'>
          {label}
          {required && ' *'}
        </label>
        {value && (
          <Button
            data-testid='theme-form-panels-show-preview'
            variant='link'
            onClick={() => {
              setShowPreview(!showPreview)
            }}
            className='text-xs text-bo-primary hover:underline'
          >
            {showPreview ? 'Hide' : 'Preview'}
          </Button>
        )}
      </div>
      <Input
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
        }}
        placeholder='https://...'
        className={`${compact ? 'text-xs' : ''} ${error ? 'border-bo-danger' : ''}`}
      />
      {error && <span className='text-xs text-bo-danger'>{error}</span>}
      {showPreview && value && (
        <div className='mt-2 p-2 bg-bo-gray-100 rounded border border-bo-border-default'>
          <img
            src={value}
            alt={label}
            className='max-h-24 object-contain mx-auto'
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = 'none'
            }}
          />
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Tab Panel Content
// ============================================================================

interface ThemeFormPanelsProps {
  activeTab: string
  formData: ThemeFormData
  updateField: <K extends keyof ThemeFormData>(key: K, value: ThemeFormData[K]) => void
  errors: Record<string, string>
  onAutoFill: () => void
}

/**
 * Renders the Theme Form Panels mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ThemeFormPanels: React.FC<ThemeFormPanelsProps> = ({
  activeTab,
  formData,
  updateField,
  errors,
  onAutoFill,
}) => (
  <>
    {/* Basic Tab */}
    <TabPanel id='basic' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Basic Information' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='flex flex-col gap-1'>
            <Input
              label='Name *'
              value={formData.name}
              onChange={(e) => {
                updateField('name', e.target.value)
              }}
              placeholder='e.g., Summer Vibes'
            />
            {errors.name && <span className='text-xs text-bo-danger'>{errors.name}</span>}
          </div>
        </div>

        <SectionHeader title='Base URL Auto-Fill Helper' />
        <div className='grid grid-cols-1 gap-4'>
          <div className='flex items-end gap-4'>
            <div className='flex-1'>
              <Input
                label='Base Folder URL'
                value={formData.baseUrl}
                onChange={(e) => {
                  updateField('baseUrl', e.target.value)
                }}
                placeholder='https://cdn.example.com/assets/lotteries/ocean-theme/'
              />
            </div>
            <Button
              data-testid='theme-form-panels-auto-fill'
              variant='primary'
              onClick={onAutoFill}
              disabled={!formData.baseUrl.trim()}
            >
              Auto-Fill URLs
            </Button>
          </div>
          <p className='text-xs text-bo-text-secondary'>
            Enter a base folder URL and click "Auto-Fill URLs" to populate all image URL fields using standard
            filenames.
          </p>
        </div>

        <SectionHeader title='Positions JSON' />
        <div className='grid grid-cols-1 gap-4'>
          <Textarea
            label='Positions JSON (Figma Export)'
            textareaClassName='font-mono text-xs'
            value={formData.positionsJson}
            onChange={(e) => {
              updateField('positionsJson', e.target.value)
            }}
            rows={8}
            placeholder='{"meta": {...}, "modes": {...}}'
            error={errors.positionsJson}
          />
        </div>
      </div>
    </TabPanel>

    {/* Active Mode Tab */}
    <TabPanel id='active' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Active Mode Assets' description='Assets displayed during ticket collection phase' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Background'
            value={formData.activeBackgroundUrl}
            onChange={(v) => {
              updateField('activeBackgroundUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Countdown Background'
            value={formData.activeCountdownBgUrl}
            onChange={(v) => {
              updateField('activeCountdownBgUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Header'
            value={formData.activeHeaderUrl}
            onChange={(v) => {
              updateField('activeHeaderUrl', v)
            }}
          />
        </div>
      </div>
    </TabPanel>

    {/* Draw Mode Tab */}
    <TabPanel id='draw' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Draw Mode Assets' description='Assets displayed during draw animation' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Background'
            value={formData.drawBackgroundUrl}
            onChange={(v) => {
              updateField('drawBackgroundUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Draw Background'
            value={formData.drawBgUrl}
            onChange={(v) => {
              updateField('drawBgUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Header'
            value={formData.drawHeaderUrl}
            onChange={(v) => {
              updateField('drawHeaderUrl', v)
            }}
          />
        </div>

        <SectionHeader title='Draw Position Icons' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Default Icon'
            value={formData.drawIconDefaultUrl}
            onChange={(v) => {
              updateField('drawIconDefaultUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='1st Place Icon'
            value={formData.drawIconFirstUrl}
            onChange={(v) => {
              updateField('drawIconFirstUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='2nd Place Icon'
            value={formData.drawIconSecondUrl}
            onChange={(v) => {
              updateField('drawIconSecondUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='3rd Place Icon'
            value={formData.drawIconThirdUrl}
            onChange={(v) => {
              updateField('drawIconThirdUrl', v)
            }}
          />
        </div>
      </div>
    </TabPanel>

    {/* Win Mode Tab */}
    <TabPanel id='win' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Win Mode Assets' description='Assets displayed when player wins' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Background'
            value={formData.winBackgroundUrl}
            onChange={(v) => {
              updateField('winBackgroundUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Header'
            value={formData.winHeaderUrl}
            onChange={(v) => {
              updateField('winHeaderUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Winner Background'
            value={formData.winWinnerBgUrl}
            onChange={(v) => {
              updateField('winWinnerBgUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Winners List Background'
            value={formData.winWinnerslistBgUrl}
            onChange={(v) => {
              updateField('winWinnerslistBgUrl', v)
            }}
          />
        </div>

        <SectionHeader title='Trophy Icons' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Default Trophy'
            value={formData.winTrophyDefaultUrl}
            onChange={(v) => {
              updateField('winTrophyDefaultUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='1st Place Trophy'
            value={formData.winTrophyFirstUrl}
            onChange={(v) => {
              updateField('winTrophyFirstUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='2nd Place Trophy'
            value={formData.winTrophySecondUrl}
            onChange={(v) => {
              updateField('winTrophySecondUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='3rd Place Trophy'
            value={formData.winTrophyThirdUrl}
            onChange={(v) => {
              updateField('winTrophyThirdUrl', v)
            }}
          />
        </div>
      </div>
    </TabPanel>

    {/* Fail Mode Tab */}
    <TabPanel id='fail' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <SectionHeader title='Fail Mode Assets' description='Assets displayed when player does not win' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <UrlInputWithPreview
            label='Background'
            value={formData.failBackgroundUrl}
            onChange={(v) => {
              updateField('failBackgroundUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Countdown Background'
            value={formData.failCountdownBgUrl}
            onChange={(v) => {
              updateField('failCountdownBgUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Header'
            value={formData.failHeaderUrl}
            onChange={(v) => {
              updateField('failHeaderUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Winner Background'
            value={formData.failWinnerBgUrl}
            onChange={(v) => {
              updateField('failWinnerBgUrl', v)
            }}
          />
          <UrlInputWithPreview
            label='Winners List Background'
            value={formData.failWinnerslistBgUrl}
            onChange={(v) => {
              updateField('failWinnerslistBgUrl', v)
            }}
          />
        </div>
      </div>
    </TabPanel>

    <TicketsPanel activeTab={activeTab} formData={formData} updateField={updateField} errors={errors} />
    <CountdownPanel activeTab={activeTab} formData={formData} updateField={updateField} errors={errors} />
    <MetaPanel activeTab={activeTab} formData={formData} updateField={updateField} errors={errors} />
    <ModalPanel activeTab={activeTab} formData={formData} updateField={updateField} errors={errors} />
    <ParticlesPanel activeTab={activeTab} formData={formData} updateField={updateField} errors={errors} />
  </>
)
