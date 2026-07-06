import React, { useState, useRef, useEffect, useCallback, memo } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { Icon } from '../Icon'
import { Button } from '../Button'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { resolveInlineEditSave } from './InlineEdit.model'

export interface InlineEditProps {
  /** Current value to display */
  value: string
  /** Callback when value is saved */
  onSave: (newValue: string) => void
  /** Optional callback when edit is cancelled */
  onCancel?: () => void
  /** Placeholder text for the input */
  placeholder?: string
  /** Whether the edit button is disabled */
  disabled?: boolean
  /** Additional class name for the container */
  className?: string
  /** Additional class name for the display text */
  textClassName?: string
  /** Aria label for the edit button */
  editButtonAriaLabel?: string
  /** Aria label for the edit input */
  inputAriaLabel?: string
  /** Validate the input value - return error message or undefined if valid */
  validate?: (value: string) => string | undefined
  /** Whether to select all text when entering edit mode */
  selectAllOnEdit?: boolean
  /** Hide the built-in edit button (use with onEditingChange for external trigger) */
  hideEditButton?: boolean
  /** Controlled editing state - when provided, component becomes controlled */
  isEditing?: boolean
  /** Callback when editing state changes (for controlled mode or external awareness) */
  onEditingChange?: (isEditing: boolean) => void
}

/**
 * InlineEdit component for editing text values inline.
 * Shows a pencil icon button that switches to an input field when clicked.
 * Supports keyboard navigation (Enter to save, Escape to cancel).
 */
