import React from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/backoffice/theme'
interface SearchFormProps {
  /** Current search value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Label displayed above the input */
  label?: string
  /** Disabled state */
  disabled?: boolean
  /** Additional class names for wrapper */
  className?: string
}

/**
 * SearchForm component with search icon and clear button.
 */
export const SearchForm: React.FC<SearchFormProps> = ({
  value,
  onChange,
  placeholder = 'Enter keyword',
  label,
  disabled = false,
  className,
}) => {
  const handleClear = () => {
    onChange('')
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && <span className='text-sm font-medium text-bo-text-primary'>{label}</span>}
      <div className='relative'>
        <Search size={16} className='absolute left-3 top-1/2 -translate-y-1/2 text-bo-text-muted' />
        <input
          type='text'
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
          }}
          placeholder={placeholder}
          disabled={disabled}
          className='flex h-10 w-full rounded-md border border-bo-border-default bg-white px-3 py-2 pl-9 text-sm ring-offset-bo-bg-app placeholder:text-bo-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-bo-text-primary'
        />
        {value && !disabled && (
          <button
            data-testid='search-form-clear'
            type='button'
            onClick={handleClear}
            className='absolute right-3 top-1/2 -translate-y-1/2 text-bo-text-muted hover:text-bo-text-primary transition-colors'
            title='Clear search'
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
