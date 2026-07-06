import { saveDisabledReason } from '@/backoffice/retool/shared/editor/editorChrome'
import { Button, type ButtonVariant } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import type { FC, ReactNode } from 'react'
import styles from './EditorFooterActions.module.css'

/** Props for the shared Cancel + Save footer combo. */
export interface EditorFooterActionsProps {
  /** Mirrors `SaveState.isSaving` — disables Save and drives the title copy. */
  isSaving: boolean
  /** Entity-level validity; disables Save when false. */
  isValid: boolean
  /** Whether the form has unsaved changes; feeds the disabled-reason tooltip. */
  dirty: boolean
  /** Optional validation issue count — feeds the disabled-reason tooltip. */
  issueCount?: number
  /** Save-button label. Compose with `editorSaveLabel(...)`. */
  saveLabel: string
  /** Cancel-button label. Defaults to "Cancel". */
  cancelLabel?: string
  /** Cancel-button variant. Defaults to "ghost"; editors that want a
   *  more prominent cancel (e.g. inline edit panels) pass "secondary". */
  cancelVariant?: ButtonVariant
  /**
   * Optional secondary actions (e.g. Duplicate, Remove instances) rendered
   * in the same right group, immediately before Cancel + Save. A thin
   * vertical divider separates them from the primary pair so the visual
   * grouping reads as "secondary | primary". Pass a fragment with one or
   * more `<Button>`s; nothing else renders when omitted.
   */
  extraActions?: ReactNode

  onCancel: () => void
  onSave: () => void
  /** Prefix for the two buttons' test ids. Defaults to "editor" →
   *  "editor-cancel" + "editor-save". */
  testIdPrefix?: string
}

/**
 * EditorFooterActions — the right-side action group every editor's footer
 * renders: optional secondary actions, then Cancel + Save. Encapsulates:
 *
 *  - The "save is disabled" rules (`!isValid || isSaving`) and the tooltip
 *    built by `saveDisabledReason`.
 *  - The cancel-variant switch so every editor shares the same primitive.
 *  - An `extraActions` slot for secondary actions (Duplicate, Remove
 *    instances, …) laid out in the same group with a divider — keeps every
 *    footer button on the right side without hand-rolled layout code.
 *
 * Pass as the `right` slot of `<EditorFooter>`. Fragment output — no wrapper
 * element so the parent controls spacing.
 */
export const EditorFooterActions: FC<EditorFooterActionsProps> = ({
  isSaving,
  isValid,
  dirty,
  issueCount = 0,
  saveLabel,
  cancelLabel = 'Cancel',
  cancelVariant = 'ghost',
  extraActions,
  onCancel,
  onSave,
  testIdPrefix = 'editor',
}) => {
  const saveDisabled = !isValid || isSaving
  const cancelTestId = `${testIdPrefix}-cancel`
  const saveTestId = `${testIdPrefix}-save`
  const hasExtras = extraActions !== undefined && extraActions !== null && extraActions !== false
  return (
    <>
      {hasExtras && (
        <>
          <span className={styles.editorFooterExtras} data-testid={`${testIdPrefix}-extras`}>
            {extraActions}
          </span>
          <span
            className={styles.editorFooterDivider}
            aria-hidden='true'
            data-testid={`${testIdPrefix}-extras-divider`}
          />
        </>
      )}
      <Button data-testid={cancelTestId} variant={cancelVariant} onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button
        data-testid={saveTestId}
        variant='primary'
        disabled={saveDisabled}
        onClick={onSave}
        title={saveDisabledReason({
          isSaving,
          isValid,
          dirty,
          issueCount,
        })}
      >
        {saveLabel}
      </Button>
    </>
  )
}
