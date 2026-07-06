import React, { useState, useRef, useEffect, useCallback, useId } from 'react'
import { m, AnimatePresence, type HTMLMotionProps } from 'motion/react'
import { LoadingSpinner } from '../feedback/LoadingSpinner'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'

export interface InputProps extends HTMLMotionProps<'input'> {
  'data-testid'?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  error?: string | boolean
  loading?: boolean
  clearable?: boolean
  onClear?: () => void
  containerClassName?: string
  label?: string
}

/**
 * Renders the Input mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Input = ({
  leftIcon,
  rightIcon,
  error,
  loading,
  clearable,
  onClear,
  className = '',
  containerClassName = '',
  label,
  disabled,
  readOnly,
  value,
  onChange,
  onBlur,
  onFocus,
  type = 'text',
  ref,
  id,
  'data-testid': dataTestId,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const generatedId = useId()
  const inputId = id ?? `demo-input-${generatedId}`

  // Proper ref merging using callback ref pattern
  const setRefs = useCallback(
    (element: HTMLInputElement | null) => {
      // Update internal ref
      inputRef.current = element

      // Forward to external ref
      if (typeof ref === 'function') {
        ref(element)
      } else if (ref && typeof ref === 'object') {
        ref.current = element
      }
    },
    [ref],
  )

  const hasError = error !== undefined && error !== false && error !== ''

  // Sound on error
  useEffect(() => {
    if (hasError) {
      soundManager.playSnap() // Use snap sound as a "reject" sound
    }
  }, [hasError])

  const errorMessage = typeof error === 'string' && error.length > 0 ? error : null
  const errorId = `${inputId}-error`
  const describedBy = [ariaDescribedBy, errorMessage !== null ? errorId : undefined].filter(isDefined).join(' ')
  const inputAccessibleName = label ?? (typeof props['aria-label'] === 'string' ? props['aria-label'] : undefined)
  const isDisabled = disabled === true || loading === true
  const isReadOnly = readOnly === true

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isDisabled || isReadOnly) return
    soundManager.playClick()

    const input = inputRef.current
    if (!input) return

    // Update the DOM value
    input.value = ''

    // Notify React's onChange if provided
    if (onChange) {
      // Create a proper React-compatible ChangeEvent
      const syntheticEvent: React.ChangeEvent<HTMLInputElement> = {
        target: input,
        currentTarget: input,
        nativeEvent: new Event('input', { bubbles: true }),
        bubbles: true,
        cancelable: true,
        defaultPrevented: false,
        eventPhase: 0,
        isTrusted: true,
        preventDefault: () => {},
        stopPropagation: () => {},
        persist: () => {},
        isDefaultPrevented: () => false,
        isPropagationStopped: () => false,
        timeStamp: Date.now(),
        type: 'change',
      }

      onChange(syntheticEvent)
    } else {
      // Fallback: dispatch native event for uncontrolled inputs
      const nativeEvent = new Event('input', { bubbles: true })
      input.dispatchEvent(nativeEvent)
    }

    // Focus the input
    input.focus()

    // Call explicit onClear callback if provided
    if (onClear) onClear()
  }

  const hasValue = value !== undefined ? String(value).length > 0 : (inputRef.current?.value.length ?? 0) > 0

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label !== undefined && label.length > 0 ? (
        <label className='text-xs font-medium text-text-secondary ms-1' htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <m.div
        className={`relative flex items-center group transition-all duration-200
          ${hasError ? 'animate-shake' : ''}
        `}
        animate={hasError ? { x: [-2, 2, -2, 2, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        {/* Left Icon */}
        {Boolean(leftIcon) && (
          <div className={`absolute start-3 transition-colors ${isFocused ? 'text-accent' : 'text-text-tertiary'}`}>
            {leftIcon}
          </div>
        )}

        <m.input
          {...props}
          ref={setRefs}
          aria-describedby={describedBy.length > 0 ? describedBy : undefined}
          aria-busy={loading === true ? true : undefined}
          aria-invalid={hasError ? true : undefined}
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          disabled={isDisabled}
          readOnly={readOnly}
          data-testid={dataTestId}
          onFocus={(e) => {
            setIsFocused(true)
            soundManager.playHover()
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setIsFocused(false)
            onBlur?.(e)
          }}
          className={`
            w-full bg-glass border rounded-lg px-3 py-2 text-sm transition-all duration-200
            ${leftIcon != null ? 'ps-9' : ''}
            ${rightIcon != null || clearable === true || loading === true ? 'pe-9' : ''}
            ${
              hasError
                ? 'border-border-danger focus:border-[var(--text-danger)] focus:ring-1 focus:ring-[var(--border-danger)] placeholder:text-[var(--text-danger)]'
                : 'border-[var(--border-subtle)] focus:border-accent focus:ring-1 focus:ring-accent/50 placeholder:text-[var(--text-muted)]'
            }
            ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[var(--border-highlight)] hover:bg-[var(--bg-hover)]'}
            focus:outline-none focus:bg-[var(--bg-active)]
            ${className}
          `}
        />

        {/* Right Actions */}
        <div
          className='absolute end-3 flex items-center gap-2'
          data-testid={dataTestId !== undefined ? `${dataTestId}-right-actions` : undefined}
        >
          {loading ? (
            <LoadingSpinner ariaLabel={null} size={14} className='text-text-tertiary' />
          ) : (
            <AnimatePresence>
              {clearable && hasValue && !isDisabled && !isReadOnly && (
                <m.button
                  data-testid={dataTestId !== undefined ? `${dataTestId}-clear` : 'input-clear'}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  type='button'
                  aria-label={inputAccessibleName !== undefined ? `Clear ${inputAccessibleName}` : 'Clear input'}
                  onClick={handleClear}
                  className='text-text-tertiary hover:text-text-primary rounded-full p-0.5 hover:bg-[var(--bg-active)] transition-colors'
                >
                  <Icon name='cross' size={12} strokeWidth={3} />
                </m.button>
              )}
            </AnimatePresence>
          )}

          {Boolean(rightIcon) && !loading && <div className='text-text-tertiary'>{rightIcon}</div>}
        </div>
      </m.div>

      {/* Error Message */}
      <AnimatePresence>
        {errorMessage !== null && (
          <m.span
            id={errorId}
            initial={{ opacity: 0, y: -5, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -5, height: 0 }}
            className='ms-1 text-xs text-text-danger'
            data-testid='input-error'
            role='alert'
          >
            {errorMessage}
          </m.span>
        )}
      </AnimatePresence>
    </div>
  )
}

function isDefined(value: string | undefined): value is string {
  return value !== undefined
}
