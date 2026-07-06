import React, { useState } from 'react'
import { InstantOfferTestTriggerModal } from '@/backoffice/components/pages/instant-offers/InstantOfferTestTriggerModal'
import {
  useInstantOfferEditorState,
  VALIDITY_WINDOW_LIMITS,
} from '@/backoffice/components/pages/instant-offers/useInstantOfferEditorState'
import { getInstantOfferStatusBadge } from '@/backoffice/components/pages/instant-offers/instantOffersViewModel'
import {
  Badge,
  Button,
  DateTimePicker,
  Divider,
  Input,
  ModelBadge,
  NumberInput,
  Select,
} from '@/backoffice/components/ui'
import { instantOfferTemplateOptions } from '@/backoffice/data/offers/instantOfferMockData'
import type { BOTierOfferConfig } from '@/backoffice/data/offers/instantOfferTypes'

export interface InstantOfferCampaignEditorProps {
  campaignId: number | null
  onBack: () => void
}

type TemplateOption = {
  value: string
  label: string
}

interface TierConfigCardProps {
  tierConfig: BOTierOfferConfig
  tierIndex: number
  lowerBound: number
  templateOptions: TemplateOption[]
  onUpdate: (index: number, field: keyof BOTierOfferConfig, value: BOTierOfferConfig[keyof BOTierOfferConfig]) => void
  onRemove: (index: number) => void
}

const templateOptions = instantOfferTemplateOptions.map((template) => ({
  value: template.code,
  label: template.label,
}))

/**
 * Renders the instant-offer campaign editor form and tier configuration cards.
 *
 * @param props - Editor routing and navigation props.
 * @param props.campaignId - Existing campaign ID, or null when creating a new campaign.
 * @param props.onBack - Returns to the campaign list view.
 * @returns JSX for the instant-offer campaign editor.
 */
export const InstantOfferCampaignEditor: React.FC<InstantOfferCampaignEditorProps> = ({ campaignId, onBack }) => {
  const {
    isEditMode,
    formData,
    isValid,
    validationErrors,
    updateField,
    updateSettings,
    updateTierConfig,
    addTierConfig,
    removeTierConfig,
    toggleActive,
    handleSave,
  } = useInstantOfferEditorState({ campaignId, onBack })

  const [testTriggerOpen, setTestTriggerOpen] = useState(false)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <Button
            data-testid='instant-offers-page-back'
            variant='ghost'
            onClick={onBack}
            className='flex items-center gap-1 text-bo-info-600 hover:text-bo-info-700'
          >
            ← Back
          </Button>
          <h2 className='text-lg font-semibold text-bo-text-primary'>
            {isEditMode ? 'Edit Campaign' : 'Create Campaign'}
          </h2>
          <ModelBadge badge={getInstantOfferStatusBadge(formData.isActive)} />
        </div>
        <div className='flex items-center gap-3'>
          {isEditMode && (
            <Button
              data-testid='instant-offers-page-test-trigger'
              variant='secondary'
              onClick={() => {
                setTestTriggerOpen(true)
              }}
            >
              Test Trigger
            </Button>
          )}
          <Button
            data-testid='instant-offers-page-toggle-active'
            variant={formData.isActive ? 'danger' : 'secondary'}
            onClick={toggleActive}
          >
            {formData.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button data-testid='instant-offers-page-save' variant='primary' disabled={!isValid} onClick={handleSave}>
            Save Campaign
          </Button>
        </div>
      </div>

      {validationErrors.length > 0 && (
        <div className='rounded-lg border border-bo-border-default bg-bo-gray-50 p-3 text-sm text-bo-text-secondary'>
          {validationErrors[0]}
        </div>
      )}

      <div className='p-6 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <Divider label='General' className='mb-4' />
        <div className='grid grid-cols-2 gap-4 mb-6'>
          <Input
            label='Name'
            value={formData.name}
            onChange={(e) => {
              updateField('name', e.target.value)
            }}
            placeholder='Campaign display name'
            required
          />
          <Input
            label='Campaign Code'
            value={formData.code}
            onChange={() => {
              /* read-only: the backend generates this as a UUID on first save */
            }}
            placeholder='(generated automatically on save)'
            disabled
            hint={
              formData.code
                ? 'System-generated. Pass this value to the CRM as the campaign code.'
                : 'A UUID will be generated automatically when you save this campaign for the first time.'
            }
          />
          <DateTimePicker
            label='Start Date'
            value={formData.startDate}
            onChange={(value) => {
              updateField('startDate', value)
            }}
            required
          />
          <DateTimePicker
            label='End Date'
            value={formData.endDate ?? ''}
            onChange={(value) => {
              updateField('endDate', value || null)
            }}
          />
        </div>

        <Divider label='Settings' className='mb-4' />
        <div className='grid grid-cols-2 gap-4 mb-6'>
          <NumberInput
            label='Cooldown (minutes)'
            value={formData.settings.cooldownMinutes}
            onChange={(value) => {
              updateSettings('cooldownMinutes', typeof value === 'number' ? value : 60)
            }}
            min={1}
          />
          <NumberInput
            label='Daily Cap (per user)'
            value={formData.settings.dailyCap}
            onChange={(value) => {
              updateSettings('dailyCap', typeof value === 'number' ? value : 3)
            }}
            min={1}
          />
          <NumberInput
            label='Total Cap (blank = unlimited)'
            value={formData.settings.totalCap ?? ''}
            onChange={(value) => {
              updateSettings('totalCap', typeof value === 'number' ? value : null)
            }}
            min={1}
          />
          <NumberInput
            label={`Validity Window (hours, ${String(VALIDITY_WINDOW_LIMITS.min)}–${String(VALIDITY_WINDOW_LIMITS.max)})`}
            value={formData.settings.validityWindowHours}
            onChange={(value) => {
              updateSettings('validityWindowHours', typeof value === 'number' ? value : 24)
            }}
            min={VALIDITY_WINDOW_LIMITS.min}
            max={VALIDITY_WINDOW_LIMITS.max}
          />
          <NumberInput
            label='Claim Expiry (seconds)'
            value={formData.settings.claimExpirySeconds}
            onChange={(value) => {
              updateSettings('claimExpirySeconds', typeof value === 'number' ? value : 30)
            }}
            min={1}
          />
        </div>

        <Divider label='Tiers' className='mb-4' />
        <p className='text-sm text-bo-text-muted mb-3'>
          Each tier covers a last-purchase-price range. Users are assigned to the tier matching the price of their most
          recent purchase. The lower bound defaults to the previous tier's upper bound — raise it to create a gap that
          excludes users in that range.
        </p>
        <div className='mb-4'>
          <Button data-testid='instant-offers-page-add-tier-config' variant='secondary' onClick={addTierConfig}>
            + Add Tier
          </Button>
        </div>
        <div className='flex flex-col gap-4'>
          {formData.tierConfigs.map((tierConfig, index) => (
            <TierConfigCard
              key={`tier-${String(tierConfig.upperBound)}-${String(index)}`}
              tierConfig={tierConfig}
              tierIndex={index}
              lowerBound={index === 0 ? 0 : (formData.tierConfigs[index - 1]?.upperBound ?? 0)}
              templateOptions={templateOptions}
              onUpdate={updateTierConfig}
              onRemove={removeTierConfig}
            />
          ))}
          {formData.tierConfigs.length === 0 && (
            <p className='text-bo-text-muted text-sm text-center py-4'>No tiers yet. Click "+ Add Tier" to add one.</p>
          )}
        </div>
      </div>

      <InstantOfferTestTriggerModal
        isOpen={testTriggerOpen}
        onClose={() => {
          setTestTriggerOpen(false)
        }}
        campaignCode={formData.code}
        campaignIsActive={formData.isActive}
      />
    </div>
  )
}

