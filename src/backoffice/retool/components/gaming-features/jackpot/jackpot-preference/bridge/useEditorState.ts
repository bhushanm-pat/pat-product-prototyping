/**
 * Editor state hook for the JackpotPreferenceEditor.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  useConfirmDialog,
  useEditableEntity,
  fireRetoolEventAfterStateSync,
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
  buildPreferenceCreatePayload,
  buildPreferenceUpdatePayload,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/helpers'
import { useRetoolInputs, useRetoolOutputs, type RetoolInputs, type RetoolOutputs } from './retoolBridge'
import {
  EMPTY_PREFERENCE,
  type EmbeddedTierRow,
  type JackpotPreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import {
  hasPreferenceErrors,
  validatePreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/validation'
import type { PreferenceErrors } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/validation'

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<JackpotPreference>
  errors: PreferenceErrors
  inputs: RetoolInputs
  outputs: RetoolOutputs
  save: SaveState
  saveChances: SaveState
  shell: RetoolShell
  status: LoadStatus<JackpotPreference>
  leaveDialog: ConfirmDialogController
  onRetryLoad: () => void
  onAddTier: () => void
  onEditTier: (row: EmbeddedTierRow) => void
  onSaveChances: (tiers: readonly EmbeddedTierRow[]) => void
  showInactiveTiers: boolean
  onShowInactiveTiersChange: (next: boolean) => void
  onStartJackpot: () => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const inputs = useRetoolInputs()
  const outs = useRetoolOutputs()
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })
  const saveChances = useRetoolSaveState({
    isSaving: inputs.isSavingChances,
    lastError: inputs.saveChancesError,
  })
  const entity = usePreferenceEntity(inputs, outs)
  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this jackpot preference? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })
  const status = useRetoolLoadState<JackpotPreference>({
    raw: inputs.loadedPreference,
    isLoading: inputs.prefLoading,
    error: inputs.prefError,
    requestedId: inputs.requestedId,
  })
  const errors = useMemo(() => validatePreference(entity.value, inputs.tierRows), [entity.value, inputs.tierRows])
  useCatalogEnsures(inputs)
  const actions = useEditorActions({ entity, outs })
  return {
    entity,
    errors,
    inputs,
    outputs: outs,
    save,
    saveChances,
    shell,
    status,
    leaveDialog,
    onRetryLoad,
    ...actions,
  }
}

/** Editor-actions inputs (entity + retool inputs + outputs). */
interface EditorActionsConfig {
  entity: EditableEntity<JackpotPreference>
  outs: RetoolOutputs
}

/** Editor-actions surface (Add tier, Edit tier, Save chances, Start jackpot). */
interface EditorActions {
  onAddTier: () => void
  onEditTier: (row: EmbeddedTierRow) => void
  onSaveChances: (tiers: readonly EmbeddedTierRow[]) => void
  showInactiveTiers: boolean
  onShowInactiveTiersChange: (next: boolean) => void
  onStartJackpot: () => void
}

/** Build the imperative editor actions wired to Retool events. */
function useEditorActions(cfg: EditorActionsConfig): EditorActions {
  const { entity, outs } = cfg
  const fireAddTier = Retool.useEventCallback({ name: 'addTier' })
  const fireEditTier = Retool.useEventCallback({ name: 'editTier' })
  const fireSaveChances = Retool.useEventCallback({ name: 'saveChances' })
  const fireFetchTiers = Retool.useEventCallback({ name: 'fetchTiers' })
  const fireStartJackpot = Retool.useEventCallback({ name: 'startJackpot' })
  const [showInactiveTiers, setShowInactiveTiers] = useState(false)

  const onAddTier = useCallback(() => {
    if (entity.value.id === null) return
    fireAddTier()
  }, [entity.value.id, fireAddTier])

  const onEditTier = useCallback(
    (row: EmbeddedTierRow) => {
      outs.setSelectedTierId(String(row.id))
      fireRetoolEventAfterStateSync(fireEditTier)
    },
    [fireEditTier, outs],
  )

  const onSaveChances = useCallback(
    (tiers: readonly EmbeddedTierRow[]) => {
      if (entity.value.id === null) return
      const chances = tiers.map((t) => ({
        id: t.id,
        inactive: t.inactive,
        chance: t.chance ?? '0',
        contribution_stake: t.contributionStake ?? '0',
        next_contribution_stake: t.nextContributionStake ?? '0',
      }))
      outs.setChancesPayload(
        toRetoolSerializableObject({
          prefId: entity.value.id,
          chances,
        }),
      )
      fireRetoolEventAfterStateSync(fireSaveChances)
    },
    [entity.value.id, fireSaveChances, outs],
  )

  const onShowInactiveTiersChange = useCallback(
    (next: boolean) => {
      setShowInactiveTiers(next)
      outs.setTiersShowInactive(next ? 'true' : '')
      fireRetoolEventAfterStateSync(fireFetchTiers)
    },
    [fireFetchTiers, outs],
  )

  const onStartJackpot = useCallback(() => {
    if (entity.value.id === null) return
    fireStartJackpot()
  }, [entity.value.id, fireStartJackpot])

  return {
    onAddTier,
    onEditTier,
    onSaveChances,
    showInactiveTiers,
    onShowInactiveTiersChange,
    onStartJackpot,
  }
}

/** Auto-fetch tags + suppliers catalogs on mount (orphan queries). */
function useCatalogEnsures(inputs: RetoolInputs): void {
  useEffect(() => {
    inputs.tagsCatalog.ensure()
    inputs.suppliersCatalog.ensure()
  }, [inputs.tagsCatalog, inputs.suppliersCatalog])
}

/** Build the editable entity. */
function usePreferenceEntity(inputs: RetoolInputs, outs: RetoolOutputs): EditableEntity<JackpotPreference> {
  // CREATE-mode currency comes from the parent screen's
  // `jackpotCurrency` Retool input.
  const empty = useMemo<JackpotPreference>(
    () => ({ ...EMPTY_PREFERENCE, currency: inputs.activeCurrency }),
    [inputs.activeCurrency],
  )
  // The React editor is brand-blind (ADR-0005). Payload omits `brands`;
  // the save event script reads `configVar_BRAND_NAME.value` and passes
  // it as `additionalScope.brandName`, which the save RPC uses to fill
  // `jackpot.brand_preferences` on create.
  return useEditableEntity<JackpotPreference, RetoolNS.SerializableObject>({
    loaded: inputs.loadedPreference,
    empty,
    keyOf: useCallback((p: JackpotPreference) => (p.id === null ? '' : String(p.id)), []),
    validate: useCallback(
      (p: JackpotPreference) => !hasPreferenceErrors(validatePreference(p, inputs.tierRows)),
      [inputs.tierRows],
    ),
    buildPayload: useCallback(
      (p: JackpotPreference) =>
        toRetoolSerializableObject(p.id === null ? buildPreferenceCreatePayload(p) : buildPreferenceUpdatePayload(p)),
      [],
    ),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}
