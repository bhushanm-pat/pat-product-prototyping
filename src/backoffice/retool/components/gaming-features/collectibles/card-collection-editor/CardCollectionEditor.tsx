import { useCallback, useMemo, useRef, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { EMPTY_CARD_COLLECTION } from '@/backoffice/data'
import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { coerceLoadedCardCollection } from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardCatalogCoerce'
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
import type { CardCollectionConfig } from '@/shared/gamification/cardCollections'
import {
  buildCardCollectionIssues,
  hasCardCollectionErrors,
  validateCardCollection,
  type CardCollectionErrors,
} from './CardCollectionEditor.model'
import { AvailabilitySection, GeneralSection, SetsSection } from './CardCollectionEditor.sections'

interface RetoolInputs {
  loadedCardCollection: CardCollectionConfig | null
  requestedCode: string
  cardCollectionLoading: boolean
  cardCollectionError: string | null
  isSaving: boolean
  saveError: string | null
}

interface EditorState {
  entity: EditableEntity<CardCollectionConfig>
  errors: CardCollectionErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<CardCollectionConfig>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

function useRetoolInputs(): RetoolInputs {
  const [rawCardCollection] = Retool.useStateObject({
    name: 'loadedCardCollection',
    label: 'Loaded card collection',
    description: '{{ url.searchParams.code ? cardCollectionGet.data : {} }}',
    initialValue: {},
  })
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [cardCollectionLoading] = Retool.useStateBoolean({
    name: 'cardCollectionLoading',
    label: 'Card collection - isFetching',
    description: '{{ cardCollectionGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [cardCollectionError] = Retool.useStateString({
    name: 'cardCollectionError',
    label: 'Card collection - error message',
    description: "{{ cardCollectionGet.error ? cardCollectionGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save - isFetching',
    description: '{{ cardCollectionSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save - error message',
    description: "{{ cardCollectionSave.error ? cardCollectionSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    loadedCardCollection: useMemo(() => coerceLoadedCardCollection(rawCardCollection), [rawCardCollection]),
    requestedCode,
    cardCollectionLoading,
    cardCollectionError: cardCollectionError.length > 0 ? cardCollectionError : null,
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
  const entity = useEditableEntity<CardCollectionConfig, RetoolNS.SerializableObject>({
    loaded: inputs.loadedCardCollection,
    empty: { ...EMPTY_CARD_COLLECTION, packCodes: [], sets: [] },
    keyOf: useCallback((collection: CardCollectionConfig) => collection.code, []),
    validate: useCallback(
      (collection: CardCollectionConfig) => !hasCardCollectionErrors(validateCardCollection(collection)),
      [],
    ),
    buildPayload: useCallback(
      (collection: CardCollectionConfig) => toRetoolSerializableObject({ cardCollection: collection }),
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
    confirmMessage: 'Leave this card collection? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })
  const status = useRetoolLoadState<CardCollectionConfig>({
    raw: inputs.loadedCardCollection,
    isLoading: inputs.cardCollectionLoading,
    error: inputs.cardCollectionError,
    requestedId: inputs.requestedCode,
  })
  const errors = useMemo(() => validateCardCollection(entity.value), [entity.value])
  return { entity, errors, inputs, save, shell, status, leaveDialog, copyBridge, onRetryLoad }
}

/** Retool-backed editor for one card collection. */
export const CardCollectionEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 70 })
  const state = useEditorState()
  const issues = useMemo(() => buildCardCollectionIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='card-collection-editor'
      entityLabel='card collection'
      createLabel='Create collection'
      loadingLabel='Loading card collection...'
      notFoundLabel='No card collection with that code.'
      subtitleOf={textFieldSubtitle('name')}
      code={state.entity.value.code.length > 0 ? state.entity.value.code : null}
      hints={{
        newMode: 'Name the collection, choose a publishing state, then add sets and packs.',
        dirtyNew: 'Save to create this card collection.',
        dirtyEdit: 'Save to publish your card collection changes.',
      }}
      checklist={{ show: state.entity.dirty || state.entity.isEdit, issues, testId: 'card-collection-checklist' }}
    >
      <GeneralSection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      <AvailabilitySection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      <SetsSection value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
    </EditorChrome>
  )
}
