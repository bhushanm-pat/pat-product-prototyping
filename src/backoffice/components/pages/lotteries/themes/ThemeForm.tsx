/**
 * Lottery Theme Form
 * Form shell with header, error display, and tab navigation
 * Tab panel content is rendered by ThemeFormPanels
 */

import React, { useState, useCallback } from 'react'
import { Button } from '@/backoffice/components/ui'
import { Tabs } from '@/backoffice/retool/shared/ui'
import { FormErrorSummary } from '@/backoffice/components/pages/shared/FormErrorSummary'
import type { ThemeFormData, ThemeFormProps } from './themeFormHelpers'
import {
  STANDARD_FILENAME_FIELDS,
  THEME_TABS,
  autoFillThemeAssetUrls,
  isValidJson,
  isValidUrl,
} from './themeFormHelpers'
import { ThemeFormPanels } from './ThemeFormPanels'

/**
 * Renders the Theme Form mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ThemeForm: React.FC<ThemeFormProps> = ({ formData, setFormData, onBack, onSave, isEdit }) => {
  const [activeTab, setActiveTab] = useState('basic')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const updateField = <K extends keyof ThemeFormData>(key: K, value: ThemeFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    // Clear error when field is updated
    if (errors[key]) {
      setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)))
    }
  }

  /** Auto-fill all URL fields from base URL */
  const handleAutoFill = useCallback(() => {
    if (!formData.baseUrl.trim()) return

    setFormData(autoFillThemeAssetUrls)
  }, [formData.baseUrl, setFormData])

  /** Validate form before save */
  const handleSave = useCallback(() => {
    const newErrors: Record<string, string> = {}

    // Check required name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required.'
    }

    // Check JSON format
    if (formData.positionsJson.trim() && !isValidJson(formData.positionsJson)) {
      newErrors.positionsJson = 'Invalid JSON format. Please check the positions field.'
    }

    // Check all URL fields are filled and valid format
    for (const field of STANDARD_FILENAME_FIELDS) {
      const value = formData[field]
      if (!value.trim()) {
        newErrors[field] = `${field.replace(/Url$/, '')} URL is required.`
      } else if (!isValidUrl(value)) {
        newErrors[field] = 'Please enter a valid URL'
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSave()
  }, [formData, onSave])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center gap-4'>
        <Button
          data-testid='theme-form-back'
          variant='ghost'
          onClick={onBack}
          className='text-bo-text-secondary hover:text-bo-text-primary text-sm font-medium'
        >
          ← Back to Themes
        </Button>
        <h2 className='text-xl font-semibold text-bo-text-primary'>
          {isEdit ? `Edit Theme: ${formData.name}` : 'Create New Theme'}
        </h2>
      </div>

      <FormErrorSummary errors={errors} />

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
        <div className='flex items-center justify-between px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
          <span className='text-sm font-medium text-bo-primary'>{isEdit ? 'Edit Details' : 'New Theme'}</span>
          <div className='flex items-center gap-2'>
            <Button data-testid='theme-form-back-2' variant='secondary' onClick={onBack}>
              Cancel
            </Button>
            <Button data-testid='theme-form-save' variant='success' onClick={handleSave}>
              {isEdit ? 'Save Changes' : 'Create Theme'}
            </Button>
          </div>
        </div>

        <div className='p-4 border-b border-bo-border-default'>
          <Tabs tabs={THEME_TABS} value={activeTab} onChange={setActiveTab} data-testid='theme-form-tabs' />
        </div>

        <ThemeFormPanels
          activeTab={activeTab}
          formData={formData}
          updateField={updateField}
          errors={errors}
          onAutoFill={handleAutoFill}
        />
      </div>
    </div>
  )
}
