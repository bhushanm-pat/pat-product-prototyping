/**
 * ScenariosSection Component
 *
 * Section for managing app state scenarios. Allows users to:
 * - Save current state as a new scenario
 * - Load, rename, and delete scenarios
 * - Import/export scenarios to JSON files
 */

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Section } from './Section'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { InputModal } from '../ui/forms/InputModal'
import { ConfirmModal } from '../ui/feedback/ConfirmModal'
import { Banner } from '../ui/feedback/Banner'
import { EmptyState } from '../ui/feedback/EmptyState'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useSuggestedScenarioName } from '@/demo-ui/hooks/useSuggestedScenarioName'
import { getVisibleScenarioRows } from '@/demo-ui/lib/scenarioOrdering'
import { createScenarioVariantDescription, createScenarioVariantName } from '@/demo-ui/lib/scenarioNames'
import { scenarioMatchesSearch } from '@/demo-ui/lib/scenarioSearch'
import { m as MotionEl } from 'motion/react'
import { ScenarioItem } from './scenarios/ScenarioItem'
import { ScenarioStarterTours } from './scenarios/ScenarioStarterTours'
import { ScenarioCopyViewLinkButton } from './scenarios/ScenarioCopyViewLinkButton'
import { ScenarioSearchControls, ScenarioSearchEmpty } from './scenarios/ScenarioSearchControls'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

type ImportStatus = { message: string; variant: 'danger' | 'info' | 'success' }
const IMPORT_STATUS_RESET_MS = 3000

/**
 * ScenariosSection Component
 *
 * Main section for managing scenarios in the demo UI.
 */
