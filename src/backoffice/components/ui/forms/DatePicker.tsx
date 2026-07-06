import React from 'react'
import { cn } from '@/backoffice/theme'
interface DatePickerProps {
  label?: string
  value?: string
  onChange?: (value: string) => void
  type?: 'date' | 'datetime-local'
  disabled?: boolean
  error?: string
  id?: string
  className?: string
  min?: string
  max?: string
}

/**
 * DatePicker component using native date/datetime-local inputs.
 */
export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  type = 'date',
  disabled,
  error,
  id,
  className = '',
  min,
  max,
}) => {
  const _generatedId = React.useId()
  const datePickerId = id || _generatedId

  return (
    <div className={cn('flex flex-col gap-1.5 w-full', className)}>
      {label && (
        <label htmlFor={datePickerId} className='text-sm font-medium text-bo-text-primary'>
          {label}
        </label>
      )}
      <input
        type={type}
        id={datePickerId}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        min={min}
        max={max}
        className={cn(
          'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-bo-text-primary',
          'ring-offset-bo-bg-app',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-bo-gray-50',
          error ? 'border-bo-danger' : 'border-bo-border-default',
        )}
      />
      {error && <p className='text-xs text-bo-danger'>{error}</p>}
    </div>
  )
}
