import { useState, useMemo, useCallback, type Dispatch, type SetStateAction } from 'react'
import { getInstantOfferCampaign, instantOfferTemplateOptions } from '@/backoffice/data/offers/instantOfferMockData'
import { generateMockUuid } from '@/backoffice/components/pages/instant-offers/instantOfferEditorModel'
import type { BOInstantOfferCampaign, BOTierOfferConfig } from '@/backoffice/data/offers/instantOfferTypes'
import { logger } from '@/shared/logger'

interface UseInstantOfferEditorStateParams {
  campaignId: number | null
  onBack: () => void
}

const VALIDITY_WINDOW_MIN_HOURS = 1
const VALIDITY_WINDOW_MAX_HOURS = 168

function createEmptyCampaign(): BOInstantOfferCampaign {
  return {
    id: Date.now(),
    code: '',
    name: '',
    startDate: '',
    endDate: null,
    isActive: false,
    settings: {
      cooldownMinutes: 60,
      dailyCap: 3,
      totalCap: null,
      validityWindowHours: 24,
      claimExpirySeconds: 30,
    },
    tierConfigs: [],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    createdBy: 'admin@playfame.com',
  }
}

function cloneCampaign(campaign: BOInstantOfferCampaign): BOInstantOfferCampaign {
  return { ...campaign, tierConfigs: campaign.tierConfigs.map((tc) => ({ ...tc })) }
}

function getInitialCampaign(campaignId: number | null, isEditMode: boolean): BOInstantOfferCampaign {
  const existing = isEditMode && campaignId !== null ? getInstantOfferCampaign(campaignId) : null
  return existing ? cloneCampaign(existing) : createEmptyCampaign()
}

function cascadeTierBounds(tiers: BOTierOfferConfig[], startIndex: number): void {
  for (let i = startIndex; i < tiers.length; i++) {
    const tier = tiers[i]
    const previous = tiers[i - 1]
    if (!tier || !previous) continue
    if (tier.lowerBound < previous.upperBound) tier.lowerBound = previous.upperBound
    if (tier.upperBound <= tier.lowerBound) tier.upperBound = tier.lowerBound + 1
  }
}

function applyLowerBoundUpdate(tiers: BOTierOfferConfig[], tierIndex: number, value: number): void {
  const tier = tiers[tierIndex]
  if (!tier) return

  const minLower = tierIndex === 0 ? 0 : (tiers[tierIndex - 1]?.upperBound ?? 0)
  tier.lowerBound = Math.max(value, minLower)
  if (tier.lowerBound >= tier.upperBound) tier.upperBound = tier.lowerBound + 1
  cascadeTierBounds(tiers, tierIndex + 1)
}

function applyUpperBoundUpdate(tiers: BOTierOfferConfig[], tierIndex: number, value: number): void {
  const tier = tiers[tierIndex]
  if (!tier) return

  tier.upperBound = Math.max(value, tier.lowerBound + 1)
  cascadeTierBounds(tiers, tierIndex + 1)
}

/**
 * Applies one tier field update and repairs dependent tier bounds.
 */
export function updateTierConfigs(
  tierConfigs: BOTierOfferConfig[],
  tierIndex: number,
  field: keyof BOTierOfferConfig,
  value: BOTierOfferConfig[keyof BOTierOfferConfig],
): BOTierOfferConfig[] | null {
  const tiers = tierConfigs.map((tc) => ({ ...tc }))
  const current = tiers[tierIndex]
  if (!current) return null

  tiers[tierIndex] = { ...current, [field]: value }
  if (field === 'lowerBound' && typeof value === 'number') applyLowerBoundUpdate(tiers, tierIndex, value)
  if (field === 'upperBound' && typeof value === 'number') applyUpperBoundUpdate(tiers, tierIndex, value)

  return tiers
}

/**
 * Builds a new tier starting at the previous tier upper bound.
 */
export function createNextTierConfig(tiers: BOTierOfferConfig[]): BOTierOfferConfig {
  const lastUpper = tiers.length > 0 ? (tiers[tiers.length - 1]?.upperBound ?? 0) : 0

  return {
    lowerBound: lastUpper,
    upperBound: lastUpper + 10,
    linkedOfferTemplateCode: instantOfferTemplateOptions[0]?.code ?? '',
    title: '',
    tagline: '',
    ttlSeconds: 30,
  }
}

function validateCampaignBasics(formData: BOInstantOfferCampaign): string[] {
  const errors: string[] = []

  if (!formData.name.trim()) errors.push('Name is required')
  if (!formData.startDate) errors.push('Start date is required')
  if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
    errors.push('Start date must be before end date')
  }

  return errors
}

function validateValidityWindow(formData: BOInstantOfferCampaign): string[] {
  const vw = formData.settings.validityWindowHours
  if (Number.isFinite(vw) && vw >= VALIDITY_WINDOW_MIN_HOURS && vw <= VALIDITY_WINDOW_MAX_HOURS) return []

  return [
    `Validity window must be between ${String(VALIDITY_WINDOW_MIN_HOURS)} and ${String(VALIDITY_WINDOW_MAX_HOURS)} hours`,
  ]
}

