import React, { useCallback, useEffect, useId, useRef } from 'react'
import { IconButton } from '../IconButton'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { sx } from '@/shared/utils/sx'

let bodyScrollLockCount = 0
let previousBodyOverflow = ''

/** Props for Modal component */
interface ModalProps {
  /** Whether the modal is visible */
  isOpen: boolean
  /** Callback when the modal should be closed */
  onClose: () => void
  /** Title displayed in the modal header */
  title: string
  /** Modal content */
  children: React.ReactNode
  /** Optional Tailwind width class (default: 'max-w-md') */
  width?: string
  /** Prevents backdrop/Escape/header-close dismissal while async work is in progress */
  closeDisabled?: boolean
  /** Optional element rendered before the close button */
  headerRight?: React.ReactNode
  /** Optional body class override */
  bodyClassName?: string
  /** Optional test ID for testing */
  'data-testid'?: string
}

/**
 * Accessible modal dialog component using native HTML dialog element.
 * Provides built-in focus trapping, Escape key handling, and backdrop.
 * Manages body scroll prevention and focus restoration.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  width = 'max-w-md',
  closeDisabled = false,
  headerRight,
  bodyClassName = 'p-4 max-h-[80vh] overflow-y-auto custom-scrollbar',
  'data-testid': dataTestId,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previousActiveElementRef = useRef<HTMLElement | null>(null)
  const propCloseInProgressRef = useRef(false)
  const closeDisabledRef = useRef(closeDisabled)
  const isOpenRef = useRef(isOpen)
  const onCloseRef = useRef(onClose)
  const titleId = useId()

  closeDisabledRef.current = closeDisabled
  isOpenRef.current = isOpen
  onCloseRef.current = onClose

  const restoreFocus = useCallback(() => {
    const prevElement = previousActiveElementRef.current
    if (prevElement && document.body.contains(prevElement)) prevElement.focus()
  }, [])

  // Sync dialog open state with isOpen prop
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      previousActiveElementRef.current = document.activeElement as HTMLElement
      openDialog(dialog)
      focusInitialDialogControl(dialog)
    } else if (!isOpen && dialog.open) {
      propCloseInProgressRef.current = true
      closeDialog(dialog)
    }
  }, [isOpen])

  // Handle native dialog close event (Escape key, form submission)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      if (propCloseInProgressRef.current) {
        propCloseInProgressRef.current = false
        restoreFocus()
        return
      }
      if (closeDisabledRef.current) {
        if (isOpenRef.current && !dialog.open) openDialog(dialog)
        return
      }
      onCloseRef.current()
      restoreFocus()
    }

    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('close', handleClose)
    }
  }, [restoreFocus])

  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      if (!dialog?.open) return
      propCloseInProgressRef.current = true
      closeDialog(dialog)
      restoreFocus()
    }
  }, [restoreFocus])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen) return

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof Node) || dialog.contains(target)) return
      focusInitialDialogControl(dialog)
    }

    document.addEventListener('focusin', handleFocusIn)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
    }
  }, [isOpen])

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    // Only close if clicking directly on the dialog backdrop (not content)
    if (!closeDisabled && e.target === dialogRef.current) {
      onClose()
    }
  }

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!isOpen) return

    return lockBodyScroll()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      onCancel={(event) => {
        if (closeDisabled) event.preventDefault()
      }}
      onKeyDown={handleDialogTabKey}
      className={`${width} w-full p-0 bg-transparent border-none rounded-lg backdrop:bg-[var(--bg-app)]/50 backdrop:backdrop-blur-sm open:animate-in open:zoom-in-95 open:fade-in duration-200`}
      style={sx({ margin: 'auto' })}
      data-testid={dataTestId}
    >
      <div className='pointer-events-auto overflow-hidden rounded-lg border border-[var(--panel-border)] bg-panel shadow-2xl'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-[var(--panel-border)] bg-[var(--panel-header)] px-4 py-3'>
          <h2 id={titleId} className='text-sm font-bold text-text-primary tracking-wide uppercase'>
            {title}
          </h2>
          <div className='flex items-center gap-2'>
            {headerRight}
            <IconButton
              ariaLabel='Close modal'
              className='p-1'
              data-testid='demo-modal-close'
              disabled={closeDisabled}
              onClick={onClose}
            >
              <Icon name='cross' size={16} />
            </IconButton>
          </div>
        </div>

        {/* Body */}
        <div className={bodyClassName}>{children}</div>
      </div>
    </dialog>
  )
}

function openDialog(dialog: HTMLDialogElement): void {
  if (typeof dialog.showModal === 'function') {
    dialog.showModal()
    return
  }
  dialog.setAttribute('open', '')
}

function closeDialog(dialog: HTMLDialogElement): void {
  if (typeof dialog.close === 'function') {
    dialog.close()
    return
  }
  dialog.removeAttribute('open')
  dialog.dispatchEvent(new Event('close'))
}

function lockBodyScroll(): () => void {
  if (bodyScrollLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  bodyScrollLockCount += 1

  return () => {
    bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1)
    if (bodyScrollLockCount === 0) {
      document.body.style.overflow = previousBodyOverflow
      previousBodyOverflow = ''
    }
  }
}

function focusInitialDialogControl(dialog: HTMLDialogElement): void {
  if (!dialog.open) return
  const marked = dialog.querySelector<HTMLElement>('[data-modal-initial-focus]:not(:disabled)')
  if (marked !== null) {
    marked.focus()
    return
  }
  const control = findFocusableDialogElements(dialog).find((element) => element.hasAttribute('autofocus'))
  const target = control ?? findFocusableDialogElements(dialog)[0]
  target?.focus()
}

function findFocusableDialogElements(dialog: HTMLDialogElement): HTMLElement[] {
  return Array.from(
    dialog.querySelectorAll<HTMLElement>(
      [
        'button:not(:disabled)',
        'input:not(:disabled)',
        'select:not(:disabled)',
        'textarea:not(:disabled)',
        'a[href]',
        '[data-modal-initial-focus]:not(:disabled)',
        '[tabindex]:not([tabindex="-1"])',
      ].join(', '),
    ),
  ).filter((element) => element.getAttribute('aria-hidden') !== 'true')
}

function handleDialogTabKey(event: React.KeyboardEvent<HTMLDialogElement>): void {
  if (event.key !== 'Tab') return
  const dialog = event.currentTarget
  const focusable = findFocusableDialogElements(dialog)
  if (focusable.length === 0) return
  const currentIndex = focusable.indexOf(document.activeElement as HTMLElement)
  const nextIndex = event.shiftKey
    ? currentIndex <= 0
      ? focusable.length - 1
      : currentIndex - 1
    : currentIndex >= focusable.length - 1
      ? 0
      : currentIndex + 1
  event.preventDefault()
  focusable[nextIndex]?.focus()
}
