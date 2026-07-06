/**
 * Editor state hook for the XpVariantEditor. Bundles load/save state, the
 * editable entity, the dirty-aware shell, the leave-dirty ConfirmDialog,
 * and the Retool host clipboard bridge. Mirrors the random-reward
 * `useEditorState` shape — see `docs/reports/editor-state-contract.md`.
 */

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
import { useRetoolFormOutputs, useRetoolInputs, type RetoolInputs } from './retoolBridge'
import {
  EMPTY_XP_VARIANT,
  type XpVariantEntity,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/model/types'
import {
  hasXpVariantErrors,
  validateXpVariant,
  type XpVariantErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/validation/validation'

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<XpVariantEntity>
  errors: XpVariantErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<XpVariantEntity>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useEditableEntity<XpVariantEntity, RetoolNS.SerializableObject>({
    loaded: inputs.loadedVariant,
    empty: EMPTY_XP_VARIANT,
    keyOf: useCallback((v: XpVariantEntity) => v.code, []),
    validate: useCallback((v: XpVariantEntity) => !hasXpVariantErrors(validateXpVariant(v)), []),
    buildPayload: useCallback((v: XpVariantEntity) => toRetoolSerializableObject(buildVariantPayload(v)), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this XP variant? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<XpVariantEntity>({
    raw: inputs.loadedVariant,
    isLoading: inputs.variantLoading,
    error: inputs.variantError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateXpVariant(entity.value), [entity.value])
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

/**
 * Build the admin-API save payload. Strip `id`/`code` when empty so create
 * requests match prod byte-for-byte.
 */
function buildVariantPayload(v: XpVariantEntity): {
  variant: Record<string, unknown>
} {
  const variant: Record<string, unknown> = {
    name: v.name,
    displayName: v.displayName,
    abbreviation: v.abbreviation,
    active: v.active,
    iconUrlSm: v.iconUrlSm,
    iconUrlLg: v.iconUrlLg,
    xpExpirationDays: v.xpExpirationDays,
    tags: v.tags,
  }
  if (v.id !== null) variant.id = v.id
  if (v.code !== null && v.code.length > 0) variant.code = v.code
  return { variant }
}
