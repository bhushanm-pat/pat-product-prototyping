import { type FC, type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Modal } from '@/backoffice/retool/shared/ui/primitives/Modal/Modal'

/** Tone drives the confirm button variant + modal chrome. */
export type ConfirmDialogTone = 'warning' | 'danger' | 'neutral'

/** Props for the shared ConfirmDialog primitive. */
export interface ConfirmDialogProps {
  /** Controls visibility. */
  open: boolean
  /** Dialog title. */
  title: string
  /** Body copy — accepts a string or rich nodes. */
  children: ReactNode
  /** Fired when the user confirms the action. */
  onConfirm: () => void
  /** Fired on backdrop click, ESC, or the Cancel button. */
  onCancel: () => void
  /** Label for the primary button. Defaults to "Continue". */
  confirmLabel?: string
  /** Label for the secondary button. Defaults to "Cancel". */
  cancelLabel?: string
  /** Visual tone. `warning` (default) = amber; `danger` = red primary;
   *  `neutral` = plain indigo. */
  tone?: ConfirmDialogTone
  /** Root testid. Defaults to 'confirm-dialog'. */
  'data-testid'?: string
}

/**
 * ConfirmDialog — replaces `window.confirm` across the editor library. Wraps
 * the `Modal` primitive with a two-button action row so every leave-dirty /
 * discard / destructive prompt looks and behaves identically. Pair with
 * `useConfirmDialog` for imperative `await ask()` ergonomics.
 */
export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  title,
  children,
  onConfirm,
  onCancel,
  confirmLabel = 'Continue',
  cancelLabel = 'Cancel',
  tone = 'warning',
  'data-testid': testid = 'confirm-dialog',
}) => {
  const confirmVariant = tone === 'danger' ? 'danger' : 'primary'
  const modalVariant = tone === 'neutral' ? 'default' : 'confirm'
  return (
    <Modal
      open={open}
      title={title}
      onDismiss={onCancel}
      variant={modalVariant}
      size='sm'
      data-testid={testid}
      actions={
        <>
          <Button variant='ghost' onClick={onCancel} data-testid={`${testid}-cancel`}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} data-testid={`${testid}-confirm`} autoFocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}