export const InlineEdit: React.FC<InlineEditProps> = memo(
  ({
    value,
    onSave,
    onCancel,
    placeholder = 'Enter value...',
    disabled = false,
    className = '',
    textClassName = '',
    editButtonAriaLabel = 'Edit',
    inputAriaLabel,
    validate,
    selectAllOnEdit = true,
    hideEditButton = false,
    isEditing: controlledIsEditing,
    onEditingChange,
  }) => {
    const [internalIsEditing, setInternalIsEditing] = useState(false)
    // Support both controlled and uncontrolled modes
    const isEditing = controlledIsEditing ?? internalIsEditing
    const setIsEditing = useCallback(
      (editing: boolean) => {
        setInternalIsEditing(editing)
        onEditingChange?.(editing)
      },
      [onEditingChange],
    )

    const [editValue, setEditValue] = useState(value)
    const [error, setError] = useState<string | undefined>()
    const inputRef = useRef<HTMLInputElement>(null)
    const disabledCancelNotifiedRef = useRef(false)
    const errorId = React.useId()
    const isActiveEditing = isEditing && !disabled

    // Update editValue when value prop changes (external update)
    useEffect(() => {
      if (!isActiveEditing) {
        setEditValue(value)
      }
    }, [value, isActiveEditing])

    useEffect(() => {
      if (!disabled || !isEditing) {
        disabledCancelNotifiedRef.current = false
        return
      }
      if (disabledCancelNotifiedRef.current) return

      disabledCancelNotifiedRef.current = true
      setIsEditing(false)
      setEditValue(value)
      setError(undefined)
      onCancel?.()
    }, [disabled, isEditing, onCancel, setIsEditing, value])

    // Handle controlled editing state - initialize editValue when entering edit mode externally
    // Only sync when in controlled mode (controlledIsEditing is explicitly provided)
    useEffect(() => {
      // Only act when in controlled mode (controlledIsEditing is explicitly true or false, not undefined)
      if (controlledIsEditing === undefined) return

      if (controlledIsEditing && !internalIsEditing) {
        setEditValue(value)
        setError(undefined)
        setInternalIsEditing(true)
      } else if (!controlledIsEditing && internalIsEditing) {
        setInternalIsEditing(false)
      }
    }, [controlledIsEditing, internalIsEditing, value])

    // Focus and select input when entering edit mode
    useEffect(() => {
      if (isActiveEditing && inputRef.current) {
        inputRef.current.focus()
        if (selectAllOnEdit) {
          inputRef.current.select()
        }
      }
    }, [isActiveEditing, selectAllOnEdit])

    // Native capture-phase keyboard listener to intercept events before they reach
    // window-level listeners (useKeyboardShortcuts, useCameraMovement).
    // This is necessary because those listeners fire during the bubbling phase,
    // but React's synthetic events might not stop them in time.
    useEffect(() => {
      if (!isActiveEditing) return

      const input = inputRef.current
      if (!input) return

      const handleNativeKeyDown = (e: KeyboardEvent) => {
        // Stop all keyboard events from propagating when editing
        // This prevents global shortcuts from firing while typing
        e.stopPropagation()
      }

      // Use capture phase to intercept before bubbling phase listeners
      input.addEventListener('keydown', handleNativeKeyDown, { capture: true })

      return () => {
        input.removeEventListener('keydown', handleNativeKeyDown, { capture: true })
      }
    }, [isActiveEditing])

    const handleStartEdit = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        e.preventDefault()
        if (disabled) return
        soundManager.playClick()
        setEditValue(value)
        setError(undefined)
        setIsEditing(true)
      },
      [disabled, value, setIsEditing],
    )

    const handleSave = useCallback(
      (e?: React.MouseEvent) => {
        e?.stopPropagation()
        e?.preventDefault()
        const saveResult = resolveInlineEditSave({ disabled, editValue, currentValue: value, validate })

        if (saveResult.kind === 'disabled') {
          return
        }

        if (saveResult.kind === 'invalid' || saveResult.kind === 'empty') {
          setError(saveResult.error)
          soundManager.playSnap()
          return
        }

        soundManager.playClick()
        setIsEditing(false)
        setError(undefined)

        // Only call onSave if value actually changed
        if (saveResult.kind === 'changed') {
          onSave(saveResult.value)
        }
      },
      [disabled, editValue, validate, value, onSave, setIsEditing],
    )

    const handleCancel = useCallback(
      (e?: React.MouseEvent) => {
        e?.stopPropagation()
        e?.preventDefault()
        soundManager.playClick()
        setIsEditing(false)
        setEditValue(value)
        setError(undefined)
        onCancel?.()
      },
      [value, onCancel, setIsEditing],
    )

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        // Stop propagation for ALL keys to prevent global shortcuts from firing
        // This is critical because window-level keyboard listeners (useKeyboardShortcuts,
        // useCameraMovement) would otherwise intercept keys even when typing in input
        e.stopPropagation()

        if (e.key === 'Enter') {
          e.preventDefault()
          handleSave()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          handleCancel()
        }
      },
      [handleSave, handleCancel],
    )

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditValue(e.target.value)
        // Clear error when user types
        if (error) {
          setError(undefined)
        }
      },
      [error],
    )

    /** Stop propagation when clicking on the editing container */
    const handleContainerClick = useCallback(
      (e: React.MouseEvent) => {
        if (isActiveEditing) {
          e.stopPropagation()
          e.preventDefault()
        }
      },
      [isActiveEditing],
    )

    return (
      <div
        data-testid='inline-edit-container-click'
        className={`inline-flex items-center gap-1 min-w-0 ${className}`}
        onClick={handleContainerClick}
      >
        <AnimatePresence mode='wait' initial={false}>
          {isActiveEditing ? (
            <m.div
              key='editing'
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className='flex items-center gap-1 min-w-0 flex-1'
            >
              <div className='flex flex-col min-w-0 flex-1'>
                <m.input
                  ref={inputRef}
                  type='text'
                  aria-label={inputAriaLabel ?? editButtonAriaLabel}
                  aria-describedby={error ? errorId : undefined}
                  aria-invalid={error ? true : undefined}
                  value={editValue}
                  disabled={disabled}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  className={`
                  w-full min-w-0 bg-glass border rounded px-2 py-1 text-sm transition-all duration-200
                  ${
                    error
                      ? 'border-border-danger focus:border-[var(--text-danger)] focus:ring-1 focus:ring-[var(--border-danger)]'
                      : 'border-[var(--border-subtle)] focus:border-accent focus:ring-1 focus:ring-accent/50'
                  }
                  focus:outline-none focus:bg-[var(--bg-active)]
                  text-text-primary
                `}
                  animate={error ? { x: [-2, 2, -2, 2, 0] } : {}}
                  transition={{ duration: 0.3 }}
                />
                <AnimatePresence>
                  {error && (
                    <m.span
                      id={errorId}
                      data-testid='inline-edit-alert'
                      role='alert'
                      aria-live='polite'
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className='mt-0.5 text-[10px] text-text-danger'
                    >
                      {error}
                    </m.span>
                  )}
                </AnimatePresence>
              </div>

              <Button
                data-testid='inline-edit-save'
                variant='ghost'
                size='icon'
                onClick={(e) => {
                  handleSave(e)
                }}
                disabled={disabled}
                className='shrink-0 p-1 text-text-success hover:bg-bg-success hover:text-text-success'
                ariaLabel='Save'
              >
                <Icon name='check' size={14} />
              </Button>

              <Button
                data-testid='inline-edit-cancel'
                variant='ghost'
                size='icon'
                onClick={(e) => {
                  handleCancel(e)
                }}
                disabled={disabled}
                className='shrink-0 p-1 text-text-secondary hover:bg-bg-danger hover:text-text-danger'
                ariaLabel='Cancel'
              >
                <Icon name='cross' size={14} />
              </Button>
            </m.div>
          ) : (
            <m.div
              key='display'
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className='flex items-center gap-1 min-w-0 group/inline-edit'
            >
              <span className={`truncate ${textClassName}`}>{value}</span>

              {!disabled && !hideEditButton && (
                <Button
                  data-testid='inline-edit-start-edit'
                  variant='ghost'
                  size='icon'
                  onClick={handleStartEdit}
                  className='p-1 opacity-0 group-hover/inline-edit:opacity-100 focus:opacity-100 text-text-secondary hover:text-accent transition-opacity shrink-0'
                  ariaLabel={editButtonAriaLabel}
                >
                  <Icon name='pencil' size={12} />
                </Button>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    )
  },
)

// Display name for debugging
InlineEdit.displayName = 'InlineEdit'
