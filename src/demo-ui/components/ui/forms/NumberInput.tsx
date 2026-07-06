import React, { useEffect, useRef, useState } from 'react'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { Input, type InputProps } from './Input'
import { m as MotionEl } from 'motion/react'
import { parseNumberExpression } from './numberExpression'
import { clampNumber, formatNumericValue, snapNumberToStep } from './numberStep'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

type NumberInputUnitPlacement = 'inside' | 'after' | 'below'

export interface NumberInputProps extends Omit<InputProps, 'onChange' | 'value'> {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  density?: 'default' | 'compact'
  unit?: string
  unitPlacement?: NumberInputUnitPlacement
}

/**
 * Renders the Number Input mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const NumberInput: React.FC<NumberInputProps> = ({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  precision = 3,
  density = 'default',
  unit,
  unitPlacement = 'inside',
  onBlur,
  onFocus,
  disabled,
  readOnly,
  loading,
  className = '',
  containerClassName = '',
  label,
  ...props
}) => {
  const displayNumber = clampNumber(value, min, max)
  const [localValue, setLocalValue] = useState(() => formatNumericValue(displayNumber, precision))
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const externalValueRef = useRef({ precision, value })
  const { clearTimeouts: clearErrorTimer, scheduleTimeout: scheduleErrorTimer } = useTimeoutRegistry()
  const controlsDisabled = disabled === true || readOnly === true || loading === true
  const normalizedUnit = unit != null && unit.trim().length > 0 ? unit.trim() : undefined
  const unitInside = normalizedUnit !== undefined && unitPlacement === 'inside'
  const unitAfter = normalizedUnit !== undefined && unitPlacement === 'after'
  const unitBelow = normalizedUnit !== undefined && unitPlacement === 'below'
  const rawDataTestId = (props as { 'data-testid'?: unknown })['data-testid']
  const dataTestId = typeof rawDataTestId === 'string' ? rawDataTestId : undefined

  const commitValue = (rawValue: number, keepFocused = false) => {
    const nextValue = snapNumberToStep(rawValue, min, max, step)
    if (!Object.is(nextValue, value)) {
      onChange(nextValue)
    }
    setLocalValue(formatNumericValue(nextValue, precision))
    setError(null)
    setIsFocused(keepFocused)
  }

  const currentSteppedValue = () => {
    const parsed = parseNumberExpression(localValue)
    return parsed === null ? clampNumber(value, min, max) : snapNumberToStep(parsed, min, max, step)
  }

  useEffect(() => {
    const externalValueChanged =
      !Object.is(externalValueRef.current.value, value) || externalValueRef.current.precision !== precision
    externalValueRef.current = { precision, value }

    // Only update local value when not focused to allow typing without snapping.
    if (!isFocused) {
      if (externalValueChanged) {
        clearErrorTimer()
        setError(null)
      }
      setLocalValue(formatNumericValue(displayNumber, precision))
    }
  }, [value, precision, isFocused, displayNumber, clearErrorTimer])

  useEffect(() => {
    if (!controlsDisabled) return

    clearErrorTimer()
    setIsFocused(false)
    setLocalValue(formatNumericValue(displayNumber, precision))
    setError(null)
  }, [controlsDisabled, displayNumber, precision, clearErrorTimer])

  const stepInput = (delta: number, keepFocused = isFocused) => {
    if (controlsDisabled) return
    clearErrorTimer()
    commitValue(currentSteppedValue() + delta, keepFocused)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearErrorTimer()
    setLocalValue(e.target.value)
    setError(null)
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    clearErrorTimer()
    setIsFocused(true)
    onFocus?.(e)
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (controlsDisabled) {
      clearErrorTimer()
      setIsFocused(false)
      setLocalValue(formatNumericValue(displayNumber, precision))
      setError(null)
      onBlur?.(e)
      return
    }

    setIsFocused(false)
    const parsed = parseNumberExpression(localValue)
    clearErrorTimer()

    if (parsed !== null) {
      commitValue(parsed)
    } else {
      // Revert to last valid value for empty or invalid input
      if (localValue.trim() === '') {
        // Empty input - revert silently
        setLocalValue(formatNumericValue(displayNumber, precision))
        setError(null)
      } else {
        // Invalid expression - show error and revert after delay
        setError('Invalid expression')
        scheduleErrorTimer(() => {
          setLocalValue(formatNumericValue(displayNumber, precision))
          setError(null)
        }, 1500)
      }
    }

    if (onBlur) onBlur(e)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(e)
    if (e.defaultPrevented) return

    if (e.key === 'Enter') {
      e.currentTarget.blur()
      return
    }

    const stepDelta = numberInputKeyStepDelta(e, step, controlsDisabled)
    if (stepDelta !== null) {
      e.preventDefault()
      stepInput(stepDelta, true)
    }
  }

  const input = (
    <Input
      {...props}
      ref={inputRef}
      aria-valuemax={props['aria-valuemax'] ?? finiteAriaNumber(max)}
      aria-valuemin={props['aria-valuemin'] ?? finiteAriaNumber(min)}
      aria-valuenow={props['aria-valuenow'] ?? finiteAriaNumber(displayNumber)}
      className={numberInputClassName(className, density, unitInside)}
      containerClassName={numberInputContainerClassName(containerClassName, density)}
      disabled={disabled}
      value={localValue}
      label={label}
      loading={loading}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      readOnly={readOnly}
      role={props.role ?? 'spinbutton'}
      error={error || props.error}
      rightIcon={
        <div className='flex items-center gap-1'>
          {unitInside ? <span className='text-[9px] font-medium text-text-tertiary'>{normalizedUnit}</span> : null}
          <div className='flex flex-col gap-[1px]'>
            <MotionEl.button
              aria-label={label !== undefined ? `Increase ${label}` : 'Increase value'}
              className='h-2 w-3 hover:bg-[var(--bg-active)] rounded-sm flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed'
              data-testid={dataTestId !== undefined ? `${dataTestId}-increment` : 'number-input-change'}
              disabled={controlsDisabled}
              onClick={() => {
                stepInput(step)
              }}
              onMouseDown={(e) => {
                e.preventDefault()
              }}
              tabIndex={-1}
              type='button'
            >
              <Icon name='chevron-up' size={8} strokeWidth={3} />
            </MotionEl.button>
            <MotionEl.button
              aria-label={label !== undefined ? `Decrease ${label}` : 'Decrease value'}
              className='h-2 w-3 hover:bg-[var(--bg-active)] rounded-sm flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed'
              data-testid={dataTestId !== undefined ? `${dataTestId}-decrement` : 'number-input-change-2'}
              disabled={controlsDisabled}
              onClick={() => {
                stepInput(-step)
              }}
              onMouseDown={(e) => {
                e.preventDefault()
              }}
              tabIndex={-1}
              type='button'
            >
              <Icon name='chevron-down' size={8} strokeWidth={3} />
            </MotionEl.button>
          </div>
        </div>
      }
    />
  )

  if (unitAfter) {
    return (
      <div className='flex items-end gap-2'>
        <div className='min-w-0 flex-1'>{input}</div>
        <span className='pb-2 text-[10px] font-medium text-text-tertiary'>{normalizedUnit}</span>
      </div>
    )
  }

  if (unitBelow) {
    return (
      <div className='flex flex-col gap-1'>
        {input}
        <span className='ms-1 text-[10px] font-medium text-text-tertiary'>{normalizedUnit}</span>
      </div>
    )
  }

  return input
}

function numberInputKeyStepDelta(e: React.KeyboardEvent<HTMLInputElement>, step: number, controlsDisabled: boolean) {
  if (controlsDisabled || e.altKey || e.ctrlKey || e.metaKey) return null
  if (e.key === 'ArrowUp') return step
  if (e.key === 'ArrowDown') return -step
  if (e.key === 'PageUp') return step * 10
  if (e.key === 'PageDown') return -step * 10
  return null
}

function finiteAriaNumber(value: number): number | undefined {
  return Number.isFinite(value) ? value : undefined
}

function numberInputClassName(className: string, density: 'default' | 'compact', unitInside: boolean): string {
  const compactClass = density === 'compact' ? 'text-center font-mono' : ''
  const unitPaddingClass = unitInside ? 'pe-16' : ''
  return `${unitPaddingClass} ${compactClass} ${className}`.trim()
}

function numberInputContainerClassName(containerClassName: string, density: 'default' | 'compact'): string {
  const compactClass = density === 'compact' ? 'gap-[3px]' : ''
  return `${compactClass} ${containerClassName}`.trim()
}
