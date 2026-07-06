import { createContext, use, type ReactElement, type ReactNode } from 'react'
import { FieldTranslationButton } from '@/backoffice/components/pages/FieldTranslationButton'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'

export interface RetoolFieldTranslationConfig {
  translationKey: string
  label?: string
  sourceValue: string | number | null | undefined
  isUrl?: boolean
  isMultiline?: boolean
}

interface RetoolTranslationProviderProps {
  adapter?: TranslationAdapter | null
  children: ReactNode
}

interface RetoolFieldTranslationButtonProps extends RetoolFieldTranslationConfig {
  fallbackLabel: string
}

const RetoolTranslationContext = createContext<TranslationAdapter | null>(null)

/** Provides field-level translation workflow hooks to copied Retool editors. */
export function RetoolTranslationProvider({ adapter, children }: RetoolTranslationProviderProps): ReactElement {
  return <RetoolTranslationContext value={adapter ?? null}>{children}</RetoolTranslationContext>
}

function useRetoolTranslationAdapter(): TranslationAdapter | null {
  return use(RetoolTranslationContext)
}

/** Renders the local prototype translation button when an editor has a translation adapter. */
export function RetoolFieldTranslationButton({
  translationKey,
  label,
  sourceValue,
  isUrl,
  isMultiline,
  fallbackLabel,
}: RetoolFieldTranslationButtonProps): ReactElement | null {
  const adapter = useRetoolTranslationAdapter()
  if (adapter === null) return null

  return (
    <FieldTranslationButton
      {...adapter}
      translationKey={translationKey}
      label={label ?? fallbackLabel}
      sourceValue={sourceValue == null ? '' : String(sourceValue)}
      isUrl={isUrl}
      isMultiline={isMultiline}
    />
  )
}
