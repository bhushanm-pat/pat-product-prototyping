import { useEffect, type FC, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Modal.module.css'

/** Supported dialog widths. `sm` = 520px (legacy confirms), `md` = 720px,
 *  `lg` = 880px, `xl` = 1080px (data-dense pickers). */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

/** Props for the shared <Modal> primitive. */
export interface ModalProps {
  /**
   * Logical role — `confirm` adds the warning chrome (matches prod
   * LoyaltySystemsConfirmDeactivationModal.rsx visual language).
   */
  variant?: 'default' | 'confirm'
  /** Dialog width preset. Defaults to `sm`. */
  size?: ModalSize
  /** Title rendered in the header slot. */
  title: string
  /** Hide the modal entirely. */
  open: boolean
  /** Escape key / backdrop click handler. `null` disables dismissal
   *  and hides the header × button. */
  onDismiss?: (() => void) | null
  /** Body content. */
  children: ReactNode
  /** Right-aligned action row (buttons). */
  actions?: ReactNode
  'data-testid': string
}

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: styles.modalDialogSm,
  md: styles.modalDialogMd,
  lg: styles.modalDialogLg,
  xl: styles.modalDialogXl,
}

/**
 * Modal primitive — the one place in the codebase that renders a blocking
 * dialog with backdrop. No feature-specific styling lives here; callers pass
 * their own action buttons and body content.
 */
export const Modal: FC<ModalProps> = ({
  variant = 'default',
  size = 'sm',
  title,
  open,
  onDismiss,
  children,
  actions,
  'data-testid': testid,
}) => {
  useEffect(() => {
    if (!open || onDismiss == null) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onDismiss])

  if (!open) return null

  const dialogClass = cx(styles.modalDialog, SIZE_CLASS[size], variant === 'confirm' && styles.modalDialogConfirm)

  return (
    <div
      className={styles.modalBackdrop}
      role='dialog'
      aria-modal='true'
      aria-labelledby={`${testid}-title`}
      data-testid={testid}
      onClick={(e) => {
        if (e.target === e.currentTarget && onDismiss != null) onDismiss()
      }}
    >
      <div className={dialogClass}>
        <div className={styles.modalHeader}>
          <h3 id={`${testid}-title`} className={styles.modalTitle}>
            {title}
          </h3>
          {onDismiss != null && (
            <button
              type='button'
              className={styles.modalClose}
              aria-label='Close'
              data-testid={`${testid}-close`}
              onClick={onDismiss}
            >
              <X size={18} strokeWidth={2.75} aria-hidden='true' focusable='false' />
            </button>
          )}
        </div>
        <div className={styles.modalBody}>{children}</div>
        {actions !== undefined && <div className={styles.modalActions}>{actions}</div>}
      </div>
    </div>
  )
}
