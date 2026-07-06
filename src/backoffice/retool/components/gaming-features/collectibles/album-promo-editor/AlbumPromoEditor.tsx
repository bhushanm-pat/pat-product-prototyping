import { useCallback, useMemo, useRef, useState, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { EMPTY_ALBUM_PROMO } from '@/backoffice/data'
import { coerceAlbumPromoConfig } from '@/backoffice/retool/components/gaming-features/collectibles/shared/albumPromoUi'
import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import {
  useConfirmDialog,
  useEditableEntity,
  useRetoolCopyBridge,
  useRetoolFormOutputs,
  useRetoolLoadState,
  useRetoolSaveState,
  useRetoolShell,
  toRetoolSerializableObject,
  type ConfirmDialogController,
  type EditableEntity,
  type LoadStatus,
  type RetoolCopyBridge,
  type RetoolFormOutputs,
  type RetoolShell,
  type SaveState,
} from '@/backoffice/retool/shared/retool'
import { getPromoStatus, type AlbumPromoConfig } from '@/shared/gamification/albumPromos'
import {
  buildAlbumPromoIssues,
  hasPromoEditorErrors,
  validatePromoEdit,
  type PromoEditorErrors,
} from './AlbumPromoEditor.model'
import { GeneralSection, PreviewSection, WindowSection } from './AlbumPromoEditor.sections'

interface RetoolInputs {
  loadedPromo: AlbumPromoConfig | null
  requestedCode: string
  promoLoading: boolean
  promoError: string | null
  isSaving: boolean
  saveError: string | null
}

interface EditorState {
  entity: EditableEntity<AlbumPromoConfig>
  errors: PromoEditorErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<AlbumPromoConfig>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

function useRetoolInputs(): RetoolInputs {
  const [rawPromo] = Retool.useStateObject({
    name: 'loadedAlbumPromo',
    label: 'Loaded promo',
    description: '{{ url.searchParams.code ? albumPromoGet.data : {} }}',
    initialValue: {},
  })
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [promoLoading] = Retool.useStateBoolean({
    name: 'promoLoading',
    label: 'Promo - isFetching',
    description: '{{ albumPromoGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [promoError] = Retool.useStateString({
    name: 'promoError',
    label: 'Promo - error message',
    description: "{{ albumPromoGet.error ? albumPromoGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save - isFetching',
    description: '{{ albumPromoSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save - error message',
    description: "{{ albumPromoSave.error ? albumPromoSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    loadedPromo: useMemo(() => coerceAlbumPromoConfig(rawPromo), [rawPromo]),
    requestedCode,
    promoLoading,
    promoError: promoError.length > 0 ? promoError : null,
    isSaving,
    saveError: saveError.length > 0 ? saveError : null,
  }
}

function useEditorState(nowMs: number): EditorState {
  const inputs = useRetoolInputs()
  const outs: RetoolFormOutputs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({ isSaving: inputs.isSaving, lastError: inputs.saveError })
  const loadedRef = useRef<AlbumPromoConfig | null>(null)
  loadedRef.current = inputs.loadedPromo
  const entity = useEditableEntity<AlbumPromoConfig, RetoolNS.SerializableObject>({
    loaded: inputs.loadedPromo,
    empty: { ...EMPTY_ALBUM_PROMO },
    keyOf: useCallback((promo: AlbumPromoConfig) => promo.code, []),
    validate: useCallback(
      (promo: AlbumPromoConfig) => !hasPromoEditorErrors(validatePromoEdit(promo, loadedRef.current, nowMs)),
      [nowMs],
    ),
    buildPayload: useCallback((promo: AlbumPromoConfig) => toRetoolSerializableObject({ albumPromo: promo }), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this promo? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })
  const status = useRetoolLoadState<AlbumPromoConfig>({
    raw: inputs.loadedPromo,
    isLoading: inputs.promoLoading,
    error: inputs.promoError,
    requestedId: inputs.requestedCode,
  })
  const errors = useMemo(
    () => validatePromoEdit(entity.value, inputs.loadedPromo, nowMs),
    [entity.value, inputs.loadedPromo, nowMs],
  )
  return { entity, errors, inputs, save, shell, status, leaveDialog, copyBridge, onRetryLoad }
}

/** Retool-backed editor for one album promo window (Town Event). */
export const AlbumPromoEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 70 })
  const [nowMs] = useState(() => Date.now())
  const state = useEditorState(nowMs)
  const endNowDialog = useConfirmDialog('album-promo-end-now-dialog')
  const status = state.inputs.loadedPromo ? getPromoStatus(state.inputs.loadedPromo, nowMs) : 'draft'
  const locked = status === 'live'
  const issues = useMemo(() => buildAlbumPromoIssues(state.errors), [state.errors])

  const handleEndNow = (): void => {
    void endNowDialog
      .ask({
        title: 'End this event now?',
        message: 'The countdown players see will end immediately. A re-run must be scheduled as a new promo.',
        confirmLabel: 'End now',
        tone: 'danger',
      })
      .then((confirmed) => {
        if (confirmed) state.entity.patch({ endsAt: new Date(nowMs).toISOString() })
      })
  }

  return (
    <EditorChrome
      state={state}
      testId='album-promo-editor'
      entityLabel='promo'
      createLabel='Create promo'
      loadingLabel='Loading promo...'
      notFoundLabel='No promo with that code.'
      subtitleOf={textFieldSubtitle('name')}
      code={state.entity.value.code}
      hints={{
        newMode: 'Pick a type and target, set the window, and check the generated player copy.',
        dirtyNew: 'Save to schedule this Town Event.',
        dirtyEdit: 'Save to publish your promo changes.',
      }}
      checklist={{ show: state.entity.dirty || state.entity.isEdit, issues, testId: 'album-promo-checklist' }}
    >
      <GeneralSection value={state.entity.value} errors={state.errors} locked={locked} onChange={state.entity.patch} />
      <WindowSection
        value={state.entity.value}
        errors={state.errors}
        locked={locked}
        status={status}
        onChange={state.entity.patch}
        onEndNow={handleEndNow}
      />
      <PreviewSection value={state.entity.value} />
      {endNowDialog.dialog}
    </EditorChrome>
  )
}
