import { useCallback, useMemo, useRef } from 'react'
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
import {
  useRetoolFormOutputs,
  useRetoolInputs,
  type RetoolInputs,
} from '@/backoffice/retool/components/gaming-features/gamification/gamification-config-editor/bridge/retoolBridge'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'

export interface ConfigErrors {
  name?: string
  system?: string
  owner?: string
}

export interface EditorState {
  entity: EditableEntity<GamificationConfigListRow>
  errors: ConfigErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<GamificationConfigListRow>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

const EMPTY_CONFIG: GamificationConfigListRow = {
  id: '',
  code: '',
  name: '',
  system: 'Achievements',
  status: 'draft',
  owner: '',
  triggerSource: '',
  rewardOrOutput: '',
  rule: '',
  description: '',
  modified_at: '',
  achievementFamily: 'identity',
  achievementTone: 'primary',
  achievementVisualStyle: 'emblem',
  progressKind: 'count',
  target: 1,
  ruleKey: 'nickname_set',
  tierSummary: 'Target: 1',
  rewardType: 'profile_badge',
  rewardCode: '',
}

/** Validate the required operator-facing fields before save. */
export function validateConfig(config: GamificationConfigListRow): ConfigErrors {
  const errors: ConfigErrors = {}
  if (config.name.trim().length === 0) errors.name = 'Name is required.'
  if (config.system.trim().length === 0) errors.system = 'System is required.'
  if (config.owner.trim().length === 0) errors.owner = 'Owner is required.'
  return errors
}

/** Return whether any config validation error is present. */
export function hasConfigErrors(errors: ConfigErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Assemble Retool load/save, editable config, validation, and shell state for the editor. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })
  const entity = useEditableEntity<GamificationConfigListRow, RetoolNS.SerializableObject>({
    loaded: inputs.loadedConfig,
    empty: EMPTY_CONFIG,
    keyOf: useCallback((config: GamificationConfigListRow) => config.code, []),
    validate: useCallback((config: GamificationConfigListRow) => !hasConfigErrors(validateConfig(config)), []),
    buildPayload: useCallback(
      (config: GamificationConfigListRow) => toRetoolSerializableObject({ gamificationConfig: config }),
      [],
    ),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this gamification config? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })
  const status = useRetoolLoadState<GamificationConfigListRow>({
    raw: inputs.loadedConfig,
    isLoading: inputs.configLoading,
    error: inputs.configError,
    requestedId: inputs.requestedCode,
  })
  const errors = useMemo(() => validateConfig(entity.value), [entity.value])

  return {
    entity,
    errors,
    inputs,
    save,
    shell,
    status,
    leaveDialog,
    copyBridge,
    onRetryLoad,
  }
}
