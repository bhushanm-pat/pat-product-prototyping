/**
 * Editor state hook for the JackpotTierEditor. Bundles load/save state,
 * the editable entity, the dirty-aware shell, and the leave-dialog
 * controller. Splitting this out of the editor body keeps the main render
 * function well under the max-lines-per-function lint cap.
 */

import { useCallback, useMemo, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  useConfirmDialog,
  useEditableEntity,
  useRetoolLoadState,
  useRetoolSaveState,
  useRetoolShell,
  toRetoolSerializableObject,
  type ConfirmDialogController,
  type EditableEntity,
  type LoadStatus,
  type RetoolShell,
  type SaveState,
} from '@/backoffice/retool/shared/retool'
import {
  buildTierCreatePayload,
  buildTierUpdatePayload,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/helpers'
import { useRetoolFormOutputs, useRetoolInputs, type RetoolInputs } from './retoolBridge'
import {
  EMPTY_TIER,
  type JackpotTier,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/types'
import {
  hasTierErrors,
  validateTier,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/validation/validation'
import type { TierErrors } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/validation/validation'

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<JackpotTier>
  errors: TierErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<JackpotTier>
  leaveDialog: ConfirmDialogController
  onRetryLoad: () => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })

  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useTierEntity(inputs, outs)
  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this jackpot tier? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<JackpotTier>({
    raw: inputs.loadedTier,
    isLoading: inputs.tierLoading,
    error: inputs.tierError,
    requestedId: inputs.requestedId,
  })

  const errors = useMemo(() => validateTier(entity.value), [entity.value])

  return {
    entity,
    errors,
    inputs,
    save,
    shell,
    status,
    leaveDialog,
    onRetryLoad,
  }
}

/** Build the editable entity — split out so `useEditorState` stays small. */
function useTierEntity(
  inputs: RetoolInputs,
  outs: ReturnType<typeof useRetoolFormOutputs>,
): EditableEntity<JackpotTier> {
  // CREATE-mode prefId comes from the parent screen's
  // `jackpotActivePreferenceId` hidden input. Inject it into the empty
  // template so the wire payload's `prefId` is populated even before the
  // user saves.
  const empty = useMemo<JackpotTier>(
    () => ({ ...EMPTY_TIER, prefId: inputs.activePreferenceId }),
    [inputs.activePreferenceId],
  )
  return useEditableEntity<JackpotTier, RetoolNS.SerializableObject>({
    loaded: inputs.loadedTier,
    empty,
    keyOf: useCallback((t: JackpotTier) => (t.id === null ? '' : String(t.id)), []),
    validate: useCallback((t: JackpotTier) => !hasTierErrors(validateTier(t)), []),
    buildPayload: useCallback(
      (t: JackpotTier) =>
        toRetoolSerializableObject(t.id === null ? buildTierCreatePayload(t) : buildTierUpdatePayload(t)),
      [],
    ),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}
