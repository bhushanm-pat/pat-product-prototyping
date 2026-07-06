import React, { type ReactNode } from 'react'
import { cn } from '@/backoffice/theme'

interface RadioProps {
  checked: boolean
  name: string
  onChange: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
  id?: string
  inputClassName?: string
  label?: ReactNode
  value?: string
}

/**
 * Renders one radio option using the backoffice form styling contract.
 */
export const Radio: React.FC<RadioProps> = ({
  checked,
  name,
  onChange,
  children,
  className,
  disabled = false,
  id,
  inputClassName,
  label,
  value,
}) => {
  const generatedId = React.useId()
  const radioId = id || generatedId

  return (
    <label
      htmlFor={radioId}
      className={cn(
        'flex items-center gap-2 cursor-pointer text-sm text-bo-text-primary',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <input
        id={radioId}
        type='radio'
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className={cn('h-4 w-4 border-bo-border-default text-bo-primary focus:ring-bo-primary', inputClassName)}
      />
      {children ?? <span>{label}</span>}
    </label>
  )
}
