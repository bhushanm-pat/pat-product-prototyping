import React, { type ReactNode } from 'react'
import { cn } from '@/backoffice/theme'
import { Check, Minus } from 'lucide-react'
interface CheckboxProps {
  children?: ReactNode
  label?: string
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  indeterminate?: boolean
  id?: string
  className?: string
  inputClassName?: string
}

/**
 * Renders the Checkbox mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Checkbox: React.FC<CheckboxProps> = ({
  children,
  label,
  checked = false,
  onChange,
  disabled = false,
  indeterminate = false,
  id,
  className,
  inputClassName,
}) => {
  const _generatedId = React.useId()
  const checkboxId = id || _generatedId
  const checkboxRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  const control = (
    <div className='relative flex items-center'>
      <input
        ref={checkboxRef}
        type='checkbox'
        id={checkboxId}
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className={cn(
          'peer h-4 w-4 shrink-0 rounded-sm border border-bo-border-default bg-white ring-offset-bo-bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none checked:bg-bo-primary checked:border-bo-primary',
          inputClassName,
        )}
      />
      <div className='pointer-events-none absolute inset-0 flex items-center justify-center text-white opacity-0 peer-checked:opacity-100'>
        {indeterminate ? <Minus size={12} strokeWidth={3} /> : <Check size={12} strokeWidth={3} />}
      </div>
    </div>
  )

  if (children !== undefined && children !== null) {
    return (
      <label className={cn('flex items-center gap-2 cursor-pointer', disabled && 'cursor-not-allowed', className)}>
        {control}
        {children}
      </label>
    )
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {control}
      {label && (
        <label
          htmlFor={checkboxId}
          className={cn(
            'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-bo-text-primary cursor-pointer select-none',
            disabled && 'text-bo-text-muted cursor-not-allowed',
          )}
        >
          {label}
        </label>
      )}
    </div>
  )
}
