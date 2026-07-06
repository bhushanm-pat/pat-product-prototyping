import React, { useState, useMemo, useCallback } from 'react'
import { Input, NumberInput, Button, Checkbox, Select, Divider } from '@/backoffice/components/ui'
import type { JackpotTier, JackpotTierType, JackpotDistributionType } from '@/backoffice/data'
const tierTypeOptions: { value: JackpotTierType; label: string }[] = [
  { value: 'mini', label: 'MINI' },
  { value: 'minor', label: 'MINOR' },
  { value: 'major', label: 'MAJOR' },
  { value: 'grand', label: 'GRAND' },
  { value: 'gold_mine', label: 'GOLD_MINE' },
  { value: 'my_stash', label: 'MY_STASH' },
  { value: 'default', label: 'DEFAULT' },
]

const distributionTypeOptions: { value: JackpotDistributionType; label: string }[] = [
  { value: 'default', label: 'DEFAULT' },
  { value: 'community', label: 'COMMUNITY' },
]

interface TierFormProps {
  tier: JackpotTier
  onSave: (tier: JackpotTier) => void
  onCancel: () => void
  isNew: boolean
}

/**
 * Renders the Tier Form mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TierForm: React.FC<TierFormProps> = ({ tier, onSave, onCancel, isNew }) => {
  const [formData, setFormData] = useState(tier)

  const updateField = useCallback(<K extends keyof JackpotTier>(field: K, value: JackpotTier[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  const isValid = useMemo(() => {
    return formData.title.length >= 1 && formData.seed > 0
  }, [formData.title, formData.seed])

  const isCommunity = formData.distributionType === 'community'

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <Button
            data-testid='tier-form-cancel'
            variant='ghost'
            onClick={onCancel}
            className='text-bo-text-secondary hover:text-bo-text-primary text-sm font-medium'
          >
            &larr; Back
          </Button>
          <h2 className='text-xl font-semibold text-bo-text-primary'>{isNew ? 'Add' : 'Edit'} Tier</h2>
        </div>
        <Button
          data-testid='tier-form-save'
          variant='primary'
          disabled={!isValid}
          onClick={() => {
            onSave(formData)
          }}
        >
          {isNew ? 'Submit' : 'Update'}
        </Button>
      </div>

      {/* ID display (edit mode) */}
      {!isNew && (
        <p className='text-sm text-bo-text-secondary'>
          <strong>ID:</strong> {formData.id}
        </p>
      )}

      {/* Form */}
      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6'>
        <div className='flex flex-col gap-6'>
          <Divider label='Basic Information' icon='document' />

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input
              label='Code'
              value={formData.code}
              onChange={(e) => {
                updateField('code', e.target.value)
              }}
              placeholder='Enter code'
            />
            <Input
              label='Title'
              value={formData.title}
              onChange={(e) => {
                updateField('title', e.target.value)
              }}
              placeholder='Enter title'
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Select
              label='Type'
              value={formData.type}
              onChange={(v) => {
                updateField('type', v as JackpotTierType)
              }}
              options={tierTypeOptions}
            />
            <NumberInput
              label='Seed'
              value={formData.seed}
              onChange={(v) => {
                updateField('seed', v === '' ? 0 : v)
              }}
              min={0}
              step={1}
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Select
              label='Distribution Type'
              value={formData.distributionType}
              onChange={(v) => {
                updateField('distributionType', v as JackpotDistributionType)
              }}
              options={distributionTypeOptions}
            />
            <NumberInput
              label='Max Win Amount'
              value={formData.maxWinAmount ?? 0}
              onChange={(v) => {
                updateField('maxWinAmount', v === '' ? null : v)
              }}
              min={0}
              step={1}
            />
          </div>

          {isCommunity && (
            <>
              <Divider label='Community Settings' icon='people' />
              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                <NumberInput
                  label='Community Pool % (decimal)'
                  value={formData.communityPoolPercentage ?? 0}
                  onChange={(v) => {
                    updateField('communityPoolPercentage', v === '' ? null : v)
                  }}
                  min={0}
                  max={1}
                  step={0.01}
                />
                <NumberInput
                  label='Community Winner Count'
                  value={formData.communityWinnerCount ?? 0}
                  onChange={(v) => {
                    updateField('communityWinnerCount', v === '' ? null : v)
                  }}
                  min={0}
                  step={1}
                />
                <NumberInput
                  label='Contribution Window'
                  value={formData.contributionWindow ?? 0}
                  onChange={(v) => {
                    updateField('contributionWindow', v === '' ? null : v)
                  }}
                  min={0}
                  step={1}
                />
              </div>
            </>
          )}

          <Divider label='Contribution & Probability' icon='stats' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <NumberInput
              label='Drop Probability'
              value={formData.chance}
              onChange={(v) => {
                updateField('chance', v === '' ? 0 : v)
              }}
              min={0}
              max={1}
              step={0.01}
            />
            <NumberInput
              label='Contribution Stake %'
              value={formData.contributionStakePercent}
              onChange={(v) => {
                updateField('contributionStakePercent', v === '' ? 0 : v)
              }}
              min={0}
              step={0.1}
            />
            <NumberInput
              label='Next Contribution Stake %'
              value={formData.nextContributionStakePercent}
              onChange={(v) => {
                updateField('nextContributionStakePercent', v === '' ? 0 : v)
              }}
              min={0}
              step={0.1}
            />
          </div>

          <Divider label='Must Drop' icon='timer' />
          <div className='flex flex-col gap-4'>
            <Checkbox
              label='Must Drop Enabled'
              checked={formData.mustDropEnabled}
              onChange={(checked) => {
                updateField('mustDropEnabled', checked)
              }}
              id='tier-must-drop'
            />
            {formData.mustDropEnabled && (
              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                <NumberInput
                  label='Days'
                  value={formData.mustDropDays ?? 0}
                  onChange={(v) => {
                    updateField('mustDropDays', v === '' ? null : v)
                  }}
                  min={0}
                  step={1}
                />
                <NumberInput
                  label='Hours'
                  value={formData.mustDropHours ?? 0}
                  onChange={(v) => {
                    updateField('mustDropHours', v === '' ? null : v)
                  }}
                  min={0}
                  step={1}
                />
                <NumberInput
                  label='Minutes'
                  value={formData.mustDropMinutes ?? 0}
                  onChange={(v) => {
                    updateField('mustDropMinutes', v === '' ? null : v)
                  }}
                  min={0}
                  step={1}
                />
              </div>
            )}
          </div>

          <div className='pt-4'>
            <Checkbox
              label='Inactive'
              checked={formData.inactive}
              onChange={(checked) => {
                updateField('inactive', checked)
              }}
              id='tier-inactive'
            />
          </div>
        </div>
      </div>
    </div>
  )
}
