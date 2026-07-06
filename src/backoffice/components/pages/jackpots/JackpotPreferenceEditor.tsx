import React, { useState, useMemo, useCallback } from 'react'
import {
  Input,
  NumberInput,
  Button,
  Checkbox,
  Select,
  Divider,
  Table,
  Switch,
  ModelBadge,
} from '@/backoffice/components/ui'
import { jackpotPreferences, getTiersForPreference, createEmptyTier } from '@/backoffice/data'
import type { JackpotPreference, JackpotTier } from '@/backoffice/data'
import { TierForm } from './TierForm'
import { logger } from '@/shared/logger'
import { filterJackpotTiers, getJackpotTierRows } from './jackpotsViewModel'

interface JackpotPreferenceEditorProps {
  preferenceId: number | null // null = create new
  onBack: () => void
}

const currencyOptions = [
  { value: 'GC', label: 'GC' },
  { value: 'SC', label: 'SC' },
]

/**
 * Jackpot Preference Editor
 * Based on JackpotPreferencesContainer.rsx from retool
 *
 * Structure:
 * - Preference form (title, currency, chance, contributions, multipliers, optional, enabled, tags)
 * - Tiers table with Add/Edit functionality
 * - Tier form (code, title, type, seed, distribution type, community fields, must drop)
 */
