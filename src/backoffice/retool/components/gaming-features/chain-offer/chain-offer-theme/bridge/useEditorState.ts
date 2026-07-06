/**
 * Editor state hook for the ChainOfferThemeEditor. Bundles inputs, outputs,
 * entity, load/save state, shell, confirm-dialog wiring, and local tab state
 * so the editor body stays small and the 2026 editor-state contract rules
 * live in exactly one file.
 */

import { useCallback, useMemo, useRef, useState } from 'react'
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
  buildSavePayload,
  createEmptyOffer,
  duplicateOffer,
  generateOffers,
  isOfferConfigured,
  patchOffer,
  removeOffer,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/helpers'
import { useRetoolFormOutputs, useRetoolInputs } from './retoolBridge'
import {
  EMPTY_THEME,
  type ChainOfferTheme,
  type ChainOfferThemeOffer,
  type ThemeTab,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import {
  hasThemeErrors,
  validateTheme,
  type ThemeErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Offer-level handlers surfaced to OffersTab. */
export interface OfferActions {
  add: () => void
  duplicate: (offerKey: string) => void
  remove: (offerKey: string) => void
  patch: (offerKey: string, patch: Partial<ChainOfferThemeOffer>) => void
  selectedKey: string | null
  setSelectedKey: (key: string | null) => void
}

/** Basic-tab generator handler bag. */
export interface GeneratorActions {
  generate: (baseUrl: string, offerCount: number) => void
  message: string | null
}

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<ChainOfferTheme>
  errors: ThemeErrors
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<ChainOfferTheme>
  isSaving: boolean
  saveError: string | null
  themeError: string | null
  tab: ThemeTab
  setTab: (tab: ThemeTab) => void
  offers: OfferActions
  generator: GeneratorActions
  leaveDialog: ConfirmDialogController
  regenerateDialog: ConfirmDialogController
  deleteOfferDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

/** Assemble every piece of editor state for the chain offer theme editor. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useEditableEntity<ChainOfferTheme, RetoolNS.SerializableObject>({
    loaded: inputs.loaded,
    empty: EMPTY_THEME,
    keyOf: (t) => (t.id === null || t.id === undefined ? null : t.id),
    validate: (t) => !hasThemeErrors(validateTheme(t)),
    buildPayload: (t) => toRetoolSerializableObject(buildSavePayload(t)),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const regenerateDialog = useConfirmDialog('theme-regenerate-dialog')
  const deleteOfferDialog = useConfirmDialog('theme-delete-offer-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this theme? Your unsaved changes will be discarded.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<ChainOfferTheme>({
    raw: inputs.loaded,
    isLoading: inputs.themeLoading,
    error: inputs.themeError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateTheme(entity.value), [entity.value])
  const [tab, setTab] = useState<ThemeTab>('basic')
  const [selectedKey, setSelectedKey] = useState<string | null>(entity.value.offers[0]?.code ?? null)
  const [message, setMessage] = useState<string | null>(null)
  const offers = useOfferActions({
    entity,
    selectedKey,
    setSelectedKey,
    deleteDialog: deleteOfferDialog,
  })

  const generator = useGeneratorActions({
    entity,
    regenerateDialog,
    setMessage,
    setSelectedKey,
    message,
  })

  return {
    entity,
    errors,
    save,
    shell,
    status,
    isSaving: inputs.isSaving,
    saveError: save.lastError,
    themeError: inputs.themeError,
    tab,
    setTab,
    offers,
    generator,
    leaveDialog,
    regenerateDialog,
    deleteOfferDialog,
    copyBridge,
    onRetryLoad,
  }
}

/** Args for the per-offer action hook. */
interface OfferActionsParams {
  entity: EditableEntity<ChainOfferTheme>
  selectedKey: string | null
  setSelectedKey: (key: string | null) => void
  deleteDialog: ConfirmDialogController
}

/** Build the OfferActions bag wired to the editable entity. */
function useOfferActions(p: OfferActionsParams): OfferActions {
  const { entity, selectedKey, setSelectedKey, deleteDialog } = p

  const add = useCallback(() => {
    const next = createEmptyOffer(entity.value.offers)
    entity.patch({ offers: [...entity.value.offers, next] })
    setSelectedKey(next.code)
  }, [entity, setSelectedKey])

  const duplicate = useCallback(
    (key: string) => {
      const { offers: nextOffers, newKey } = duplicateOffer(entity.value.offers, key)
      entity.patch({ offers: nextOffers })
      setSelectedKey(newKey)
    },
    [entity, setSelectedKey],
  )

  const remove = useCallback(
    (key: string) => {
      const target = entity.value.offers.find((o) => o.code === key)
      const needsConfirm = target !== undefined && isOfferConfigured(target)
      const runRemoval = (): void => {
        const remaining = removeOffer(entity.value.offers, key)
        entity.patch({ offers: remaining })
        if (selectedKey === key) {
          setSelectedKey(remaining[0]?.code ?? null)
        }
      }
      if (!needsConfirm) {
        runRemoval()
        return
      }
      void deleteDialog
        .ask({
          title: `Delete ${key}?`,
          message: 'This offer has image URLs configured. Deleting it cannot be undone from this screen.',
          confirmLabel: 'Delete offer',
          cancelLabel: 'Keep offer',
          tone: 'danger',
        })
        .then((ok) => {
          if (ok) runRemoval()
        })
    },
    [entity, selectedKey, setSelectedKey, deleteDialog],
  )

  const patch = useCallback(
    (key: string, partial: Partial<ChainOfferThemeOffer>) => {
      entity.patch({ offers: patchOffer(entity.value.offers, key, partial) })
    },
    [entity],
  )

  return { add, duplicate, remove, patch, selectedKey, setSelectedKey }
}

/** Args for the bulk-generator action hook. */
interface GeneratorActionsParams {
  entity: EditableEntity<ChainOfferTheme>
  regenerateDialog: ConfirmDialogController
  setMessage: (msg: string | null) => void
  setSelectedKey: (key: string | null) => void
  message: string | null
}

/** Build the GeneratorActions bag — wraps generate with regenerate dialog. */
function useGeneratorActions(p: GeneratorActionsParams): GeneratorActions {
  const { entity, regenerateDialog, setMessage, setSelectedKey } = p

  const runGenerate = useCallback(
    (baseUrl: string, count: number) => {
      const trimmed = baseUrl.trim()
      const generated = generateOffers(trimmed, count)
      entity.patch(generated)
      const offerCount = generated.offers?.length ?? count
      const suffix = offerCount === 1 ? 'offer' : 'offers'
      setMessage(
        `Generated ${String(offerCount)} ${suffix}${
          trimmed.length > 0 ? ' with auto-filled URLs.' : '. Add a Base URL and re-generate to auto-fill URLs.'
        }`,
      )
      setSelectedKey(generated.offers?.[0]?.code ?? null)
    },
    [entity, setMessage, setSelectedKey],
  )

  const generate = useCallback(
    (baseUrl: string, offerCount: number) => {
      const hadOffers = entity.value.offers.length > 0
      if (!hadOffers) {
        runGenerate(baseUrl, offerCount)
        return
      }
      void regenerateDialog
        .ask({
          title: 'Regenerate offers?',
          message:
            'This replaces all existing offers with fresh auto-generated ones and overwrites the global image URLs. Use "Add offer" on the Offers tab to add more without losing your work.',
          confirmLabel: 'Regenerate',
          cancelLabel: 'Keep current offers',
          tone: 'warning',
        })
        .then((ok) => {
          if (ok) runGenerate(baseUrl, offerCount)
        })
    },
    [entity.value.offers.length, regenerateDialog, runGenerate],
  )

  return { generate, message: p.message }
}
