import type { FC, ReactNode } from 'react'
import type { EditorStatus } from '@/backoffice/retool/shared/editor/editorChrome'
import styles from './EditorFooter.module.css'

/** Props for the in-surface editor footer. */
export interface EditorFooterProps {
  /** Editor-level state — drives the status text + colour. */
  status?: EditorStatus
  /** Single-line helper copy shown next to the status icon. */
  statusHint?: string
  /** Left slot — typically a ghost Cancel button. */
  left?: ReactNode
  /** Right slot — typically the primary Save button. */
  right?: ReactNode
  /** Pre-save block rendered above the action bar inside the footer
   *  surface — typically a `<Banner tone="checklist">` listing issues
   *  the user must resolve before save can succeed. Hidden when omitted. */
  checklist?: ReactNode
  /** Root test id. */
  'data-testid': string
}

const STATUS_ICON: Record<EditorStatus, string> = {
  idle: '○',
  dirty: '●',
  saving: '…',
  saved: '✓',
  invalid: '!',
}

const STATUS_CLASS: Partial<Record<EditorStatus, keyof typeof styles>> = {
  saving: 'editorFooterStatusSaving',
  saved: 'editorFooterStatusSaved',
  invalid: 'editorFooterStatusInvalid',
}

/**
 * EditorFooter — the bottom strip of an `EditorSurface`. Mirrors
 * `EmbeddedHeader` visually (same surface colour, same horizontal rhythm,
 * bottom-rounded to match the header's top rounding) so the editor card
 * reads as one continuous surface. Composes top-down:
 *
 *   ┌─ checklist slot (optional, e.g. <Banner tone="checklist">)
 *   └─ action bar: {statusIcon + statusHint} · {left} · spacer · {right}
 *
 * The `status` prop drives the icon + colour via `computeEditorBarStatus`.
 */
export const EditorFooter: FC<EditorFooterProps> = ({
  status = 'idle',
  statusHint,
  left,
  right,
  checklist,
  'data-testid': testid,
}) => {
  const statusCls = [styles.editorFooterStatus]
  const modCls = STATUS_CLASS[status]
  if (modCls !== undefined) statusCls.push(styles[modCls] ?? '')
  return (
    <footer className={styles.editorFooter} data-testid={testid}>
      {checklist !== undefined && (
        <div className={styles.editorFooterChecklistWrap} data-testid={`${testid}-checklist`}>
          {checklist}
        </div>
      )}
      <div className={styles.editorFooterBar} data-testid={`${testid}-bar`}>
        <div className={statusCls.join(' ').trim()} data-testid={`${testid}-status`} data-status={status}>
          <span className={styles.editorFooterStatusIcon} aria-hidden='true' data-testid={`${testid}-status-icon`}>
            {STATUS_ICON[status]}
          </span>
          {statusHint !== undefined && statusHint.length > 0 && (
            <span data-testid={`${testid}-status-hint`}>{statusHint}</span>
          )}
        </div>
        {left !== undefined && (
          <div className={styles.editorFooterLeft} data-testid={`${testid}-left`}>
            {left}
          </div>
        )}
        <div className={styles.editorFooterSpacer} />
        {right !== undefined && (
          <div className={styles.editorFooterRight} data-testid={`${testid}-right`}>
            {right}
          </div>
        )}
      </div>
    </footer>
  )
}
