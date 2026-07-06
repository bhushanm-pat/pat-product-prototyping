import React from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { cn } from '@/backoffice/theme'
export interface NumberInputProps {
  /** Label displayed above the input */
  label?: string
  /** Current value */
  value: number | ''
  /** Change handler */
  onChange: (value: number | '') => void
  /** Placeholder text */
  placeholder?: string
  /** Minimum value */
  min?: number
  /** Maximum value */
  max?: number
  /** Step increment */
  step?: number
  /** Show stepper buttons */
  showStepper?: boolean
  /** Show thousands separators */
  showSeparators?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Error message */
  error?: string
  /** Hint text */
  hint?: string
  /** Component id */
  id?: string
  /** Additional class names */
  className?: string
}

/**
 * NumberInput component with optional stepper buttons.
 * Supports min/max constraints and number formatting.
 */
export const NumberInput: React.FC<NumberInputProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Enter value',
  min,
  max,
  step = 1,
  showStepper = true,
  showSeparators = false,
  disabled = false,
  error,
  hint,
  id,
  className = '',
}) => {
  const _generatedId = React.useId()
  const inputId = id ?? _generatedId

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value

    if (rawValue === '') {
      onChange('')
      return
    }

    // Remove separators if present
    const cleanValue = showSeparators ? rawValue.replace(/,/g, '') : rawValue
    const numValue = parseFloat(cleanValue)

    if (!isNaN(numValue)) {
      // Clamp to min/max
      let clampedValue = numValue
      if (min !== undefined && numValue < min) clampedValue = min
      if (max !== undefined && numValue > max) clampedValue = max
      onChange(clampedValue)
    }
  }

  const handleIncrement = () => {
    if (disabled) return
    const currentValue = typeof value === 'number' ? value : 0
    const newValue = currentValue + step
    if (max === undefined || newValue <= max) {
      onChange(newValue)
    }
  }

  const handleDecrement = () => {
    if (disabled) return
    const currentValue = typeof value === 'number' ? value : 0
    const newValue = currentValue - step
    if (min === undefined || newValue >= min) {
      onChange(newValue)
    }
  }

  const formatValue = (val: number | ''): string => {
    if (val === '') return ''
    if (!showSeparators) return val.toString()
    return val.toLocaleString('en-US')
  }

  const canIncrement = max === undefined || (typeof value === 'number' && value + step <= max)
  const canDecrement = min === undefined || (typeof value === 'number' && value - step >= min)

  return (
    <div className={cn('flex flex-col gap-1.5 w-full', className)}>
      {label && (
        <label htmlFor={inputId} className='text-sm font-medium text-bo-text-primary'>
          {label}
        </label>
      )}

      <div className='relative flex'>
        <input
          id={inputId}
          type='text'
          inputMode='decimal'
          value={formatValue(value)}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-bo-text-primary',
            'ring-offset-bo-bg-app placeholder:text-bo-text-muted',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-bo-gray-50',
            error ? 'border-bo-danger' : 'border-bo-border-default',
            showStepper ? 'pr-8 rounded-r-none' : '',
          )}
        />

        {showStepper && (
          <div className='flex flex-col border border-l-0 border-bo-border-default rounded-r-md overflow-hidden'>
            <button
              data-testid='number-input-increment'
              type='button'
              onClick={handleIncrement}
              disabled={disabled || !canIncrement}
              className={cn(
                'flex items-center justify-center w-8 h-5 bg-bo-gray-50 hover:bg-bo-bg-hover transition-colors',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'border-b border-bo-border-default',
              )}
              aria-label='Increment'
            >
              <ChevronUp size={14} className='text-bo-text-secondary' />
            </button>
            <button
              data-testid='number-input-decrement'
              type='button'
              onClick={handleDecrement}
              disabled={disabled || !canDecrement}
              className={cn(
                'flex items-center justify-center w-8 h-5 bg-bo-gray-50 hover:bg-bo-bg-hover transition-colors',
                'disabled:opacity-50 disabled:cursor-not-allowed',
              )}
              aria-label='Decrement'
            >
              <ChevronDown size={14} className='text-bo-text-secondary' />
            </button>
          </div>
        )}
      </div>

      {hint && !error && <p className='text-xs text-bo-text-secondary'>{hint}</p>}
      {error && <p className='text-xs text-bo-danger'>{error}</p>}
    </div>
  )
}
