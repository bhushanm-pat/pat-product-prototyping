import React from 'react'
import { cn } from '@/backoffice/theme'
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  /** Label displayed above the input */
  label?: string
  /** Hint text displayed below the input */
  hint?: string
  /** Error message displayed below the input */
  error?: string
  /** Class name applied to the wrapper div (for width/layout control) */
  className?: string
  /** Class name applied to the input element */
  inputClassName?: string
}

/**
 * Input component with label, hint, and error support.
 * className applies to wrapper for layout control.
 * inputClassName applies to the input element for styling.
 */
export const Input = ({
  ref,
  className,
  inputClassName,
  type,
  label,
  hint,
  error,
  id,
  ...props
}: InputProps & { ref?: React.RefObject<HTMLInputElement | null> }) => {
  const _generatedId = React.useId()
  const inputId = id || _generatedId

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-bo-text-primary'
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-bo-border-default bg-white px-3 py-2 text-sm ring-offset-bo-bg-app file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-bo-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-bo-text-primary',
          error && 'border-bo-danger focus-visible:ring-bo-danger',
          inputClassName,
        )}
        ref={ref}
        {...props}
      />
      {hint && !error && <p className='text-xs text-bo-text-secondary'>{hint}</p>}
      {error && <p className='text-xs text-bo-danger'>{error}</p>}
    </div>
  )
}
Input.displayName = 'Input'
