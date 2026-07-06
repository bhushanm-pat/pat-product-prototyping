/**
 * Editor state hook for the RandomRewardTemplateEditor. Bundles load/save
 * state, the editable entity, the dirty-aware shell, the ConfirmDialog
 * controllers, and the catalog-fetch side effects. Splitting this out of
 * the editor body keeps the main render function well under the
 * max-lines-per-function lint cap.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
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
import { buildPayload } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/helpers'
import { useRetoolFormOutputs, useRetoolInputs, type RetoolInputs } from './retoolBridge'
import {
  EMPTY_TEMPLATE,
  type RandomRewardTemplate,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import {
  buildRandomRewardThemePickerParams,
  type RandomRewardThemeOption,
} from '@/backoffice/retool/shared/pickers/random-reward-theme-picker'
import {
  hasTemplateErrors,
  validateTemplate,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<RandomRewardTemplate>
  errors: TemplateErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<RandomRewardTemplate>
  copyBridge: RetoolCopyBridge
  leaveDialog: ConfirmDialogController
  removeDialog: ConfirmDialogController
  onDuplicate: () => void
  onRemoveInstances: () => void
  onRetryLoad: () => void
  onMiniGameTypeChange: (nextId: number) => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const onDuplicate = Retool.useEventCallback({ name: 'duplicateTemplate' })
  const onRemoveInstancesEvt = Retool.useEventCallback({
    name: 'removeInstances',
  })
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })

  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useTemplateEntity(inputs, outs)
  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const removeDialog = useConfirmDialog('remove-instances-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this random reward template? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<RandomRewardTemplate>({
    raw: inputs.loadedTemplate,
    isLoading: inputs.templateLoading,
    error: inputs.templateError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(
    () => validateTemplate(entity.value, inputs.existingTemplates),
    [entity.value, inputs.existingTemplates],
  )

  useCatalogEnsures(inputs)
  const pendingAutoSelect = useRef<boolean>(false)
  const themeRowsAtRequest = useRef<readonly RandomRewardThemeOption[] | null>(null)
  useThemeAutoSelect(entity, inputs, pendingAutoSelect, themeRowsAtRequest)
  const effectiveInputs = useFreshThemeCatalogInputs(inputs, pendingAutoSelect, themeRowsAtRequest)

  const actions = useEditorActions({
    entity,
    removeDialog,
    instanceCount: inputs.instanceCount,
    onRemoveInstancesEvt,
    pendingAutoSelect,
    themeRowsAtRequest,
    currentThemeRows: inputs.miniGameThemes.rows,
  })

  return {
    entity,
    errors,
    inputs: effectiveInputs,
    save,
    shell,
    status,
    copyBridge,
    leaveDialog,
    removeDialog,
    onDuplicate,
    onRemoveInstances: actions.onRemoveInstances,
    onRetryLoad,
    onMiniGameTypeChange: actions.onMiniGameTypeChange,
  }
}

/** Inputs to the editor-actions hook (entity, shell, dialog, counts). */
interface EditorActionsConfig {
  entity: EditableEntity<RandomRewardTemplate>
  removeDialog: ConfirmDialogController
  instanceCount: number
  onRemoveInstancesEvt: () => void
  pendingAutoSelect: React.MutableRefObject<boolean>
  themeRowsAtRequest: React.MutableRefObject<readonly RandomRewardThemeOption[] | null>
  currentThemeRows: readonly RandomRewardThemeOption[]
}

/** Imperative editor actions exposed to the editor body and footer. */
interface EditorActions {
  onRemoveInstances: () => void
  onMiniGameTypeChange: (nextId: number) => void
}

/** Build remove-instances + mini-game-type-change handlers. (Cancel is
 *  owned by the chrome's default handler — see EditorChromeStateContract.) */
function useEditorActions(cfg: EditorActionsConfig): EditorActions {
  const {
    entity,
    removeDialog,
    instanceCount,
    onRemoveInstancesEvt,
    pendingAutoSelect,
    themeRowsAtRequest,
    currentThemeRows,
  } = cfg

  const onMiniGameTypeChange = useCallback(
    (nextId: number) => {
      const normalizedId = Number.isInteger(nextId) && nextId > 0 ? nextId : null
      pendingAutoSelect.current = normalizedId !== null
      themeRowsAtRequest.current = normalizedId === null ? null : currentThemeRows
      entity.patch({ miniGameTypeId: normalizedId, miniGameThemeId: null })
    },
    [currentThemeRows, entity, pendingAutoSelect, themeRowsAtRequest],
  )
  const onRemoveInstances = useCallback(() => {
    if (!entity.isEdit || instanceCount <= 0) return
    void removeDialog
      .ask({
        title: 'Remove reward instances?',
        message: `Remove all ${String(instanceCount)} reward instance(s) issued from this template? Users will no longer be able to redeem them. This cannot be undone.`,
        confirmLabel: 'Remove instances',
        cancelLabel: 'Keep them',
        tone: 'danger',
      })
      .then((ok) => {
        if (ok) onRemoveInstancesEvt()
      })
  }, [entity.isEdit, instanceCount, onRemoveInstancesEvt, removeDialog])

  return { onRemoveInstances, onMiniGameTypeChange }
}

