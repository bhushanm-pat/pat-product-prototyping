import React, { useState, useRef, useEffect } from 'react'
import { X, ChevronDown, Check } from 'lucide-react'
import { cn } from '@/backoffice/theme'
interface FilterOption {
  value: string
  label: string
  disabled?: boolean
}

interface FilterSelectProps {
  label?: string
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  showClear?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

/**
 * Renders the Filter Select mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FilterSelect: React.FC<FilterSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select...',
  showClear = true,
  disabled = false,
  id,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)
  const _generatedId = React.useId()
  const selectId = id ?? _generatedId

  const selectedOption = options.find((opt) => opt.value === value)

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
    onChange(optionValue)
    setIsOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
  }

  return (
    <div className={cn('flex flex-col gap-1.5 min-w-[180px]', className)} ref={selectRef}>
      {label && (
        <label htmlFor={selectId} className='text-sm font-medium text-bo-text-primary'>
          {label}
        </label>
      )}

      <div className='relative'>
        <div
          data-testid='bo-filter-select'
          id={selectId}
          role='combobox'
          aria-expanded={isOpen}
          aria-haspopup='listbox'
          onClick={() => {
            if (!disabled) setIsOpen(!isOpen)
          }}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-bo-border-default bg-white px-3 py-2 text-sm ring-offset-bo-bg-app placeholder:text-bo-text-muted focus:outline-none focus:ring-2 focus:ring-bo-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
            isOpen && 'ring-2 ring-bo-primary ring-offset-2',
          )}
        >
          <span className={cn('truncate', !selectedOption && 'text-bo-text-muted')}>
            {selectedOption?.label ?? placeholder}
          </span>

          <div className='flex items-center gap-1'>
            {showClear && value && !disabled && (
              <button
                data-testid='filter-select-clear'
                type='button'
                onClick={handleClear}
                className='text-bo-text-muted hover:text-bo-text-primary transition-colors p-0.5 rounded-full hover:bg-bo-gray-100'
                title='Clear'
              >
                <X size={12} />
              </button>
            )}
            <ChevronDown
              size={16}
              className={cn('text-bo-text-muted transition-transform duration-200', isOpen && 'rotate-180')}
            />
          </div>
        </div>

        {isOpen && !disabled && (
          <div className='absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-bo-border-default bg-white p-1 shadow-md animate-in fade-in-0 zoom-in-95'>
            {options
              .filter((opt) => !opt.disabled)
              .map((option) => (
                <div
                  data-testid='filter-select-select'
                  key={option.value}
                  role='option'
                  aria-selected={value === option.value}
                  onClick={() => {
                    handleSelect(option.value)
                  }}
                  className={cn(
                    'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-bo-gray-100 focus:text-bo-text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-bo-gray-100 cursor-pointer',
                    value === option.value && 'bg-bo-blue-50 text-bo-primary font-medium',
                  )}
                >
                  <span className='truncate'>{option.label}</span>
                  {value === option.value && (
                    <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                      <Check size={14} />
                    </span>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}
