import React from 'react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { m as MotionEl } from 'motion/react'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { Tooltip } from '@/demo-ui/components/ui/feedback/Tooltip'

/** Single option in a Select dropdown */
export interface SelectOption<T extends string = string> {
  /** The value used internally */
  value: T
  /** The label displayed to the user */
  label: string
}

/** Props for the Select component */
export interface SelectProps<T extends string = string> {
  /** Accessible label used when no visible label is rendered */
  ariaLabel?: string
  /** Optional label displayed above the select */
  label?: string
  /** Array of available options */
  options: readonly SelectOption<T>[]
  /** Currently selected value */
  value: T
  /** Callback when selection changes */
  onChange: (value: T) => void
  /** Additional CSS classes */
  className?: string
  /** Density for compact panels and filters */
  density?: 'default' | 'compact'
  /** Whether the select is disabled */
  disabled?: boolean
  /** Optional placeholder option with an empty string value */
  placeholder?: string
  /** Tooltip shown for dense or icon-adjacent controls */
  tooltip?: React.ReactNode
  /** Description ID forwarded to the native select */
  'aria-describedby'?: string
  /** Labelled-by ID forwarded to the native select */
  'aria-labelledby'?: string
  /** Test ID for testing */
  'data-testid'?: string
}

/**
 * Styled dropdown select component with glass morphism design.
 *
 * Provides a native select element with custom styling, hover effects,
 * and optional label. Supports generic string types for type-safe values.
 *
 * @param props - Component props
 * @returns The styled select dropdown
 *
 * @example
 * ```tsx
 * <Select
 *   label="Choose option"
 *   options={[{ value: 'a', label: 'Option A' }]}
 *   value={selected}
 *   onChange={setSelected}
 * />
 * ```
 */
export const Select = <T extends string = string>({
  ariaLabel,
  label,
  options,
  value,
  onChange,
  className = '',
  density = 'default',
  disabled = false,
  placeholder,
  tooltip,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
  'data-testid': testId,
}: SelectProps<T>) => {
  // Generate a unique ID for the select element to associate with the label
  const selectId = React.useId()
  const hasLabel = label !== undefined && label.length > 0
  const placeholderValue = '' as T
  const valueExists = options.some((option) => option.value === value) || (placeholder !== undefined && value === '')
  const fallbackValue = placeholder !== undefined ? placeholderValue : options[0]?.value
  const activeValue = valueExists ? value : fallbackValue

  React.useEffect(() => {
    if (!disabled && !valueExists && fallbackValue !== undefined) {
      onChange(fallbackValue)
    }
  }, [disabled, fallbackValue, onChange, value, valueExists])

  const selectContent = (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {hasLabel ? (
        <label htmlFor={selectId} className='text-xs font-medium text-text-secondary ms-1'>
          {label}
        </label>
      ) : null}
      <div className='relative group'>
        <MotionEl.select
          id={selectId}
          value={activeValue ?? ''}
          onChange={(e) => {
            onChange(e.target.value as T)
          }}
          onMouseEnter={() => {
            if (!disabled) {
              soundManager.playHover()
            }
          }}
          disabled={disabled}
          data-testid={testId}
          aria-describedby={ariaDescribedBy}
          aria-label={ariaLabelledBy !== undefined ? undefined : (ariaLabel ?? label)}
          aria-labelledby={ariaLabelledBy}
          className={`glass-input w-full text-[var(--text-primary)] appearance-none cursor-pointer focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--bg-hover)] transition-colors ${selectDensityClass(density)}`}
        >
          {placeholder !== undefined ? (
            <option value='' className='bg-background text-text-primary'>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} className='bg-background text-text-primary'>
              {option.label}
            </option>
          ))}
        </MotionEl.select>
        <div
          className={`absolute top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-200 group-hover:translate-y-[-40%] ${selectIconClass(density)}`}
        >
          <Icon
            name='chevron-down'
            className='text-text-tertiary group-hover:text-text-primary transition-colors'
            size={14}
          />
        </div>
      </div>
    </div>
  )

  if (!hasRenderableNode(tooltip)) return selectContent

  return (
    <Tooltip content={tooltip} className={className.includes('w-full') ? 'w-full block' : 'block'}>
      {selectContent}
    </Tooltip>
  )
}

function selectDensityClass(density: NonNullable<SelectProps['density']>): string {
  return density === 'compact'
    ? 'h-7 rounded-lg py-0 ps-2 pe-7 text-xs leading-none'
    : 'rounded-lg py-2 ps-3 pe-8 text-sm'
}

function selectIconClass(density: NonNullable<SelectProps['density']>): string {
  return density === 'compact' ? 'end-2' : 'end-2.5'
}

function hasRenderableNode(node: React.ReactNode): boolean {
  return node !== null && node !== undefined && node !== false
}
