import React, { useCallback, useMemo, useState } from 'react'
import { CheckCircle2, Clock3, Languages } from 'lucide-react'
import { Button, Input, Textarea } from '../ui'
import { Modal } from '@/backoffice/retool/shared/ui'
import {
  LANGUAGES,
  type TranslationApprovalAction,
  type TranslationWorkflowState,
} from '@/backoffice/data/loyalty/translationShared'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import { cn } from '@/backoffice/theme'
import {
  buildFieldTranslationLanguageModel,
  buildFieldTranslationSaveResult,
  buildInitialFieldTranslationModalState,
  changedLanguageIds as getChangedLanguageIds,
  lengthHint,
  liveOnlyState,
  statusClasses,
  statusCopy,
  validationError,
  type TranslationFieldStatus,
} from './FieldTranslationButton.model'

export interface FieldTranslationButtonProps extends TranslationAdapter {
  translationKey: string
  label: string
  sourceValue: string
  isUrl?: boolean
  isMultiline?: boolean
  className?: string
}

const TARGET_LANGUAGES = LANGUAGES.filter((lang) => lang.id !== 'en')

function EmptyTranslationValue() {
  return <span className='text-bo-text-muted italic'>empty</span>
}

function ReadOnlyTranslationValue({ value }: { value: string }) {
  return (
    <div className='text-sm text-bo-text-primary wrap-break-word'>
      {value.trim() ? value : <EmptyTranslationValue />}
    </div>
  )
}

function StatusPill({ status }: { status: TranslationFieldStatus }) {
  const Icon = status === 'live' ? CheckCircle2 : Clock3
  const title =
    status === 'submitted'
      ? 'Submitted for approval. The live version remains active until approval.'
      : status === 'ready'
        ? 'This language has unsaved edits and is ready to send for approval.'
        : 'Approved and live on the website/app.'

  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-semibold',
        statusClasses(status),
      )}
    >
      <Icon size={13} aria-hidden='true' />
      {statusCopy(status)}
    </span>
  )
}