const TierConfigCard: React.FC<TierConfigCardProps> = ({
  tierConfig,
  tierIndex,
  lowerBound,
  templateOptions,
  onUpdate,
  onRemove,
}) => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className='border border-bo-border-default rounded-lg bg-bo-gray-50'>
      <div
        data-testid='instant-offers-page-collapsed'
        className='flex items-center justify-between p-3 cursor-pointer'
        onClick={() => {
          setCollapsed(!collapsed)
        }}
      >
        <div className='flex items-center gap-3'>
          <span className='text-sm font-medium text-bo-text-primary'>
            {collapsed ? '▶' : '▼'} Tier {String(tierIndex + 1)}
          </span>
          <span className='text-xs text-bo-text-muted font-mono'>
            {`$${String(tierConfig.lowerBound)} – $${String(tierConfig.upperBound)}`}
          </span>
          {tierConfig.title && <Badge variant='info'>{tierConfig.title}</Badge>}
        </div>
        <Button
          data-testid='bo-instant-offers-delete'
          variant='danger'
          size='sm'
          onClick={(event) => {
            event.stopPropagation()
            onRemove(tierIndex)
          }}
        >
          Remove
        </Button>
      </div>

      {!collapsed && (
        <div className='p-4 pt-0 border-t border-bo-border-default'>
          <div className='flex items-end gap-3 mt-3 mb-4'>
            <div className='flex-1'>
              <NumberInput
                label='Lower Bound ($)'
                value={tierConfig.lowerBound}
                onChange={(value) => {
                  onUpdate(tierIndex, 'lowerBound', typeof value === 'number' ? value : 0)
                }}
                min={lowerBound}
              />
            </div>
            <span className='pb-2 text-bo-text-muted'>–</span>
            <div className='flex-1'>
              <NumberInput
                label='Upper Bound ($)'
                value={tierConfig.upperBound}
                onChange={(value) => {
                  onUpdate(tierIndex, 'upperBound', typeof value === 'number' ? value : 0)
                }}
                min={tierConfig.lowerBound + 1}
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <Select
              label='Linked Offer Template'
              value={tierConfig.linkedOfferTemplateCode}
              onChange={(value) => {
                onUpdate(tierIndex, 'linkedOfferTemplateCode', value)
              }}
              options={templateOptions}
            />
            <NumberInput
              label='Popup TTL (seconds)'
              value={tierConfig.ttlSeconds}
              onChange={(value) => {
                onUpdate(tierIndex, 'ttlSeconds', typeof value === 'number' ? value : 30)
              }}
              min={5}
              max={300}
            />
            <Input
              label='Title'
              value={tierConfig.title}
              onChange={(event) => {
                onUpdate(tierIndex, 'title', event.target.value)
              }}
              placeholder='Offer title'
            />
            <Input
              label='Tagline'
              value={tierConfig.tagline}
              onChange={(event) => {
                onUpdate(tierIndex, 'tagline', event.target.value)
              }}
              placeholder='Offer tagline'
            />
          </div>
        </div>
      )}
    </div>
  )
}