export const ScenariosSection: React.FC = () => {
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [importStatus, setImportStatus] = useState<ImportStatus | null>(null)
  const [scenarioSearchQuery, setScenarioSearchQuery] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importRequestRef = useRef(0)
  const suggestedScenarioName = useSuggestedScenarioName()
  const { clearTimeouts: clearImportStatusTimeouts, scheduleTimeout: scheduleImportStatusTimeout } =
    useTimeoutRegistry()

  const clearImportStatusAfterDelay = useCallback(() => {
    clearImportStatusTimeouts()
    scheduleImportStatusTimeout(() => {
      setImportStatus(null)
    }, IMPORT_STATUS_RESET_MS)
  }, [clearImportStatusTimeouts, scheduleImportStatusTimeout])

  // Cleanup import status timeout on unmount
  useEffect(() => {
    return () => {
      importRequestRef.current += 1
      clearImportStatusTimeouts()
    }
  }, [clearImportStatusTimeouts])

  // Store subscriptions
  const {
    scenarios,
    activeScenarioId,
    saveScenario,
    loadScenario,
    deleteScenario,
    renameScenario,
    duplicateScenario,
    exportToFile,
    importFromFile,
  } = useScenarioStore(
    useShallow((state) => ({
      scenarios: state.scenarios,
      activeScenarioId: state.activeScenarioId,
      saveScenario: state.saveScenario,
      loadScenario: state.loadScenario,
      deleteScenario: state.deleteScenario,
      renameScenario: state.renameScenario,
      duplicateScenario: state.duplicateScenario,
      exportToFile: state.exportToFile,
      importFromFile: state.importFromFile,
    })),
  )

  // Find scenario to delete for confirm modal message
  const scenarioToDelete = deleteConfirmId ? scenarios.find((s) => s.id === deleteConfirmId) : null
  const activeScenario = activeScenarioId ? scenarios.find((scenario) => scenario.id === activeScenarioId) : null
  const visibleScenarios = getVisibleScenarioRows(scenarios, activeScenarioId)
  const filteredScenarios = visibleScenarios.filter((scenario) =>
    scenarioMatchesSearch(scenario, activeScenarioId === scenario.id, scenarioSearchQuery),
  )

  useEffect(() => {
    if (activeScenarioId && !scenarios.some((scenario) => scenario.id === activeScenarioId)) {
      useScenarioStore.setState({ activeScenarioId: null })
    }
  }, [activeScenarioId, scenarios])

  // Handlers
  const handleSave = useCallback(
    (name: string) => {
      saveScenario(name)
      setShowSaveModal(false)
    },
    [saveScenario],
  )

  const handleSaveActiveVariant = useCallback(() => {
    if (activeScenario === null || activeScenario === undefined) return

    saveScenario(createScenarioVariantName(activeScenario), createScenarioVariantDescription(activeScenario))
  }, [activeScenario, saveScenario])

  const handleLoad = useCallback(
    (id: string) => {
      loadScenario(id)
    },
    [loadScenario],
  )

  const handleDelete = useCallback((id: string) => {
    setDeleteConfirmId(id)
  }, [])

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicateScenario(id)
    },
    [duplicateScenario],
  )

  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirmId) {
      deleteScenario(deleteConfirmId)
      setDeleteConfirmId(null)
    }
  }, [deleteConfirmId, deleteScenario])

  const handleRename = useCallback(
    (id: string, newName: string) => {
      renameScenario(id, newName)
    },
    [renameScenario],
  )

  const handleExport = useCallback(() => {
    exportToFile()
  }, [exportToFile])

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      const requestId = importRequestRef.current + 1
      importRequestRef.current = requestId
      clearImportStatusTimeouts()
      setImportStatus({ message: 'Importing...', variant: 'info' })

      try {
        const result = await importFromFile(file)
        if (importRequestRef.current !== requestId) return

        if (result.imported > 0) {
          const skippedCount = result.errors.length
          setImportStatus({
            message:
              skippedCount > 0
                ? `Imported ${String(result.imported)} scenario${result.imported > 1 ? 's' : ''}; skipped ${String(skippedCount)}`
                : `Imported ${String(result.imported)} scenario${result.imported > 1 ? 's' : ''}`,
            variant: skippedCount > 0 ? 'info' : 'success',
          })
        } else if (result.errors.length > 0) {
          setImportStatus({ message: result.errors[0] ?? 'Import failed', variant: 'danger' })
        } else {
          setImportStatus({ message: 'No scenarios imported', variant: 'info' })
        }

        clearImportStatusAfterDelay()
      } catch (error) {
        if (importRequestRef.current === requestId) {
          const message = error instanceof Error && error.message.trim().length > 0 ? error.message : 'Import failed'
          setImportStatus({ message, variant: 'danger' })
          clearImportStatusAfterDelay()
        }
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    },
    [clearImportStatusAfterDelay, clearImportStatusTimeouts, importFromFile],
  )

  return (
    <>
      <Section title='Setups' defaultOpen data-testid='scenarios-section'>
        <div className='space-y-3'>
          {/* Scenarios list */}
          {scenarios.length > 0 && (
            <div className='space-y-2'>
              <ScenarioSearchControls
                onQueryChange={setScenarioSearchQuery}
                query={scenarioSearchQuery}
                totalCount={scenarios.length}
                visibleCount={filteredScenarios.length}
              />

              {filteredScenarios.length > 0 ? (
                <ul aria-label='Saved setups' className='space-y-1'>
                  {filteredScenarios.map((scenario, index) => (
                    <ScenarioItem
                      key={scenario.id}
                      scenario={scenario}
                      isActive={activeScenarioId === scenario.id}
                      position={index + 1}
                      setSize={filteredScenarios.length}
                      onLoad={() => {
                        handleLoad(scenario.id)
                      }}
                      onDuplicate={() => {
                        handleDuplicate(scenario.id)
                      }}
                      onDelete={() => {
                        handleDelete(scenario.id)
                      }}
                      onRename={(newName) => {
                        handleRename(scenario.id, newName)
                      }}
                    />
                  ))}
                </ul>
              ) : (
                <ScenarioSearchEmpty />
              )}
            </div>
          )}

          {/* Empty state message */}
          {scenarios.length === 0 && (
            <EmptyState
              data-testid='scenario-empty-state'
              description='Save current prototype state to create a reusable demo setup.'
              icon={<Icon name='layers' size={16} />}
              size='sm'
              title='No saved setups yet'
              variant='dashed'
            />
          )}

          {/* Save Current Setup Button */}
          <Button
            variant='secondary'
            size='sm'
            onClick={() => {
              setShowSaveModal(true)
            }}
            className='w-full'
            data-testid='scenario-save-button'
          >
            <Icon name='plus' size={14} />
            Save Current Setup
          </Button>

          {activeScenario ? (
            <Button
              aria-label={`Save variant from active setup ${activeScenario.name}`}
              variant='ghost'
              size='sm'
              onClick={handleSaveActiveVariant}
              className='w-full'
              data-testid='scenario-save-active-variant-button'
            >
              <Icon name='copy' size={14} />
              Save Variant
            </Button>
          ) : null}

          {/* Share + Import/Export Row */}
          <div className='grid grid-cols-2 gap-2'>
            <ScenarioCopyViewLinkButton />
            <Button
              variant='ghost'
              size='sm'
              onClick={handleImportClick}
              className='flex-1 text-[10px]'
              data-testid='scenario-import-button'
            >
              <Icon name='chevron-down' size={12} />
              Import
            </Button>
            <Button
              variant='ghost'
              size='sm'
              onClick={handleExport}
              disabled={scenarios.length === 0}
              className='flex-1 text-[10px]'
              data-testid='scenario-export-button'
            >
              <Icon name='download' size={12} />
              Export
            </Button>
          </div>

          {/* Import Status */}
          {importStatus ? (
            <Banner className='text-xs' data-testid='scenario-import-status' variant={importStatus.variant}>
              {importStatus.message}
            </Banner>
          ) : null}

          {scenarios.length === 0 ? <ScenarioStarterTours /> : null}

          {/* Hidden file input for import */}
          <MotionEl.input
            ref={fileInputRef}
            type='file'
            accept='.json'
            onChange={(e) => {
              void handleFileSelect(e)
            }}
            className='hidden'
            data-testid='scenario-file-input'
          />
        </div>
      </Section>

      {/* Save Modal */}
      <InputModal
        isOpen={showSaveModal}
        onClose={() => {
          setShowSaveModal(false)
        }}
        onConfirm={handleSave}
        title='Save Setup'
        message='Enter a name for this reusable setup'
        initialValue={suggestedScenarioName}
        placeholder={suggestedScenarioName}
        confirmText='Save'
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        onClose={() => {
          setDeleteConfirmId(null)
        }}
        onConfirm={handleConfirmDelete}
        title='Delete Setup'
        message={
          scenarioToDelete
            ? `Are you sure you want to delete "${scenarioToDelete.name}"? This cannot be undone.`
            : 'Are you sure you want to delete this setup?'
        }
        confirmText='Delete'
        isDestructive
      />
    </>
  )
}
