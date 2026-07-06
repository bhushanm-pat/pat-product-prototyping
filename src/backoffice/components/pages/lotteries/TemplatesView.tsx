import React, { useState, useCallback } from 'react'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { lotteries } from '@/backoffice/data'
import { TemplateForm } from './TemplateForm'
import { LotteryDetailView } from './LotteryDetailView'
import { TemplatesListView } from './TemplatesListView'
import type { TemplatesViewMode, TemplateFormData, LotteryTemplate, TemplatesFilters } from './templateFormHelpers'
import { getEmptyTemplateFormData, templateToFormData, createDuplicateFormData } from './templateFormHelpers'

/**
 * Renders the Templates View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TemplatesView: React.FC = () => {
  const setActiveView = useBoNavigationStore((state) => state.setActiveView)
  const [viewMode, setViewMode] = useState<TemplatesViewMode>('list')
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null)
  const [formData, setFormData] = useState<TemplateFormData>(() => getEmptyTemplateFormData())
  const [filters, setFilters] = useState<TemplatesFilters>({
    searchTerm: '',
    type: '',
    status: '',
  })

  const handleAdd = useCallback(() => {
    setFormData(getEmptyTemplateFormData())
    setViewMode('form')
  }, [])

  const handleEdit = useCallback((template: LotteryTemplate) => {
    setFormData(templateToFormData(template))
    setViewMode('form')
  }, [])

  const handleDuplicate = useCallback((template: LotteryTemplate) => {
    setFormData(createDuplicateFormData(template))
    setViewMode('form')
  }, [])

  const handleViewTemplate = useCallback((templateId: number) => {
    setSelectedTemplateId(templateId)
    setViewMode('detail')
  }, [])

  const handleBack = useCallback(() => {
    setViewMode('list')
    setSelectedTemplateId(null)
    setFormData(getEmptyTemplateFormData())
  }, [])

  const handleSave = useCallback(() => {
    setViewMode('list')
    setFormData(getEmptyTemplateFormData())
  }, [])

  const handleViewDraws = useCallback(() => {
    setActiveView('LotteryDrawsView')
  }, [setActiveView])

  if (viewMode === 'form') {
    return (
      <TemplateForm
        formData={formData}
        setFormData={setFormData}
        onBack={handleBack}
        onSave={handleSave}
        isEdit={formData.id !== null}
      />
    )
  }

  if (viewMode === 'detail' && selectedTemplateId != null) {
    const lottery = lotteries.find((l) => l.id === selectedTemplateId)
    if (lottery) {
      return (
        <LotteryDetailView
          lottery={lottery}
          onBack={handleBack}
          onEdit={() => {
            handleEdit(lottery)
          }}
          onDuplicate={() => {
            handleDuplicate(lottery)
          }}
          onViewDraws={handleViewDraws}
        />
      )
    }
  }

  return (
    <TemplatesListView
      filters={filters}
      setFilters={setFilters}
      onViewTemplate={handleViewTemplate}
      onEditTemplate={handleEdit}
      onDuplicateTemplate={handleDuplicate}
      onAddTemplate={handleAdd}
    />
  )
}
