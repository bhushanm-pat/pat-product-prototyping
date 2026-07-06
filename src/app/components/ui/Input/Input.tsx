/**
 * Input Component
 *
 * A form input component matching native PlayFame design.
 * Features:
 * - Bottom border style (no side borders)
 * - Validation states (error, success)
 * - Optional floating label
 * - Icon support (left/right)
 *
 * Production PlayFame input styling:
 * - Height: 36px (h-9)
 * - Background: transparent
 * - No border radius (rounded-none)
 * - Border only on bottom (1px)
 * - No horizontal padding (padding-inline: 0)
 * - Border color: base-50
 * - Text/placeholder color: base-60
 * - Hover/Focus border color: base-100
 *
 * @example
 * ```tsx
 * <Input type="text" placeholder="Enter your name" />
 * <Input type="email" error="Invalid email" />
 * <Input type="password" leftIcon={<LockIcon />} />
 * ```
 */

import { useState, useId, useEffect, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { m as MotionEl, type HTMLMotionProps } from 'motion/react'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url'

export interface InputProps extends Omit<HTMLMotionProps<'input'>, 'type'> {
  /** HTML input type */
  type?: InputType
  /** Error message - also sets aria-invalid */
  error?: string
  /** Success state */
  success?: boolean
  /** Floating label text */
  label?: string
  /** Helper text below input */
  helperText?: string
  /** Icon to display on left side */
  leftIcon?: ReactNode
  /** Icon to display on right side */
  rightIcon?: ReactNode
  /** Full width input */
  fullWidth?: boolean
}

/* -----------------------------------------------------------------------------
 * Input Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Input mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Input = ({
  ref,
  type = 'text',
  error,
  success,
  label,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = true,
  className,
  id,
  placeholder,
  disabled,
  onFocus,
  onBlur,
  ...props
}: InputProps & { ref?: React.RefObject<HTMLInputElement | null> }) => {
  const [isFocused, setIsFocused] = useState(false)
  const [hasValue, setHasValue] = useState(Boolean(props.value ?? props.defaultValue))

  // Generate stable unique ID using React's useId hook
  const generatedId = useId()
  const inputId = id || generatedId
  const errorId = error ? `${inputId}-error` : undefined
  const helperId = helperText ? `${inputId}-helper` : undefined

  // Sync hasValue with controlled value prop
  useEffect(() => {
    if (props.value !== undefined) {
      setHasValue(Boolean(props.value))
    }
  }, [props.value])

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true)
    onFocus?.(e)
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false)
    setHasValue(Boolean(e.target.value))
    onBlur?.(e)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(Boolean(e.target.value))
    props.onChange?.(e)
  }

  // Determine border color based on state
  // Production PlayFame: base-50 default, base-100 on hover/focus
  const getBorderColorClass = () => {
    if (error) return 'border-b-error'
    if (success) return 'border-b-success'
    if (isFocused) return 'border-b-[var(--color-base-100)]'
    return 'border-b-[var(--color-base-50)] hover:border-b-[var(--color-base-100)]'
  }

  return (
    <div className={cn('relative', fullWidth && 'w-full')}>
      {/* Floating label */}
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            'absolute left-0 transition-all duration-150 ease-out pointer-events-none',
            'text-[var(--color-base-60)]',
            leftIcon != null && 'left-8',
            isFocused || hasValue ? '-top-5 text-xs' : 'top-1/2 -translate-y-1/2 text-sm',
            isFocused && 'text-[var(--color-base-100)]',
            error && (isFocused || hasValue) && 'text-error',
          )}
        >
          {label}
        </label>
      )}

      {/* Input wrapper for icons */}
      <div className='relative flex items-center'>
        {/* Left icon */}
        {Boolean(leftIcon) && (
          <span
            className={cn(
              'absolute left-0 flex items-center justify-center',
              'w-8 h-full text-[var(--color-base-60)]',
              isFocused && 'text-[var(--color-base-100)]',
              error && 'text-error',
            )}
            aria-hidden='true'
          >
            {leftIcon}
          </span>
        )}

        {/* Input element */}
        <MotionEl.input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          placeholder={label ? (isFocused ? placeholder : '') : placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          className={cn(
            // Base styles
            'flex w-full min-w-0',
            'h-9 py-1 text-sm',
            // Background & color - production PlayFame: transparent bg, base-60 text/placeholder
            'bg-transparent text-[var(--color-base-60)]',
            'placeholder:text-[var(--color-base-60)]',
            // Border (bottom only, matching native PlayFame)
            'border-0 border-b',
            getBorderColorClass(),
            // Focus & transitions
            'outline-none',
            'transition-[border-color] duration-150 ease-out',
            // Disabled state
            'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
            // Icon padding (logical properties for RTL support)
            leftIcon != null && 'ps-8',
            rightIcon != null && 'pe-8',
            // Autofill styling - keep transparent on autofill
            '[&:-webkit-autofill]:bg-transparent [&:-webkit-autofill]:shadow-[0_0_0_1000px_transparent_inset]',
            // Custom class
            className,
          )}
          {...props}
        />

        {/* Right icon */}
        {Boolean(rightIcon) && (
          <span
            className={cn(
              'absolute right-0 flex items-center justify-center',
              'w-8 h-full text-[var(--color-base-60)]',
              isFocused && 'text-[var(--color-base-100)]',
              error && 'text-error',
            )}
            aria-hidden='true'
          >
            {rightIcon}
          </span>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p data-testid='input-alert' id={errorId} role='alert' className='mt-1 text-xs text-error'>
          {error}
        </p>
      )}

      {/* Helper text (only show if no error) */}
      {helperText && !error && (
        <p id={helperId} className='mt-1 text-xs text-[var(--color-base-60)]'>
          {helperText}
        </p>
      )}
    </div>
  )
}

Input.displayName = 'Input'

export default Input
