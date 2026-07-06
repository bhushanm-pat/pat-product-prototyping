import React from 'react'
import { cn } from '@/backoffice/theme'

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  /** Label displayed above the textarea */
  label?: string
  /** Hint text displayed below the textarea */
  hint?: string
  /** Error message displayed below the textarea */
  error?: string
  /** Class name applied to the wrapper div (for width/layout control) */
  className?: string
  /** Class name applied to the textarea element */
  textareaClassName?: string
}

/**
 * Renders the Textarea mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Textarea = ({
  ref,
  className,
  textareaClassName,
  label,
  hint,
  error,
  id,
  rows = 4,
  ...props
}: TextareaProps & { ref?: React.RefObject<HTMLTextAreaElement | null> }) => {
  const _generatedId = React.useId()
  const textareaId = id || _generatedId

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={textareaId}
          className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-bo-text-primary'
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={cn(
          'flex w-full rounded-md border border-bo-border-default bg-white px-3 py-2 text-sm ring-offset-bo-bg-app placeholder:text-bo-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-bo-text-primary',
          error && 'border-bo-danger focus-visible:ring-bo-danger',
          textareaClassName,
        )}
        ref={ref}
        {...props}
      />
      {hint && !error && <p className='text-xs text-bo-text-secondary'>{hint}</p>}
      {error && <p className='text-xs text-bo-danger'>{error}</p>}
    </div>
  )
}
Textarea.displayName = 'Textarea'
