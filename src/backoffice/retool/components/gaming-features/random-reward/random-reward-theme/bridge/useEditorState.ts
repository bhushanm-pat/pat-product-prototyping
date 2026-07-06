/**
 * Editor state hook for the RandomRewardThemeEditor. Wraps together the
 * Retool load/save state, the editable entity, the dirty-aware shell, the
 * mystery-chest clone flow, and the name → featureKey auto-gen. Splitting
 * this out keeps the top-level editor body comfortably under
 * `max-lines-per-function`.
 */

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
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { useCallback, useMemo, useRef } from 'react'
import {
  activeBranch,
  type ThemeBranchKind,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/branch'
import {
  buildCurrentClonePatch,
  kebabizeFeatureKey,
  switchBranchPatch,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/helpers'
import { useRetoolFormOutputs, useRetoolInputs, type RetoolInputs } from './retoolBridge'
import {
  buildSavePayload,
  EMPTY_THEME,
  type RandomRewardTheme,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import type { ThemeErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/validation'
import {
  hasThemeErrors,
  validateTheme,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/validation'

/** Clone surface exposed to the editor body. */
export interface CloneController {
  canApply: boolean
  reason: string
  onApply: () => void
}

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<RandomRewardTheme>
  errors: ThemeErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<RandomRewardTheme>
  branch: ThemeBranchKind
  clone: CloneController
  leaveDialog: ConfirmDialogController
  overwriteDialog: ConfirmDialogController
  onMiniGameChange: (key: string) => void
  onNameChange: (name: string) => void
  onRetryLoad: () => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useEditableEntity<RandomRewardTheme, RetoolNS.SerializableObject>({
    loaded: inputs.loadedTheme,
    empty: EMPTY_THEME,
    keyOf: (t) => t.code,
    validate: (t) => !hasThemeErrors(validateTheme(t, inputs.miniGames.data)),
    buildPayload: (t) => toRetoolSerializableObject(buildSavePayload(t)),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const overwriteDialog = useConfirmDialog('clone-overwrite-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this theme? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<RandomRewardTheme>({
    raw: inputs.loadedTheme,
    isLoading: inputs.themeLoading,
    error: inputs.themeError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(
    () => validateTheme(entity.value, inputs.miniGames.data),
    [entity.value, inputs.miniGames.data],
  )

  const branch = useMemo(() => activeBranch(entity.value, inputs.miniGames.data), [entity.value, inputs.miniGames.data])

  const onMiniGameChange = useCallback(
    (key: string) => entity.patch(switchBranchPatch(entity.value, key, inputs.miniGames.data)),
    [entity, inputs.miniGames.data],
  )
  const onNameChange = useCallback(
    (name: string) => {
      if (!entity.isEdit) {
        entity.patch({ name, featureKey: kebabizeFeatureKey(name) })
        return
      }
      entity.patch({ name })
    },
    [entity],
  )

  const clone = useCloneController(entity, overwriteDialog.ask)

  return {
    entity,
    errors,
    inputs,
    save,
    shell,
    status,
    branch,
    clone,
    leaveDialog,
    overwriteDialog,
    onMiniGameChange,
    onNameChange,
    onRetryLoad,
  }
}

/** Build the prod-style clone-current-theme controller. */
function useCloneController(
  entity: EditableEntity<RandomRewardTheme>,
  askOverwrite: ConfirmDialogController['ask'],
): CloneController {
  const canApply =
    entity.value.name.trim().length > 0 &&
    entity.value.featureKey.trim().length > 0 &&
    entity.value.miniGameTypeFeatureKey.trim().length > 0
  const reason = canApply
    ? 'Creates a new unsaved copy of the current form.'
    : 'Enter a theme name, feature key, and mini-game first.'
  const onApply = useCallback(() => {
    if (!canApply) return
    void askOverwrite({
      title: 'Clone current theme?',
      message:
        'This turns the current form into a new unsaved copy by clearing its saved id and appending Copy / -copy to the name and feature key.',
      confirmLabel: 'Clone theme',
      cancelLabel: 'Keep editing',
      tone: 'warning',
    }).then((ok) => {
      if (ok) entity.patch(buildCurrentClonePatch(entity.value))
    })
  }, [askOverwrite, canApply, entity])
  return { canApply, reason, onApply }
}
