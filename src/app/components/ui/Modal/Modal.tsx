/**
 * Modal Component
 *
 * A flexible modal/dialog component with:
 * - Portal rendering for proper stacking
 * - Backdrop with blur effect (matching native PlayFame: backdrop-filter: blur(4px))
 * - Grow/scale animation (scale 0.3 → 1 over 200ms) by default; popups
 *   launched from a home feature icon use the configured open/close
 *   animation (see ModalOpenAnimator)
 * - Focus trap for accessibility
 * - ESC key to close
 * - Click outside to close
 * - Compound components: Modal.Content, Modal.Header, Modal.Footer
 *
 * @example
 * ```tsx
 * <Modal isOpen={isOpen} onClose={handleClose}>
 *   <Modal.Content>
 *     <Modal.Header>Title</Modal.Header>
 *     <p>Modal body content</p>
 *     <Modal.Footer>
 *       <Button onClick={handleClose}>Close</Button>
 *     </Modal.Footer>
 *   </Modal.Content>
 * </Modal>
 * ```
 */

import { usePortalTarget } from '@/app/providers'
import { CloseButton } from '@/app/components/shared/CloseButton'
import { ModalOpenCycle } from '@/app/components/ui/Modal/ModalOpenAnimator'
import { cn } from '@/app/utils/cn'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { AnimatePresence, LazyMotion, domAnimation } from 'motion/react'
import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  use,
} from 'react'
import { createPortal } from 'react-dom'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export interface ModalProps {
  /** Whether the modal is open */
  isOpen: boolean
  /** Callback when modal should close */
  onClose: () => void
  /** Modal size preset */
  size?: ModalSize
  /** Whether to show close button */
  showCloseButton?: boolean
  /** Whether clicking backdrop closes modal */
  closeOnBackdropClick?: boolean
  /** Whether pressing ESC closes modal */
  closeOnEscape?: boolean
  /** Whether to lock body scroll when open */
  lockScroll?: boolean
  /** Initial focus element ref */
  initialFocusRef?: React.RefObject<HTMLElement>
  /** Children to render inside modal */
  children: ReactNode
  /** Custom className for backdrop */
  backdropClassName?: string
  /** Custom className for close button */
  closeButtonClassName?: string
  /** z-index for the modal */
  zIndex?: number
  /** Use fully opaque background instead of semi-transparent (default: false) */
  opaqueBackdrop?: boolean
  /** No backdrop - transparent background and allows interaction with page below (default: false) */
  noBackdrop?: boolean
}

export interface ModalContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export interface ModalHeaderProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
}

export interface ModalFooterProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
}

/* -----------------------------------------------------------------------------
 * Context
 * -------------------------------------------------------------------------- */

interface ModalContextValue {
  onClose: () => void
  showCloseButton: boolean
  closeButtonClassName?: string
}

const ModalContext = createContext<ModalContextValue | null>(null)

const useModalContext = () => {
  const context = use(ModalContext)
  if (!context) {
    throw new Error('Modal compound components must be used within a Modal')
  }
  return context
}

/* -----------------------------------------------------------------------------
 * Size Mappings
 * -------------------------------------------------------------------------- */

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-none', // No max-width constraint - content controls width
}

/* -----------------------------------------------------------------------------
 * Focus Trap Hook
 * -------------------------------------------------------------------------- */

const useFocusTrap = (
  isOpen: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
  initialFocusRef?: React.RefObject<HTMLElement>,
) => {
  const previousActiveElementRef = useRef<Element | null>(null)
  const { clearTimeouts: clearFocusTimer, scheduleTimeout: scheduleFocusTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (!isOpen) return
    clearFocusTimer()

    // Store currently focused element
    previousActiveElementRef.current = document.activeElement

    // Focus initial element or first focusable
    const focusInitial = () => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus()
      } else if (containerRef.current) {
        const focusable = containerRef.current.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        focusable?.focus()
      }
    }

    // Small delay to ensure DOM is ready
    scheduleFocusTimer(focusInitial, 10)

    return () => {
      clearFocusTimer()
      // Restore focus on unmount - validate element is still in DOM
      if (
        previousActiveElementRef.current instanceof HTMLElement &&
        document.body.contains(previousActiveElementRef.current)
      ) {
        previousActiveElementRef.current.focus()
      }
    }
  }, [isOpen, containerRef, initialFocusRef, clearFocusTimer, scheduleFocusTimer])

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'Tab' || !containerRef.current) return

      const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )

      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]
      if (!firstElement || !lastElement) return

      // Shift+Tab from first element → go to last
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault()
        lastElement.focus()
      }
      // Tab from last element → go to first
      else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault()
        firstElement.focus()
      }
    },
    [containerRef],
  )

  return { handleKeyDown }
}

/* -----------------------------------------------------------------------------
 * Scroll Lock Hook
 * -------------------------------------------------------------------------- */

