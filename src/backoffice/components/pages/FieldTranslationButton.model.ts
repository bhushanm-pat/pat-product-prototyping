import {
  type TranslationApprovalAction,
  type TranslationApprovalStatus,
  type TranslationWorkflowState,
} from '@/backoffice/data/loyalty/translationShared'

export type TranslationFieldStatus = TranslationApprovalStatus | 'ready'

const MAX_LENGTH_MULTIPLIER = 3

export interface FieldTranslationLanguageInput {
  languageId: string
  live: Record<string, string> | null
  state?: TranslationWorkflowState | null
}

export interface InitialFieldTranslationModalState {
  translations: Record<string, string>
  translationStates: Record<string, TranslationWorkflowState>
}

export interface FieldTranslationLanguageModel {
  languageId: string
  state: TranslationWorkflowState
  isSubmitted: boolean
  liveValue: string
  value: string
  differsFromLive: boolean
  fieldStatus: TranslationFieldStatus
}

export interface FieldTranslationSaveResult {
  entries: Record<string, string>
  nextState: TranslationWorkflowState
}

/** Returns a live workflow wrapper for adapters that only expose live entries. */
export function liveOnlyState(live: Record<string, string> | null): TranslationWorkflowState {
  return {
    status: 'live',
    live: live ?? {},
    submitted: null,
    submittedKeys: [],
    approvedAt: null,
    submittedAt: null,
  }
}

/** Returns the field value for a flat translation map, using an empty string for missing keys. */
export function fieldValue(entries: Record<string, string> | null | undefined, translationKey: string): string {
  return entries?.[translationKey] ?? ''
}

/** Returns a user-facing validation error for a translated field value. */
export function validationError(sourceValue: string, value: string, isUrl: boolean): string | undefined {
  if (isUrl && hasUrlError(value)) return 'Must be a valid http or https URL'
  return lengthError(sourceValue, value)
}

/** Returns character-count guidance for non-URL translated field values. */
export function lengthHint(sourceValue: string, value: string): string | undefined {
  if (!value.trim()) return undefined
  const sourceLen = sourceValue.length
  if (sourceLen === 0) return `${String(value.length)} chars`
  const ratio = value.length / sourceLen
  if (ratio > 2) {
    return `${String(value.length)} chars - ${String(Math.round(ratio * 100))}% of source length; may not fit UI`
  }
  return `${String(value.length)} chars`
}

/** Returns the status label shown for a language-specific field. */
export function statusCopy(status: TranslationFieldStatus): string {
  if (status === 'submitted') return 'Submitted for approval'
  if (status === 'ready') return 'Ready for approval'
  return 'Live'
}

/** Returns the status pill classes shown for a language-specific field. */
export function statusClasses(status: TranslationFieldStatus): string {
  if (status === 'submitted') return 'border-bo-amber-500/20 bg-bo-amber-500/10 text-bo-amber-500'
  if (status === 'ready') return 'border-bo-info-600/20 bg-bo-info-600/10 text-bo-info-600'
  return 'border-bo-success/20 bg-bo-success/10 text-bo-success'
}

/** Builds the language values and workflow states used when opening the modal. */
export function buildInitialFieldTranslationModalState(
  languageInputs: readonly FieldTranslationLanguageInput[],
  translationKey: string,
): InitialFieldTranslationModalState {
  const translations: Record<string, string> = {}
  const translationStates: Record<string, TranslationWorkflowState> = {}

  for (const languageInput of languageInputs) {
    const state = languageInput.state ?? liveOnlyState(languageInput.live)
    const isFieldSubmitted = state.submittedKeys.includes(translationKey)

    translationStates[languageInput.languageId] = state
    translations[languageInput.languageId] = isFieldSubmitted
      ? fieldValue(state.submitted, translationKey)
      : fieldValue(state.live, translationKey)
  }

  return { translations, translationStates }
}

/** Builds the derived field model for a single target language. */
export function buildFieldTranslationLanguageModel({
  languageId,
  state,
  translationKey,
  value,
}: {
  languageId: string
  state: TranslationWorkflowState
  translationKey: string
  value: string
}): FieldTranslationLanguageModel {
  const isSubmitted = state.submittedKeys.includes(translationKey)
  const liveValue = fieldValue(state.live, translationKey)
  const differsFromLive = value !== liveValue
  const fieldStatus: TranslationFieldStatus = isSubmitted ? 'submitted' : differsFromLive ? 'ready' : 'live'

  return {
    languageId,
    state,
    isSubmitted,
    liveValue,
    value,
    differsFromLive,
    fieldStatus,
  }
}

/** Returns language IDs whose current field should be saved. */
export function changedLanguageIds(languageModels: readonly FieldTranslationLanguageModel[]): string[] {
  return languageModels
    .filter((languageModel) => languageModel.isSubmitted || languageModel.differsFromLive)
    .map((languageModel) => languageModel.languageId)
}

/** Builds the entries and local workflow state for a single language save. */
export function buildFieldTranslationSaveResult({
  action,
  state,
  translationKey,
  value,
  now,
}: {
  action: TranslationApprovalAction
  state: TranslationWorkflowState
  translationKey: string
  value: string
  now: string
}): FieldTranslationSaveResult {
  const entries = buildSaveEntries(action, state, translationKey, value)

  if (action === 'submit') {
    return {
      entries,
      nextState: buildSubmitState(state, entries, translationKey, now),
    }
  }

  return {
    entries,
    nextState: buildApproveState(state, entries, translationKey, now),
  }
}

function buildSaveEntries(
  action: TranslationApprovalAction,
  state: TranslationWorkflowState,
  translationKey: string,
  value: string,
): Record<string, string> {
  const entries = { ...(action === 'submit' ? (state.submitted ?? state.live) : state.live) }

  if (value.trim()) {
    entries[translationKey] = value
    return entries
  }

  Reflect.deleteProperty(entries, translationKey)
  return entries
}

function buildSubmitState(
  state: TranslationWorkflowState,
  entries: Record<string, string>,
  translationKey: string,
  now: string,
): TranslationWorkflowState {
  return {
    ...state,
    status: 'submitted',
    submitted: entries,
    submittedKeys: Array.from(new Set([...state.submittedKeys, translationKey])),
    submittedAt: now,
  }
}

function buildApproveState(
  state: TranslationWorkflowState,
  entries: Record<string, string>,
  translationKey: string,
  now: string,
): TranslationWorkflowState {
  const submittedKeys = state.submittedKeys.filter((key) => key !== translationKey)
  const submitted = state.submitted ? { ...state.submitted } : null

  if (submitted) {
    Reflect.deleteProperty(submitted, translationKey)
  }

  return {
    status: submittedKeys.length > 0 ? 'submitted' : 'live',
    live: entries,
    submitted: submittedKeys.length > 0 ? submitted : null,
    submittedKeys,
    approvedAt: now,
    submittedAt: submittedKeys.length > 0 ? state.submittedAt : null,
  }
}

function hasUrlError(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol !== 'http:' && parsed.protocol !== 'https:'
  } catch {
    return true
  }
}

function lengthError(sourceValue: string, value: string): string | undefined {
  if (!value.trim()) return undefined
  const maxLen = Math.max(sourceValue.length * MAX_LENGTH_MULTIPLIER, 200)
  if (value.length > maxLen) return `Exceeds maximum length (${String(value.length)}/${String(maxLen)})`
  return undefined
}
