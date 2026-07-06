/**
 * Lottery Themes Management View
 * PRD Stories 13-14: Theme management with 40+ configurable URL fields
 *
 * Coordinates between ThemesListView (table) and ThemeForm (editor)
 */

import React, { useState, useCallback } from 'react'
import type { LotteryTheme } from '@/backoffice/data/games/lotteryTypes'
import type { ThemesFilters } from './themeFormHelpers'
import { getEmptyThemeFormData, themeToFormData } from './themeFormHelpers'
import type { ThemeFormData } from './themeFormHelpers'
import { ThemesListView } from './ThemesListView'
import { ThemeForm } from './ThemeForm'

type ThemesViewMode = 'list' | 'form'

/**
 * Renders the Themes View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ThemesView: React.FC = () => {
  const [viewMode, setViewMode] = useState<ThemesViewMode>('list')
  const [formData, setFormData] = useState<ThemeFormData>(() => getEmptyThemeFormData())
  const [filters, setFilters] = useState<ThemesFilters>({
    searchName: '',
  })

  const handleAdd = useCallback(() => {
    setFormData(getEmptyThemeFormData())
    setViewMode('form')
  }, [])

  const handleEdit = useCallback((theme: LotteryTheme) => {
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
    return (
      <ThemeForm
        formData={formData}
        setFormData={setFormData}
        onBack={handleBack}
        onSave={handleSave}
        isEdit={formData.id !== null}
      />
    )
  }

  return <ThemesListView filters={filters} setFilters={setFilters} onEditTheme={handleEdit} onAddTheme={handleAdd} />
}