/**
 * Renders the Field Translation Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FieldTranslationButton: React.FC<FieldTranslationButtonProps> = ({
  translationKey,
  label,
  sourceValue,
  isUrl = false,
  isMultiline = false,
  getTranslation,
  getTranslationState,
  saveTranslation,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [translationStates, setTranslationStates] = useState<Record<string, TranslationWorkflowState>>({})

  const openModal = useCallback(() => {
    const nextModalState = buildInitialFieldTranslationModalState(
      TARGET_LANGUAGES.map((lang) => ({
        languageId: lang.id,
        live: getTranslation(lang.id),
        state: getTranslationState?.(lang.id),
      })),
      translationKey,
    )

    setTranslations(nextModalState.translations)
    setTranslationStates(nextModalState.translationStates)
    setIsOpen(true)
  }, [getTranslation, getTranslationState, translationKey])

  const closeModal = useCallback(() => {
    setIsOpen(false)
  }, [])

  const languageErrors = useMemo(() => {
    const errors: Record<string, string | undefined> = {}

    for (const lang of TARGET_LANGUAGES) {
      errors[lang.id] = validationError(sourceValue, translations[lang.id] ?? '', isUrl)
    }

    return errors
  }, [isUrl, sourceValue, translations])

  const languageModels = useMemo(
    () =>
      TARGET_LANGUAGES.map((lang) => {
        const state = translationStates[lang.id] ?? liveOnlyState(getTranslation(lang.id))
        const value = translations[lang.id] ?? ''

        return buildFieldTranslationLanguageModel({
          languageId: lang.id,
          state,
          translationKey,
          value,
        })
      }),
    [getTranslation, translationKey, translations, translationStates],
  )
  const changedLanguageIds = useMemo(() => getChangedLanguageIds(languageModels), [languageModels])

  const hasChangedLanguageErrors = changedLanguageIds.some((languageId) => Boolean(languageErrors[languageId]))

  const handleSaveAll = useCallback(
    (action: TranslationApprovalAction) => {
      if (changedLanguageIds.length === 0 || hasChangedLanguageErrors) return

      const nextStates: Record<string, TranslationWorkflowState> = {}

      for (const languageId of changedLanguageIds) {
        const state =
          translationStates[languageId] ??
          getTranslationState?.(languageId) ??
          liveOnlyState(getTranslation(languageId))
        const saveResult = buildFieldTranslationSaveResult({
          action,
          state,
          translationKey,
          value: translations[languageId] ?? '',
          now: new Date().toISOString(),
        })

        saveTranslation(languageId, saveResult.entries, action, translationKey)
        nextStates[languageId] = saveResult.nextState
      }

      setTranslationStates((prev) => ({
        ...prev,
        ...nextStates,
      }))
    },
    [
      changedLanguageIds,
      getTranslation,
      getTranslationState,
      hasChangedLanguageErrors,
      saveTranslation,
      translationKey,
      translationStates,
      translations,
    ],
  )

  return (
    <>
      <Button
        type='button'
        data-testid='field-translation-open'
        variant='ghost'
        size='icon'
        onClick={openModal}
        className={cn('shrink-0 text-bo-info-600 hover:text-bo-info-700', className)}
        aria-label={`Translate ${label}`}
        title={`Translate ${label}`}
      >
        <Languages size={16} />
      </Button>

      <Modal
        open={isOpen}
        onDismiss={closeModal}
        title={`Translations - ${label}`}
        size='xl'
        data-testid='field-translation-modal'
        actions={
          <>
            <Button
              type='button'
              data-testid='field-translation-approve'
              variant='success'
              disabled={changedLanguageIds.length === 0 || hasChangedLanguageErrors}
              onClick={() => {
                handleSaveAll('approve')
              }}
            >
              Approve all changes
            </Button>
            <Button
              type='button'
              data-testid='field-translation-save'
              variant='primary'
              disabled={changedLanguageIds.length === 0 || hasChangedLanguageErrors}
              onClick={() => {
                handleSaveAll('submit')
              }}
            >
              Send changes for approval
            </Button>
          </>
        }
      >
        <div className='max-h-[calc(100vh-12rem)] overflow-y-auto p-4 flex flex-col gap-3'>
          <div className='rounded-md border border-bo-border-default bg-bo-gray-50 p-3'>
            <div className='min-w-0'>
              <div className='text-xs font-semibold uppercase tracking-wide text-bo-text-secondary mb-1'>
                English original
              </div>
              <div className='text-sm text-bo-text-primary wrap-break-word'>
                {sourceValue.trim() ? sourceValue : <EmptyTranslationValue />}
              </div>
              <div className='text-xs text-bo-text-muted mt-2'>{translationKey}</div>
            </div>
          </div>

          <div className='grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] gap-3'>
            {TARGET_LANGUAGES.map((lang, index) => {
              const languageModel = languageModels[index]
              if (!languageModel) return null

              const { isSubmitted, liveValue, value, differsFromLive, fieldStatus } = languageModel
              const error = languageErrors[lang.id]
              const hint = isUrl ? undefined : lengthHint(sourceValue, value)

              const sharedProps = {
                label: isSubmitted ? 'Submitted version' : 'Translation',
                'aria-label': `${lang.label} ${isSubmitted ? 'submitted version' : 'translation'}`,
                value,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                  setTranslations((prev) => ({ ...prev, [lang.id]: e.target.value }))
                },
                error,
                hint,
              }

              return (
                <div key={lang.id} className='rounded-lg border border-bo-border-default bg-white p-3 shadow-sm'>
                  <div className='mb-2 flex items-center justify-between gap-3'>
                    <div className='text-sm font-semibold text-bo-text-primary'>
                      {lang.flag} {lang.label}
                    </div>
                    <div className='flex items-center gap-2'>
                      {differsFromLive && (
                        <Button
                          type='button'
                          size='sm'
                          variant='ghost'
                          className='h-7 px-2'
                          data-testid='field-translation-revert'
                          aria-label={`Revert ${lang.label} to live version`}
                          onClick={() => {
                            setTranslations((prev) => ({ ...prev, [lang.id]: liveValue }))
                          }}
                        >
                          Revert to live
                        </Button>
                      )}
                      <StatusPill status={fieldStatus} />
                    </div>
                  </div>

                  {isSubmitted && (
                    <div className='mb-2 rounded-md border border-bo-border-default bg-bo-gray-50 p-2'>
                      <div className='mb-1 text-xs font-semibold uppercase tracking-wide text-bo-text-secondary'>
                        Live now
                      </div>
                      <ReadOnlyTranslationValue value={liveValue} />
                    </div>
                  )}

                  {isMultiline ? (
                    <Textarea {...sharedProps} rows={2} />
                  ) : (
                    <Input {...sharedProps} placeholder={isUrl ? 'https://...' : ''} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </Modal>
    </>
  )
}

interface TranslatableFieldProps {
  translation?: FieldTranslationButtonProps | null
  children: React.ReactNode
  className?: string
  buttonClassName?: string
}

/**
 * Renders the Translatable Field mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TranslatableField: React.FC<TranslatableFieldProps> = ({
  translation,
  children,
  className,
  buttonClassName,
}) => {
  if (!translation) return <>{children}</>

  return (
    <div className={cn('flex items-start gap-2', className)}>
      <div className='min-w-0 flex-1'>{children}</div>
      <FieldTranslationButton {...translation} className={cn('mt-6', buttonClassName)} />
    </div>
  )
}
