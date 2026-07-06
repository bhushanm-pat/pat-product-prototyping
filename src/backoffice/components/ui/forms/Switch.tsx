import React from 'react'
import { cn } from '@/backoffice/theme'
interface SwitchProps {
  label?: string
  value: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  id?: string
  className?: string
}

/**
 * Renders the Switch mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Switch: React.FC<SwitchProps> = ({ label, value, onChange, disabled = false, id, className }) => {
  const _generatedId = React.useId()
  const switchId = id ?? _generatedId

  const handleClick = () => {
    if (!disabled) {
      onChange(!value)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {label && (
        <label
          htmlFor={switchId}
          className={cn(
            'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-bo-text-primary select-none cursor-pointer',
            disabled && 'text-bo-text-muted cursor-not-allowed',
          )}
        >
          {label}
        </label>
      )}
      <button
        data-testid='switch-click'
        id={switchId}
        type='button'
        role='switch'
        aria-checked={value}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={cn(
          'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bo-bg-app disabled:cursor-not-allowed disabled:opacity-50',
          value ? 'bg-bo-primary' : 'bg-bo-gray-200',
        )}
      >
        <span
          className={cn(
            'pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform',
            value ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}
