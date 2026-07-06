import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from '@/backoffice/theme'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  label?: string
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  error?: string
  className?: string
  id?: string
}

/**
 * Select dropdown component with custom styling.
 * Provides accessible combobox functionality.
 */
export const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select...',
  disabled,
  error,
  className = '',
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)
  const _generatedId = React.useId()
  const selectId = id || _generatedId

  const selectedOption = options.find((opt) => opt.value === value)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSelect = (optionValue: string) => {
    onChange?.(optionValue)
    setIsOpen(false)
  }

  return (
    <div className={cn('flex flex-col gap-1.5 w-full', className)} ref={selectRef}>
      {label && (
        <label htmlFor={selectId} className='text-sm font-medium text-bo-text-primary'>
          {label}
        </label>
      )}
      <div className='relative'>
        <div
          data-testid='bo-select'
          id={selectId}
          role='combobox'
          aria-expanded={isOpen}
          aria-haspopup='listbox'
          onClick={() => {
            if (!disabled) setIsOpen(!isOpen)
          }}
          className={cn(
            'flex items-center justify-between h-10 w-full rounded-md border bg-white px-3 py-2 text-sm cursor-pointer',
            'ring-offset-bo-bg-app transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2',
            isOpen && 'ring-2 ring-bo-primary ring-offset-2',
            disabled && 'cursor-not-allowed opacity-50 bg-bo-gray-50',
            error ? 'border-bo-danger' : 'border-bo-border-default hover:border-bo-border-hover',
          )}
        >
          <span className={cn('flex-1 truncate', !selectedOption && 'text-bo-text-muted')}>
            {selectedOption?.label ?? placeholder}
          </span>
          <ChevronDown
            size={16}
            className={cn('text-bo-text-secondary transition-transform duration-200', isOpen && 'rotate-180')}
          />
        </div>

        {/* Dropdown */}
        {isOpen && !disabled && (
          <div
            role='listbox'
            className={cn(
              'absolute z-50 mt-1 w-full rounded-md border border-bo-border-default bg-white shadow-bo-lg',
              'max-h-60 overflow-auto',
              'animate-in fade-in-0 zoom-in-95 duration-150',
            )}
          >
            {options.map((option) => (
              <div
                data-testid='select-select'
                key={option.value}
                role='option'
                aria-selected={value === option.value}
                onClick={() => {
                  handleSelect(option.value)
                }}
                className={cn(
                  'flex items-center justify-between px-3 py-2 text-sm cursor-pointer transition-colors',
                  value === option.value
                    ? 'bg-bo-blue-50 text-bo-primary'
                    : 'text-bo-text-primary hover:bg-bo-bg-hover',
                )}
              >
                <span className='flex-1 truncate'>{option.label}</span>
                {value === option.value && <Check size={14} className='text-bo-primary' />}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <p className='text-xs text-bo-danger'>{error}</p>}
    </div>
  )
}