const useScrollLock = (isOpen: boolean, lockScroll: boolean) => {
  useEffect(() => {
    if (!lockScroll || !isOpen) return

    const originalOverflow = document.body.style.overflow
    const originalPaddingRight = document.body.style.paddingRight

    // Get scrollbar width
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${String(scrollbarWidth)}px`
    }

    return () => {
      document.body.style.overflow = originalOverflow
      document.body.style.paddingRight = originalPaddingRight
    }
  }, [isOpen, lockScroll])
}

/* -----------------------------------------------------------------------------
 * Modal Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function Modal({
  isOpen,
  onClose,
  size = 'full',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  lockScroll = true,
  initialFocusRef,
  children,
  backdropClassName,
  closeButtonClassName,
  zIndex = 100,
  opaqueBackdrop = false,
  noBackdrop = false,
}: ModalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { handleKeyDown } = useFocusTrap(isOpen, containerRef, initialFocusRef)
  const portalTarget = usePortalTarget()

  useScrollLock(isOpen, lockScroll)

  // Handle ESC key
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return

    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, closeOnEscape, onClose])

  // Handle backdrop click
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnBackdropClick && e.target === e.currentTarget) {
        onClose()
      }
    },
    [closeOnBackdropClick, onClose],
  )

  const contextValue: ModalContextValue = {
    onClose,
    showCloseButton,
    closeButtonClassName,
  }

  // Don't render if no portal target
  if (typeof document === 'undefined') return null

  return createPortal(
    <LazyMotion features={domAnimation}>
      <AnimatePresence mode='wait'>
        {isOpen && (
          <ModalContext value={contextValue}>
            <ModalOpenCycle
              containerRef={containerRef}
              backdropClassName={cn(
                // Absolute positioning within PlayFame container (not fixed to viewport)
                'absolute inset-0',
                // Allow vertical scrolling, prevent horizontal scrolling, hide scrollbar
                'overflow-y-auto overflow-x-hidden scrollbar-hide',
                // Pointer events: noBackdrop allows clicks through to page below
                noBackdrop ? 'pointer-events-none' : 'pointer-events-auto',
                // Background: noBackdrop is transparent, opaque uses base-0, default is the
                // per-brand dialog backdrop token (base-0 is a brand accent on some brands,
                // e.g. spindoo's is bright magenta — using it as a scrim renders pink).
                noBackdrop
                  ? 'bg-transparent'
                  : opaqueBackdrop
                    ? 'bg-[var(--color-base-0)]'
                    : 'bg-[var(--color-dialog-backdrop)]',
                backdropClassName,
              )}
              zIndex={zIndex}
              onBackdropClick={handleBackdropClick}
              onKeyDown={handleKeyDown}
              contentClassName={cn(
                'relative w-full',
                sizeClasses[size],
                // Re-enable pointer events on content when backdrop has pointer-events-none
                noBackdrop && 'pointer-events-auto',
              )}
            >
              {children}
            </ModalOpenCycle>
          </ModalContext>
        )}
      </AnimatePresence>
    </LazyMotion>,
    portalTarget,
  )
}

/* -----------------------------------------------------------------------------
 * Modal.Content
 * -------------------------------------------------------------------------- */

function ModalContent({ children, className, ...props }: ModalContentProps) {
  const { showCloseButton, onClose, closeButtonClassName } = useModalContext()

  return (
    <div
      data-testid='modal-content'
      className={cn(
        'relative',
        // Center content narrower than the size wrapper (e.g. fixed-width
        // dialogs inside a wider max-w class) instead of leaving it flush-left.
        'mx-auto',
        // Use 100% height minus padding - works within container context
        'max-h-[calc(100%-40px)]',
        'overflow-visible',
        className,
      )}
      {...props}
    >
      {showCloseButton && (
        <CloseButton
          data-testid='modal-close-modal'
          onClick={onClose}
          className={closeButtonClassName}
          aria-label='Close modal'
        />
      )}
      {children}
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Modal.Header
 * -------------------------------------------------------------------------- */

function ModalHeader({ children, className, ...props }: ModalHeaderProps) {
  return (
    <header className={cn('relative flex flex-col items-center text-center', 'shrink-0', className)} {...props}>
      {children}
    </header>
  )
}

/* -----------------------------------------------------------------------------
 * Modal.Footer
 * -------------------------------------------------------------------------- */

function ModalFooter({ children, className, ...props }: ModalFooterProps) {
  return (
    <footer className={cn('mt-auto text-center', className)} {...props}>
      {children}
    </footer>
  )
}

/* -----------------------------------------------------------------------------
 * Compound Component Assignment
 * -------------------------------------------------------------------------- */

Modal.Content = ModalContent
Modal.Header = ModalHeader
Modal.Footer = ModalFooter

export default Modal
