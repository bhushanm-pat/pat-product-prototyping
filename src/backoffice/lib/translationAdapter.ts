import type { TranslationApprovalAction, TranslationWorkflowState } from '@/backoffice/data/loyalty/translationShared'

export interface TranslationAdapter {
  entityKey: string
  getTranslation: (languageId: string) => Record<string, string> | null
  getTranslationState?: (languageId: string) => TranslationWorkflowState
  saveTranslation: (
    languageId: string,
    entries: Record<string, string>,
    action?: TranslationApprovalAction,
    translationKey?: string,
  ) => void
}