function getTierConfigError(
  tier: BOTierOfferConfig,
  previous: BOTierOfferConfig | undefined,
  tierIndex: number,
): string | null {
  if (tier.lowerBound >= tier.upperBound)
    return `Tier ${String(tierIndex + 1)}: lower bound must be less than upper bound`
  if (!tier.title.trim()) return `Tier ${String(tierIndex + 1)}: title is required`
  if (tier.title.length > 32) return `Tier ${String(tierIndex + 1)}: title must be 32 characters or fewer`
  if (!tier.tagline.trim()) return `Tier ${String(tierIndex + 1)}: tagline is required`
  if (tier.tagline.length > 32) return `Tier ${String(tierIndex + 1)}: tagline must be 32 characters or fewer`
  if (tierIndex > 0 && previous && tier.lowerBound < previous.upperBound) {
    return `Tier ${String(tierIndex + 1)}: lower bound must be >= tier ${String(tierIndex)} upper bound`
  }
  if (tierIndex > 0 && previous && tier.upperBound <= previous.upperBound) {
    return `Tier ${String(tierIndex + 1)} upper bound must be greater than tier ${String(tierIndex)}`
  }
  return null
}

function validateTierBoundsAndLabels(tiers: BOTierOfferConfig[]): string[] {
  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i]
    if (!tier) continue

    const error = getTierConfigError(tier, tiers[i - 1], i)
    if (error) return [error]
  }

  return []
}

function validateLinkedOfferTemplates(tiers: BOTierOfferConfig[]): string[] {
  const validCodes = new Set(instantOfferTemplateOptions.map((t) => t.code))

  return tiers.flatMap((tier, index) =>
    validCodes.has(tier.linkedOfferTemplateCode)
      ? []
      : [`Tier ${String(index + 1)}: linked offer template is inactive, missing, or not a REWARD type`],
  )
}

/**
 * Validates campaign fields and tier configuration in display order.
 */
export function validateCampaign(formData: BOInstantOfferCampaign): string[] {
  return [
    ...validateCampaignBasics(formData),
    ...validateValidityWindow(formData),
    ...validateTierBoundsAndLabels(formData.tierConfigs),
    ...validateLinkedOfferTemplates(formData.tierConfigs),
  ]
}

interface InstantOfferEditorActionsParams {
  formData: BOInstantOfferCampaign
  setFormData: Dispatch<SetStateAction<BOInstantOfferCampaign>>
  onBack: () => void
}

function useInstantOfferEditorActions({ formData, setFormData, onBack }: InstantOfferEditorActionsParams) {
  const updateField = useCallback(
    <K extends keyof BOInstantOfferCampaign>(field: K, value: BOInstantOfferCampaign[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }))
    },
    [setFormData],
  )

  const updateSettings = useCallback(
    <K extends keyof BOInstantOfferCampaign['settings']>(field: K, value: BOInstantOfferCampaign['settings'][K]) => {
      setFormData((prev) => ({ ...prev, settings: { ...prev.settings, [field]: value } }))
    },
    [setFormData],
  )

  const updateTierConfig = useCallback(
    (tierIndex: number, field: keyof BOTierOfferConfig, value: BOTierOfferConfig[keyof BOTierOfferConfig]) => {
      setFormData((prev) => {
        const tierConfigs = updateTierConfigs(prev.tierConfigs, tierIndex, field, value)
        return tierConfigs ? { ...prev, tierConfigs } : prev
      })
    },
    [setFormData],
  )

  const addTierConfig = useCallback(() => {
    setFormData((prev) => ({ ...prev, tierConfigs: [...prev.tierConfigs, createNextTierConfig(prev.tierConfigs)] }))
  }, [setFormData])

  const removeTierConfig = useCallback(
    (tierIndex: number) => {
      setFormData((prev) => ({ ...prev, tierConfigs: prev.tierConfigs.filter((_, i) => i !== tierIndex) }))
    },
    [setFormData],
  )

  const toggleActive = useCallback(() => {
    setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
  }, [setFormData])

  const handleSave = useCallback(() => {
    // Real backend generates the code as a Java UUID on first save.
    // In the mock, we simulate that here so the admin sees a code afterwards.
    const codeOnSave = formData.code || generateMockUuid()
    const saved = { ...formData, code: codeOnSave, modifiedAt: new Date().toISOString() }
    logger.warn('Saving instant offer campaign:', saved)
    alert(`Instant offer campaign saved (mock).\nCode: ${codeOnSave}`)
    onBack()
  }, [formData, onBack])

  return { updateField, updateSettings, updateTierConfig, addTierConfig, removeTierConfig, toggleActive, handleSave }
}

/**
 * Provides the use Instant Offer Editor State store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export function useInstantOfferEditorState({ campaignId, onBack }: UseInstantOfferEditorStateParams) {
  const isEditMode = campaignId !== null
  const initialData = useMemo(() => getInitialCampaign(campaignId, isEditMode), [campaignId, isEditMode])
  const [formData, setFormData] = useState(initialData)
  const validationErrors = useMemo(() => validateCampaign(formData), [formData])
  const isValid = validationErrors.length === 0
  const actions = useInstantOfferEditorActions({ formData, setFormData, onBack })

  return {
    isEditMode,
    formData,
    isValid,
    validationErrors,
    ...actions,
  }
}

export const VALIDITY_WINDOW_LIMITS = {
  min: VALIDITY_WINDOW_MIN_HOURS,
  max: VALIDITY_WINDOW_MAX_HOURS,
}
