/**
 * Chain Offer Themes View
 *
 * Coordinates between ThemesListView (table) and ThemeForm (editor).
 * Follows the lottery ThemesView pattern.
 */

import React, { useState, useCallback } from 'react'
import type { ChainOfferFigmaTheme } from '@/backoffice/data/offers/chainOfferThemeTypes'
import { getEmptyThemeFormData, themeToFormData } from './chainOfferThemeFormHelpers'
import type { ChainOfferThemeFormData } from './chainOfferThemeFormHelpers'
import { ChainOfferThemesListView } from './ChainOfferThemesListView'
import { ChainOfferThemeForm } from './ChainOfferThemeForm'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import {
  getTranslation as getCoThemeTranslation,
  getTranslationState as getCoThemeTranslationState,
  saveTranslation as saveCoThemeTranslation,
} from '@/backoffice/data/offers/coThemeTranslationMockData'

type ViewMode = 'list' | 'form'

/**
 * Renders the Chain Offer Themes View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferThemesView: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [formData, setFormData] = useState<ChainOfferThemeFormData>(() => getEmptyThemeFormData())

  const handleAdd = useCallback(() => {
    setFormData(getEmptyThemeFormData())
    setViewMode('form')
  }, [])

  const handleEdit = useCallback((theme: ChainOfferFigmaTheme) => {
    setFormData(themeToFormData(theme))
    setViewMode('form')
  }, [])

  const handleBack = useCallback(() => {
    setViewMode('list')
    setFormData(getEmptyThemeFormData())
  }, [])

  const handleSave = useCallback(() => {
    setViewMode('list')
    setFormData(getEmptyThemeFormData())
  }, [])

  if (viewMode === 'form') {
    const themeId = formData.id
    const translationAdapter: TranslationAdapter | null =
      themeId !== null
        ? {
            entityKey: String(themeId),
            getTranslation: (lang) => getCoThemeTranslation(themeId, lang),
            getTranslationState: (lang) => getCoThemeTranslationState(themeId, lang),
            saveTranslation: (lang, entries, action, translationKey) => {
              saveCoThemeTranslation(themeId, lang, entries, action, translationKey)
            },
          }
        : null

    return (
      <div data-testid='theme-manager-form-view'>
        <ChainOfferThemeForm
          formData={formData}
          setFormData={setFormData}
          onBack={handleBack}
          onSave={handleSave}
          isEdit={formData.id !== null}
          translationAdapter={translationAdapter}
        />
      </div>
    )
  }

  return <ChainOfferThemesListView onEditTheme={handleEdit} onAddTheme={handleAdd} />
}