/** Build the editable entity — split out so `useEditorState` stays small. */
function useTemplateEntity(
  inputs: RetoolInputs,
  outs: ReturnType<typeof useRetoolFormOutputs>,
): EditableEntity<RandomRewardTemplate> {
  const { existingTemplates } = inputs
  return useEditableEntity<RandomRewardTemplate, RetoolNS.SerializableObject>({
    loaded: inputs.loadedTemplate,
    empty: EMPTY_TEMPLATE,
    keyOf: useCallback((t: RandomRewardTemplate) => t.code, []),
    validate: useCallback(
      (t: RandomRewardTemplate) => !hasTemplateErrors(validateTemplate(t, existingTemplates)),
      [existingTemplates],
    ),
    buildPayload: useCallback((t: RandomRewardTemplate) => toRetoolSerializableObject(buildPayload(t)), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}

/** Trigger catalog ensure() calls for queries the editor depends on. */
function useCatalogEnsures(inputs: RetoolInputs): void {
  // Each bridge encodes its own scoped/orphan classification via
  // `autoFetched`; ensure() is a no-op for ADR-0001 scoped queries that
  // Retool auto-fires on screen mount, so editors can call ensure()
  // uniformly.
  useEffect(() => {
    inputs.miniGameTypes.ensure()
    inputs.placementTypes.ensure()
  }, [inputs.miniGameTypes, inputs.placementTypes])
}

/**
 * Fetches theme-picker page 1 on type change, and auto-selects the first
 * returned theme when `pendingAutoSelect.current` is true. Mirrors prod's
 *   `themeQuery.trigger(...).then(themes => if (themes[0]?.id) setValue(themes[0].id))`.
 *
 * Failure-mode contract: when the themes fetch errors the auto-select intent
 * is dropped. Previously the flag stayed `true` indefinitely, so a later
 * unrelated type change inherited the stale intent and silently overwrote
 * the user's theme pick on the first successful fetch. Re-arming requires the
 * user to re-pick the type, which is the safer interpretation of "I want
 * auto-select to happen NOW, not whenever the network recovers."
 */
function useThemeAutoSelect(
  entity: EditableEntity<RandomRewardTemplate>,
  inputs: RetoolInputs,
  pendingAutoSelect: React.MutableRefObject<boolean>,
  themeRowsAtRequest: React.MutableRefObject<readonly RandomRewardThemeOption[] | null>,
): void {
  const prevTypeId = useRef<number>(0)
  useEffect(() => {
    const id = entity.value.miniGameTypeId
    if (id !== null && id > 0 && id !== prevTypeId.current) {
      prevTypeId.current = id
      inputs.miniGameThemes.setParams(buildRandomRewardThemePickerParams({ miniGameTypeId: id }))
    }
  }, [entity.value.miniGameTypeId, inputs])

  useEffect(() => {
    if (!pendingAutoSelect.current) return
    const id = entity.value.miniGameTypeId
    if (id === null || id <= 0) {
      pendingAutoSelect.current = false
      themeRowsAtRequest.current = null
      return
    }
    if (inputs.miniGameThemes.error !== null) {
      pendingAutoSelect.current = false
      themeRowsAtRequest.current = null
      return
    }
    const themes = inputs.miniGameThemes.rows
    if (themeRowsAtRequest.current === themes) return
    themeRowsAtRequest.current = null
    if (themes.length === 0) {
      pendingAutoSelect.current = false
      return
    }
    pendingAutoSelect.current = false
    const firstId = themes[0]?.id
    if (firstId !== undefined && firstId > 0) entity.patch({ miniGameThemeId: firstId })
  }, [entity, inputs.miniGameThemes.rows, inputs.miniGameThemes.error, pendingAutoSelect, themeRowsAtRequest])
}

/** Hide stale mini-game-theme rows until the Retool query returns for the
 *  newly selected mini-game type. The theme rows are server-filtered and do
 *  not carry `mini_game_type_id`, so data identity is the only local signal
 *  that the host query has produced a fresh result. */
function useFreshThemeCatalogInputs(
  inputs: RetoolInputs,
  pendingAutoSelect: React.MutableRefObject<boolean>,
  themeRowsAtRequest: React.MutableRefObject<readonly RandomRewardThemeOption[] | null>,
): RetoolInputs {
  const waitingForFreshThemes = pendingAutoSelect.current && themeRowsAtRequest.current === inputs.miniGameThemes.rows
  return useMemo(() => {
    if (!waitingForFreshThemes) return inputs
    return {
      ...inputs,
      miniGameThemes: {
        ...inputs.miniGameThemes,
        rows: [],
        isLoading: true,
      },
    }
  }, [inputs, waitingForFreshThemes])
}
