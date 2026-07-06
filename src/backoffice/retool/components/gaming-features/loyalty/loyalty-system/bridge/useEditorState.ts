/**
 * Editor-state bundle for the LoyaltySystemEditor. Wires the entity, load and
 * save state machines, Retool event-shell,  and every
 * ConfirmDialog controller the UI needs. Mirrors the Questline / Chain Offer
 * pattern so every editor shares the same 2026 state contract.
 */

import {
  useConfirmDialog,
  useEditableEntity,
  useRetoolCopyBridge,
  useRetoolLoadState,
  useRetoolSaveState,
  useRetoolShell,
  toRetoolSerializableObject,
  type ConfirmDialogController,
  type EditableEntity,
  type LoadStatus,
  type RetoolCopyBridge,
  type RetoolShell,
  type SaveState,
} from '@/backoffice/retool/shared/retool'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { Retool } from '@tryretool/custom-component-support'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { buildPayload } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/helpers'
import {
  useRetoolFlags,
  useRetoolFormOutputs,
  useRetoolInputs,
  type RetoolFlags,
  type RetoolInputs,
} from './retoolBridge'
import {
  EMPTY_SYSTEM,
  type LoyaltyLevelType,
  type LoyaltySystem,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import {
  hasErrors,
  validateSystem,
  type SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** State handed to the editor body + chrome. */
export interface LoyaltyEditorState {
  entity: EditableEntity<LoyaltySystem>
  errors: SystemErrors
  inputs: RetoolInputs
  flags: RetoolFlags
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<LoyaltySystem>
  leaveDialog: ConfirmDialogController
  typeChangeDialog: ConfirmDialogController
  deactivateDialog: ConfirmDialogController
  importReplaceDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
  onSave: () => void
  onTypeChange: (next: LoyaltyLevelType) => void
}

/** Assemble every piece of editor state — called once by the editor root. */
export function useEditorState(): LoyaltyEditorState {
  const inputs = useRetoolInputs()
  const flags = useRetoolFlags()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useLoyaltyEntity(inputs, flags, outs)

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const typeChangeDialog = useConfirmDialog('loyalty-type-change-dialog')
  const deactivateDialog = useConfirmDialog('loyalty-deactivate-dialog')
  const importReplaceDialog = useConfirmDialog('loyalty-import-replace-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this loyalty system? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<LoyaltySystem>({
    raw: inputs.loadedSystem,
    isLoading: inputs.systemLoading,
    error: inputs.systemError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateSystem(entity.value), [entity.value])

  useCatalogPrefetch(inputs, entity.value.events)
  const onTypeChange = useTypeChange(entity, typeChangeDialog)
  const onSave = useSaveHandler(entity.value, shell.save, deactivateDialog)

  return {
    entity,
    errors,
    inputs,
    flags,
    save,
    shell,
    status,
    leaveDialog,
    typeChangeDialog,
    deactivateDialog,
    importReplaceDialog,
    copyBridge,
    onRetryLoad,
    onSave,
    onTypeChange,
  }
}

/** Build the editable entity. Kept separate so the main hook stays small. */
function useLoyaltyEntity(
  inputs: RetoolInputs,
  flags: RetoolFlags,
  outs: ReturnType<typeof useRetoolFormOutputs>,
): ReturnType<typeof useEditableEntity<LoyaltySystem, RetoolNS.SerializableObject>> {
  const emptySystem = useMemo<LoyaltySystem>(
    () => ({
      ...EMPTY_SYSTEM,
      type: flags.timeBoxedEnabled ? 'time_boxed' : 'named',
      xpFirstGoal: 1,
      xpEveryNextGoal: 0,
    }),
    [flags.timeBoxedEnabled],
  )

  return useEditableEntity<LoyaltySystem, RetoolNS.SerializableObject>({
    loaded: inputs.loadedSystem,
    empty: emptySystem,
    keyOf: useCallback((s: LoyaltySystem) => s.code, []),
    validate: useCallback((s: LoyaltySystem) => !hasErrors(validateSystem(s)), []),
    buildPayload: useCallback((s: LoyaltySystem) => toRetoolSerializableObject(buildPayload(s)), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}

/** Fire catalog fetches on mount and game catalogs lazily. */
function useCatalogPrefetch(inputs: RetoolInputs, events: LoyaltySystem['events']): void {
  useEffect(() => {
    inputs.placementTemplates.ensure()
  }, [inputs.placementTemplates])

  const needsGameCatalogs = useMemo(() => events.some((e) => e.type !== 'purchase_trigger'), [events])
  useEffect(() => {
    if (!needsGameCatalogs) return
    inputs.gameSuppliers.ensure()
    inputs.gameTypes.ensure()
  }, [needsGameCatalogs, inputs.gameSuppliers, inputs.gameTypes])
}

/** When the user changes level_type on a system with levels, confirm. */
function useTypeChange(
  entity: EditableEntity<LoyaltySystem>,
  dialog: ConfirmDialogController,
): (next: LoyaltyLevelType) => void {
  return useCallback(
    (next: LoyaltyLevelType): void => {
      if (next === entity.value.type) return
      if (entity.value.levels.length === 0) {
        entity.patch({ type: next, levels: [] })
        return
      }
      void dialog
        .ask({
          title: 'Change level type?',
          message: 'Changing the system type will clear all configured levels. This cannot be undone.',
          confirmLabel: 'Clear levels and change type',
          cancelLabel: 'Keep current type',
          tone: 'danger',
        })
        .then((ok) => {
          if (ok) entity.patch({ type: next, levels: [] })
        })
    },
    [entity, dialog],
  )
}

/**
 * Save click handler. Mirrors prod validateAndSaveLoyaltySystem.js — shows a
 * confirm when the user saves a change that deactivates a locked + non-test
 * system that might still have active users attached to it.
 */
function useSaveHandler(value: LoyaltySystem, fireSave: () => void, dialog: ConfirmDialogController): () => void {
  return useCallback((): void => {
    const needsConfirm = value.locked && !value.active && !value.testOnly
    if (!needsConfirm) {
      fireSave()
      return
    }
    void dialog
      .ask({
        title: 'Deactivate loyalty system?',
        message: 'This system is locked and live. Deactivating will prevent new users from earning XP. Continue?',
        confirmLabel: 'Deactivate and save',
        cancelLabel: 'Keep active',
        tone: 'danger',
      })
      .then((ok) => {
        if (ok) fireSave()
      })
  }, [value, fireSave, dialog])
}
