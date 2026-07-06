import React from 'react'
import { Calendar, X } from 'lucide-react'
import { cn } from '@/backoffice/theme'
export interface DateRange {
  start: string
  end: string
}

interface DateRangePickerProps {
  label?: string
  value: DateRange
  onChange: (value: DateRange) => void
  showClear?: boolean
  disabled?: boolean
  startPlaceholder?: string
  endPlaceholder?: string
  className?: string
}

/**
 * Renders the Date Range Picker mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label,
  value,
  onChange,
  showClear = true,
  disabled = false,
  startPlaceholder = 'Start date',
  endPlaceholder = 'End date',
  className,
}) => {
  const handleClear = () => {
    onChange({ start: '', end: '' })
  }

  const hasValue = value.start || value.end

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && <span className='text-sm font-medium text-bo-text-primary'>{label}</span>}

      <div className='relative flex items-center'>
        <div className='absolute left-3 text-bo-text-muted pointer-events-none z-10'>
          <Calendar size={16} />
        </div>

        <div className='flex items-center w-full rounded-md border border-bo-border-default bg-white overflow-hidden focus-within:ring-2 focus-within:ring-bo-primary focus-within:ring-offset-2 focus-within:ring-offset-bo-bg-app'>
          <input
            type='date'
            value={value.start}
            onChange={(e) => {
              onChange({ ...value, start: e.target.value })
            }}
            disabled={disabled}
            placeholder={startPlaceholder}
            className='flex-1 h-10 px-3 pl-10 text-sm bg-transparent border-none focus:ring-0 text-bo-text-primary placeholder:text-bo-text-muted disabled:opacity-50'
          />

          <span className='px-2 text-bo-text-muted'>-</span>

          <input
            type='date'
            value={value.end}
            onChange={(e) => {
              onChange({ ...value, end: e.target.value })
            }}
            disabled={disabled}
            placeholder={endPlaceholder}
            className='flex-1 h-10 px-3 text-sm bg-transparent border-none focus:ring-0 text-bo-text-primary placeholder:text-bo-text-muted disabled:opacity-50'
          />
        </div>

        {showClear && hasValue && !disabled && (
          <button
            data-testid='date-range-picker-clear'
            type='button'
            onClick={handleClear}
            className='absolute right-3 text-bo-text-muted hover:text-bo-text-primary transition-colors'
            title='Clear dates'
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
