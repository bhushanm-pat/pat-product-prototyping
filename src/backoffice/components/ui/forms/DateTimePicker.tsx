import React from 'react'
import { Calendar, X } from 'lucide-react'
import { cn } from '@/backoffice/theme'
interface DateTimePickerProps {
  label?: string
  value: string
  onChange: (value: string) => void
  showClear?: boolean
  disabled?: boolean
  required?: boolean
  placeholder?: string
  className?: string
}

/**
 * Renders the Date Time Picker mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  label,
  value,
  onChange,
  showClear = true,
  disabled = false,
  required = false,
  placeholder = 'Select date and time',
  className,
}) => {
  const handleClear = () => {
    onChange('')
  }

  const hasValue = Boolean(value)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <span className='text-sm font-medium text-bo-text-primary'>
          {label}
          {required && <span className='text-bo-danger-600 ml-0.5'>*</span>}
        </span>
      )}

      <div className='relative flex items-center'>
        <div className='absolute left-3 text-bo-text-muted pointer-events-none z-10'>
          <Calendar size={16} />
        </div>

        <input
          type='datetime-local'
          value={value ? value.slice(0, 16) : ''}
          onChange={(e) => {
            onChange(e.target.value ? new Date(e.target.value).toISOString() : '')
          }}
          disabled={disabled}
          placeholder={placeholder}
          className={cn(
            'w-full h-10 px-3 pl-10 pr-8 text-sm rounded-md border border-bo-border-default bg-white',
            'focus:outline-none focus:ring-2 focus:ring-bo-primary focus:ring-offset-2 focus:ring-offset-bo-bg-app',
            'text-bo-text-primary placeholder:text-bo-text-muted',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          )}
        />

        {showClear && hasValue && !disabled && (
          <button
            data-testid='date-time-picker-clear'
            type='button'
            onClick={handleClear}
            className='absolute right-3 text-bo-text-muted hover:text-bo-text-primary transition-colors'
            title='Clear date'
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
