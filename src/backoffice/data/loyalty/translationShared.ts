/**
 * Shared translation types and utilities used across all domain translation files.
 */

// ============================================================================
// Language Definition
// ============================================================================

export interface Language {
  id: string
  label: string
  flag: string
}

export const LANGUAGES: Language[] = [
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'de', label: 'German', flag: '🇩🇪' },
  { id: 'fr', label: 'French', flag: '🇫🇷' },
  { id: 'fi', label: 'Finnish', flag: '🇫🇮' },
  { id: 'tlh', label: 'Klingon', flag: '🖖' },
]

// ============================================================================
// Translation Entry (flat form row)
// ============================================================================

export interface TranslationEntry {
  /** Unique key like "template.displayName" or "item[0].displayName" */
  key: string
  /** Human-readable label shown in the form */
  label: string
  /** English source value */
  sourceValue: string
  /** Whether this is an image/URL field (rendered differently) */
  isUrl: boolean
}

export type TranslationApprovalAction = 'submit' | 'approve'

export type TranslationApprovalStatus = 'live' | 'submitted'

export interface TranslationWorkflowState {
  status: TranslationApprovalStatus
  live: Record<string, string>
  submitted: Record<string, string> | null
  submittedKeys: string[]
  approvedAt: string | null
  submittedAt: string | null
}

// ============================================================================
// Translation Store Helper
// ============================================================================

/** Creates a scoped translation store for a domain (e.g., "chainoffer", "randomreward") */
export function createTranslationStore() {
  const store = new Map<string, TranslationWorkflowState>()

  function storeKey(entityKey: string, languageId: string): string {
    return `${entityKey}:${languageId}`
  }

  function emptyState(): TranslationWorkflowState {
    return {
      status: 'live',
      live: {},
      submitted: null,
      submittedKeys: [],
      approvedAt: null,
      submittedAt: null,
    }
  }

  function cloneState(state: TranslationWorkflowState): TranslationWorkflowState {
    return {
      ...state,
      live: { ...state.live },
      submitted: state.submitted ? { ...state.submitted } : null,
      submittedKeys: [...state.submittedKeys],
    }
  }

  function getState(entityKey: string, languageId: string): TranslationWorkflowState {
    return cloneState(store.get(storeKey(entityKey, languageId)) ?? emptyState())
  }

  return {
    get(entityKey: string, languageId: string): Record<string, string> | null {
      const state = store.get(storeKey(entityKey, languageId))
      return state ? { ...state.live } : null
    },
    getWorkflowState: getState,
    set(
      entityKey: string,
      languageId: string,
      entries: Record<string, string>,
      action: TranslationApprovalAction = 'approve',
      translationKey?: string,
    ): void {
      const current = getState(entityKey, languageId)
      const now = new Date().toISOString()

      if (action === 'submit') {
        const submittedKeys = translationKey
          ? Array.from(new Set([...current.submittedKeys, translationKey]))
          : Object.keys(entries)

        store.set(storeKey(entityKey, languageId), {
          ...current,
          status: 'submitted',
          submitted: { ...entries },
          submittedKeys,
          submittedAt: now,
        })
        return
      }

      const submittedKeys = translationKey ? current.submittedKeys.filter((key) => key !== translationKey) : []
      const submitted = current.submitted ? { ...current.submitted } : null

      if (translationKey && submitted) {
        Reflect.deleteProperty(submitted, translationKey)
      }

      store.set(storeKey(entityKey, languageId), {
        status: submittedKeys.length > 0 ? 'submitted' : 'live',
        live: { ...entries },
        submitted: submittedKeys.length > 0 ? submitted : null,
        submittedKeys,
        approvedAt: now,
        submittedAt: submittedKeys.length > 0 ? current.submittedAt : null,
      })
    },
  }
}

/**
 * Creates typed public helpers around a scoped translation store.
 */
export function createTranslationAccessors<TEntityKey extends number | string>() {
  const store = createTranslationStore()

  const toStoreKey = (entityKey: TEntityKey): string => String(entityKey)

  return {
    getTranslation: (entityKey: TEntityKey, languageId: string): Record<string, string> | null => {
      return store.get(toStoreKey(entityKey), languageId)
    },
    getTranslationState: (entityKey: TEntityKey, languageId: string): TranslationWorkflowState => {
      return store.getWorkflowState(toStoreKey(entityKey), languageId)
    },
    saveTranslation: (
      entityKey: TEntityKey,
      languageId: string,
      entries: Record<string, string>,
      action: TranslationApprovalAction = 'approve',
      translationKey?: string,
    ): void => {
      store.set(toStoreKey(entityKey), languageId, entries, action, translationKey)
    },
  }
}
