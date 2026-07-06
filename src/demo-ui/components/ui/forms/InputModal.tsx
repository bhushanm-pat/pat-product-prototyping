import React, { useState, useEffect } from 'react'
import { Modal } from '../feedback/Modal'
import { Button } from '../Button'
import { m as MotionEl } from 'motion/react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

interface InputModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (value: string) => void
  title: string
  message?: React.ReactNode
  initialValue?: string
  placeholder?: string
  confirmText?: string
  cancelText?: string
  allowEmpty?: boolean
  readOnly?: boolean
}

/**
 * Renders the Input Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const InputModal: React.FC<InputModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  initialValue = '',
  placeholder = '',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  allowEmpty = false,
  readOnly = false,
}) => {
  const [value, setValue] = useState(initialValue)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const confirmInProgressRef = React.useRef(false)
  const { clearTimeouts: clearFocusTimer, scheduleTimeout: scheduleFocusTimer } = useTimeoutRegistry()

  useEffect(() => {
    clearFocusTimer()
    if (!isOpen) return

    confirmInProgressRef.current = false
    setValue(initialValue)
    scheduleFocusTimer(() => {
      inputRef.current?.focus()
      if (readOnly) {
        inputRef.current?.select()
      }
    }, 100)

    return clearFocusTimer
  }, [isOpen, initialValue, readOnly, clearFocusTimer, scheduleFocusTimer])

  const handleConfirm = () => {
    if (!allowEmpty && !value.trim()) return
    if (confirmInProgressRef.current) return

    confirmInProgressRef.current = true
    try {
      onConfirm(value)
      onClose()
    } catch (error) {
      confirmInProgressRef.current = false
      throw error
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Stop propagation for all keys to prevent global shortcuts from firing
    e.stopPropagation()

    if (e.key === 'Enter') {
      handleConfirm()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width='max-w-md'>
      <div className='space-y-4'>
        {Boolean(message) && <div className='text-text-secondary text-sm'>{message}</div>}
        <div>
          <MotionEl.input
            ref={inputRef}
            type='text'
            aria-label={title}
            className={`w-full rounded-md border border-[var(--panel-border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-text-primary transition-all placeholder:text-text-muted focus:border-[var(--theme-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-muted)] ${readOnly ? 'cursor-text' : ''}`}
            data-modal-initial-focus
            data-testid='input-modal-input'
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              if (!readOnly) {
                setValue(e.target.value)
              }
            }}
            onKeyDown={handleKeyDown}
            readOnly={readOnly}
          />
        </div>
        <div className='flex justify-end gap-2 pt-2'>
          <Button data-testid='input-modal-cancel' variant='ghost' onClick={onClose} size='sm'>
            {cancelText}
          </Button>
          <Button
            data-testid='input-modal-confirm'
            variant='primary'
            onClick={handleConfirm}
            size='sm'
            disabled={!allowEmpty && !value.trim()}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
