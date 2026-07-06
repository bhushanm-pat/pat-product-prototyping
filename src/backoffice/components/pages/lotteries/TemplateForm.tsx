import React, { useMemo, useState } from 'react'
import { lotteries, lotteryTemplates, lotteryThemes, isLotteryLocked } from '@/backoffice/data'
import type { TemplateFormData, FormTab } from './templateFormHelpers'
import {
  getGoldenTicketMultiplierOptions,
  getLockedLotterySummary,
  getLotteryThemeOptions,
  shouldShowActiveLotteryWarning,
  validateTemplateFormData,
} from './templateFormHelpers'
import { TicketEventsTabPanel } from './TicketEventsTabPanel'
import { PlacementsTabPanel } from './PlacementsTabPanel'
import { BasicScheduleTabPanel } from './template-form/BasicScheduleTabPanel'
import { StatusTabPanel } from './template-form/StatusTabPanel'
import { TemplateFormChrome } from './template-form/TemplateFormChrome'
import { TemplateFormHeader } from './template-form/TemplateFormHeader'
import { TemplateFormWarnings } from './template-form/TemplateFormWarnings'
import { TicketsRewardsTabPanel } from './template-form/TicketsRewardsTabPanel'
import type { TemplateFormFieldUpdater } from './template-form/templateFormPanelModel'

// ============================================================================
// Template Form Component (Stories 2-3)
// ============================================================================

export interface TemplateFormProps {
  formData: TemplateFormData
  setFormData: React.Dispatch<React.SetStateAction<TemplateFormData>>
  onBack: () => void
  onSave: () => void
  isEdit: boolean
}

/**
 * Renders the Template Form mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TemplateForm: React.FC<TemplateFormProps> = ({ formData, setFormData, onBack, onSave, isEdit }) => {
  const [activeTab, setActiveTab] = useState<FormTab>('basic')

  // Check if template is locked (Story 13: Template Locking)
  const existingTemplate =
    isEdit && formData.id != null ? (lotteryTemplates.find((t) => t.id === formData.id) ?? null) : null
  const isLocked = existingTemplate ? isLotteryLocked(existingTemplate) : false

  const themeOptions = useMemo(() => getLotteryThemeOptions(lotteryThemes), [])

  const typeOptions = [
    { value: 'one_time', label: 'One-time' },
    { value: 'repeating', label: 'Repeating' },
  ]

  const multiplierOptions = getGoldenTicketMultiplierOptions()

  const updateField: TemplateFormFieldUpdater = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  // Note: Per PRD Story 3, status is shown via action buttons, not form fields
  const existingLottery = isEdit && formData.id != null ? (lotteries.find((l) => l.id === formData.id) ?? null) : null
  const isActiveLotteryWarning = shouldShowActiveLotteryWarning(existingLottery ?? null, isLocked)

  const handleValidatedSave = () => {
    const errors = validateTemplateFormData(formData, isEdit, lotteryTemplates)
    if (errors.length > 0) {
      alert(errors.join('\n'))
      return
    }
    onSave()
  }

  const lockedSummary = useMemo(() => getLockedLotterySummary(existingTemplate ?? null), [existingTemplate])

  return (
    <div className='flex flex-col gap-6'>
      <TemplateFormHeader displayName={formData.displayName} isEdit={isEdit} onBack={onBack} />
      <TemplateFormWarnings
        isActiveLotteryWarning={isActiveLotteryWarning}
        isLocked={isLocked}
        lockedSummary={lockedSummary}
      />

      <TemplateFormChrome
        activeTab={activeTab}
        isEdit={isEdit}
        onBack={onBack}
        onSave={handleValidatedSave}
        onTabChange={setActiveTab}
      >
        <BasicScheduleTabPanel
          activeTab={activeTab}
          formData={formData}
          isEdit={isEdit}
          isLocked={isLocked}
          themeOptions={themeOptions}
          typeOptions={typeOptions}
          updateField={updateField}
        />

        <TicketsRewardsTabPanel
          activeTab={activeTab}
          formData={formData}
          multiplierOptions={multiplierOptions}
          updateField={updateField}
        />

        {/* Ticket Earning Events Tab (Story 5) */}
        <TicketEventsTabPanel activeTab={activeTab} formData={formData} setFormData={setFormData} isLocked={isLocked} />

        {/* Placements Tab (Story 16) */}
        <PlacementsTabPanel activeTab={activeTab} formData={formData} setFormData={setFormData} />

        <StatusTabPanel activeTab={activeTab} existingLottery={existingLottery} />
      </TemplateFormChrome>
    </div>
  )
}
