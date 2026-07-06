import type { FC, ReactNode } from 'react'
import styles from './Field.module.css'
import {
  RetoolFieldTranslationButton,
  type RetoolFieldTranslationConfig,
} from '@/backoffice/retool/integration/translation'

/** Props for the <Field> layout wrapper (label + hint + error + control). */
export interface FieldProps {
  label: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: string | null
  children: ReactNode
  /** Optional right-aligned slot next to the label — char count, "of 100%", etc. */
  trailing?: ReactNode
  /** Optional local mock translation hook for fields backed by localized BE columns. */
  translation?: RetoolFieldTranslationConfig
  /**
   * Optional slug used to derive test ids like `field-hint-{slug}` and
   * `field-error-{slug}` so tests can target the hint/error text without
   * reaching for parent nodes.
   */
  slug?: string
}

/**
 * Field — layout wrapper that pairs a label + optional hint + optional error
 * with a form control. Label renders as uppercase, letter-spaced, ink-3 by
 * default so dense forms stay scannable. Pass `trailing` for char counts or
 * inline hints shown beside the label.
 */
export const Field: FC<FieldProps> = ({ label, htmlFor, hint, error, children, trailing, translation, slug }) => {
  const hasControls = trailing !== undefined || translation !== undefined
  const fallbackTranslationLabel = typeof label === 'string' ? label : (translation?.translationKey ?? 'Field')

  return (
    <div className={styles.field}>
      {hasControls ? (
        <div className={styles.fieldLabelRow}>
          <label className={styles.label} htmlFor={htmlFor}>
            {label}
          </label>
          <span className={styles.fieldControls}>
            {trailing !== undefined && (
              <span className={styles.fieldTrailing} data-testid={slug != null ? `field-trailing-${slug}` : undefined}>
                {trailing}
              </span>
            )}
            {translation !== undefined && (
              <RetoolFieldTranslationButton {...translation} fallbackLabel={fallbackTranslationLabel} />
            )}
          </span>
        </div>
      ) : (
        <label className={styles.label} htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {hint != null && (
        <span className={styles.hint} data-testid={slug != null ? `field-hint-${slug}` : undefined}>
          {hint}
        </span>
      )}
      <span className={styles.error} data-testid={slug != null ? `field-error-${slug}` : undefined}>
        {error ?? ' '}
      </span>
    </div>
  )
}
