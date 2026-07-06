import { useCallback, useMemo, useRef, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { EMPTY_CARD_PACK } from '@/backoffice/data'
import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { coerceLoadedCardPack } from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardCatalogCoerce'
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
import type { CardPackConfig } from '@/shared/gamification/cardCollections'
import { buildCardPackIssues, hasCardPackErrors, validateCardPack, type CardPackErrors } from './CardPackEditor.model'
import { DrawSection, GeneralSection, ProbabilitySection } from './CardPackEditor.sections'

interface RetoolInputs {
  loadedCardPack: CardPackConfig | null
  requestedCode: string
  cardPackLoading: boolean
  cardPackError: string | null
  isSaving: boolean
  saveError: string | null
}

interface EditorState {
  entity: EditableEntity<CardPackConfig>
  errors: CardPackErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<CardPackConfig>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

function useRetoolInputs(): RetoolInputs {
  const [rawCardPack] = Retool.useStateObject({
    name: 'loadedCardPack',
    label: 'Loaded card pack',
    description: '{{ url.searchParams.code ? cardPackGet.data : {} }}',
    initialValue: {},
  })
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [cardPackLoading] = Retool.useStateBoolean({
    name: 'cardPackLoading',
    label: 'Card pack - isFetching',
    description: '{{ cardPackGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [cardPackError] = Retool.useStateString({
    name: 'cardPackError',
    label: 'Card pack - error message',
    description: "{{ cardPackGet.error ? cardPackGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save - isFetching',
    description: '{{ cardPackSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save - error message',
    description: "{{ cardPackSave.error ? cardPackSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    loadedCardPack: useMemo(() => coerceLoadedCardPack(rawCardPack), [rawCardPack]),
    requestedCode,
    cardPackLoading,
    cardPackError: cardPackError.length > 0 ? cardPackError : null,
    isSaving,
    saveError: saveError.length > 0 ? saveError : null,
  }
}

function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs: RetoolFormOutputs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({ isSaving: inputs.isSaving, lastError: inputs.saveError })
  const entity = useEditableEntity<CardPackConfig, RetoolNS.SerializableObject>({
    loaded: inputs.loadedCardPack,
    empty: { ...EMPTY_CARD_PACK, probabilities: { ...EMPTY_CARD_PACK.probabilities } },
    keyOf: useCallback((pack: CardPackConfig) => pack.code, []),
    validate: useCallback((pack: CardPackConfig) => !hasCardPackErrors(validateCardPack(pack)), []),
    buildPayload: useCallback((pack: CardPackConfig) => toRetoolSerializableObject({ cardPack: pack }), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this card pack? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })
  const status = useRetoolLoadState<CardPackConfig>({
    raw: inputs.loadedCardPack,
    isLoading: inputs.cardPackLoading,
    error: inputs.cardPackError,
    requestedId: inputs.requestedCode,
  })
  const errors = useMemo(() => validateCardPack(entity.value), [entity.value])
  return { entity, errors, inputs, save, shell, status, leaveDialog, copyBridge, onRetryLoad }
}

/** Retool-backed editor for one card pack definition. */
export const CardPackEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 70 })
  const state = useEditorState()
  const issues = useMemo(() => buildCardPackIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='card-pack-editor'
      entityLabel='card pack'
      createLabel='Create pack'
      loadingLabel='Loading card pack...'
      notFoundLabel='No card pack with that code.'
      subtitleOf={textFieldSubtitle('displayName')}
      code={state.entity.value.code}
      hints={{
        newMode: 'Choose a pack code, attach it to a collection, then configure draw rules.',
        dirtyNew: 'Save to create this card pack.',
        dirtyEdit: 'Save to publish your card pack changes.',
      }}
      checklist={{ show: state.entity.dirty || state.entity.isEdit, issues, testId: 'card-pack-checklist' }}
    >
      <GeneralSection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      <DrawSection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      <ProbabilitySection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
    </EditorChrome>
  )
}