export const JackpotPreferenceEditor: React.FC<JackpotPreferenceEditorProps> = ({ preferenceId, onBack }) => {
  const isEditMode = preferenceId !== null

  // Load existing data or create new
  const initialData = useMemo((): JackpotPreference & { tiers: JackpotTier[] } => {
    if (isEditMode && preferenceId) {
      const existing = jackpotPreferences.find((p) => p.id === preferenceId)
      if (existing) {
        return {
          ...existing,
          tiers: getTiersForPreference(preferenceId),
        }
      }
    }
    // New preference
    return {
      id: Date.now(),
      title: '',
      currency: 'SC',
      chance: 0,
      minContribution: 0,
      maxContribution: 0,
      minMultiplier: 1,
      maxMultiplier: 100,
      optional: false,
      enabled: true,
      tags: [],
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      tiers: [],
    }
  }, [preferenceId, isEditMode])

  const [formData, setFormData] = useState(initialData)
  const [showInactiveTiers, setShowInactiveTiers] = useState(false)
  const [editingTier, setEditingTier] = useState<JackpotTier | null>(null)
  const [showTierForm, setShowTierForm] = useState(false)

  // Update preference field
  const updateField = useCallback(<K extends keyof JackpotPreference>(field: K, value: JackpotPreference[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  // Tier operations
  const handleAddTier = useCallback(() => {
    const newTier = createEmptyTier(formData.id)
    setEditingTier(newTier)
    setShowTierForm(true)
  }, [formData.id])

  const handleEditTier = useCallback((tier: JackpotTier) => {
    setEditingTier({ ...tier })
    setShowTierForm(true)
  }, [])

  const handleSaveTier = useCallback((tier: JackpotTier) => {
    setFormData((prev) => {
      const existingIndex = prev.tiers.findIndex((t) => t.id === tier.id)
      if (existingIndex >= 0) {
        // Update existing
        const newTiers = [...prev.tiers]
        newTiers[existingIndex] = tier
        return { ...prev, tiers: newTiers }
      } else {
        // Add new
        return { ...prev, tiers: [...prev.tiers, tier] }
      }
    })
    setShowTierForm(false)
    setEditingTier(null)
  }, [])

  const handleCancelTierEdit = useCallback(() => {
    setShowTierForm(false)
    setEditingTier(null)
  }, [])

  // Validate form
  const isValid = useMemo(() => {
    return formData.title.length >= 1 && formData.chance > 0
  }, [formData.title, formData.chance])

  const handleSave = useCallback(() => {
    logger.warn('Saving jackpot preference:', formData)
    onBack()
  }, [formData, onBack])

  // If editing a tier, show the tier form
  if (showTierForm && editingTier) {
    return (
      <TierForm
        tier={editingTier}
        onSave={handleSaveTier}
        onCancel={handleCancelTierEdit}
        isNew={!formData.tiers.some((t) => t.id === editingTier.id)}
      />
    )
  }

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <Button
            data-testid='jackpot-preference-editor-back'
            variant='ghost'
            onClick={onBack}
            className='text-bo-text-secondary hover:text-bo-text-primary text-sm font-medium'
          >
            &larr; Back
          </Button>
          <h2 className='text-xl font-semibold text-bo-text-primary'>
            {isEditMode ? 'Edit' : 'Add'} Jackpot Preference
          </h2>
        </div>
        <Button data-testid='jackpot-preference-editor-save' variant='primary' disabled={!isValid} onClick={handleSave}>
          {isEditMode ? 'Update' : 'Submit'}
        </Button>
      </div>

      {/* Preference Form */}
      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6'>
        <div className='flex flex-col gap-6'>
          <Divider label='Basic Information' icon='document' />

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Select
              label='Currency'
              value={formData.currency}
              onChange={(v) => {
                updateField('currency', v as 'GC' | 'SC')
              }}
              options={currencyOptions}
              disabled={isEditMode}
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

          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <NumberInput
              label='Chance'
              value={formData.chance}
              onChange={(v) => {
                updateField('chance', v === '' ? 0 : v)
              }}
              min={0}
              max={1}
              step={0.0001}
            />
            <NumberInput
              label='Min Contribution'
              value={formData.minContribution}
              onChange={(v) => {
                updateField('minContribution', v === '' ? 0 : v)
              }}
              min={0}
              step={0.01}
            />
            <NumberInput
              label='Max Contribution'
              value={formData.maxContribution}
              onChange={(v) => {
                updateField('maxContribution', v === '' ? 0 : v)
              }}
              min={0}
              step={0.01}
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <NumberInput
              label='Min Multiplier'
              value={formData.minMultiplier}
              onChange={(v) => {
                updateField('minMultiplier', v === '' ? 0 : v)
              }}
              min={0}
              step={1}
            />
            <NumberInput
              label='Max Multiplier'
              value={formData.maxMultiplier}
              onChange={(v) => {
                updateField('maxMultiplier', v === '' ? 0 : v)
              }}
              min={0}
              step={1}
            />
          </div>

          <div className='flex gap-6'>
            <Checkbox
              label='Opt-in Required'
              checked={formData.optional}
              onChange={(checked) => {
                updateField('optional', checked)
              }}
              id='jackpot-optional'
            />
            <Checkbox
              label='Enabled'
              checked={formData.enabled}
              onChange={(checked) => {
                updateField('enabled', checked)
              }}
              id='jackpot-enabled'
            />
          </div>
        </div>
      </div>

      {/* Tiers Section (only in edit mode) */}
      {isEditMode && (
        <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6'>
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-semibold text-bo-text-primary'>Tiers</h3>
              <div className='flex items-center gap-4'>
                <Switch label='Show inactive' value={showInactiveTiers} onChange={setShowInactiveTiers} />
                <Button data-testid='jackpot-preference-editor-add-tier' variant='success' onClick={handleAddTier}>
                  + Add
                </Button>
              </div>
            </div>

            <TiersTable tiers={formData.tiers} showInactive={showInactiveTiers} onEdit={handleEditTier} />
          </div>
        </div>
      )}
    </div>
  )
}

// =============================================================================
// Tiers Table
// =============================================================================
interface TiersTableProps {
  tiers: JackpotTier[]
  showInactive: boolean
  onEdit: (tier: JackpotTier) => void
}

const TiersTable: React.FC<TiersTableProps> = ({ tiers, showInactive, onEdit }) => {
  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'inactive', label: 'Inactive', sortable: true, alignment: 'center' as const },
    { key: 'chance', label: 'Drop Probability', sortable: true, alignment: 'right' as const },
    { key: 'seed', label: 'Seed', sortable: true, alignment: 'right' as const },
    { key: 'contributionStakePercent', label: 'Contribution %', sortable: true, alignment: 'right' as const },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'distributionType', label: 'Distribution', sortable: true },
    { key: 'actions', label: '', sortable: false, alignment: 'center' as const },
  ]

  const filteredTiers = useMemo(() => filterJackpotTiers(tiers, showInactive), [tiers, showInactive])

  const data = getJackpotTierRows(filteredTiers).map((tier) => ({
    id: tier.id,
    inactive: <ModelBadge badge={tier.inactive} />,
    chance: tier.chance,
    seed: tier.seed,
    contributionStakePercent: tier.contributionStakePercent,
    title: tier.title,
    type: tier.type,
    distributionType: tier.distributionType,
    actions: (
      <Button
        data-testid='bo-jackpot-pref-edit'
        key={`edit-${tier.id}`}
        variant='secondary'
        size='sm'
        onClick={(e) => {
          e.stopPropagation()
          const selectedTier = filteredTiers.find((candidate) => candidate.id === tier.editId)
          if (selectedTier) onEdit(selectedTier)
        }}
        title='Edit'
      >
        ✏️
      </Button>
    ),
  }))

  if (data.length === 0) {
    return <div className='text-center py-8 text-bo-text-secondary'>No tiers configured</div>
  }

  return <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
}
