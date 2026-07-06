import React, { useEffect, useId, useState, useRef } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { sx } from '@/shared/utils/sx'
import { clampNumber, decimalPlaces, formatNumericValue, snapNumberToStep } from './numberStep'

/** Drag sensitivity when Shift key is not pressed */
const DRAG_SENSITIVITY_NORMAL = 0.2
/** Drag sensitivity when Shift key is pressed (precision mode) */
const DRAG_SENSITIVITY_PRECISE = 0.05
/** Pixels of mouse movement to traverse full range */
const DRAG_PIXELS_TO_FULL_RANGE = 200

export interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  unit?: string
  showValue?: boolean
  className?: string
  disabled?: boolean
  minLabel?: string
  maxLabel?: string
  showRange?: boolean
  tooltip?: string
  formatValue?: (value: number) => string
  onInteractionStart?: () => void
  onInteractionEnd?: () => void
  'data-testid'?: string
}

/**
 * Renders the Slider mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  unit = '',
  showValue = true,
  className = '',
  disabled = false,
  minLabel,
  maxLabel,
  showRange = true,
  tooltip,
  formatValue,
  onInteractionStart,
  onInteractionEnd,
  'data-testid': dataTestId,
}) => {
  const id = useId()
  const displayNumber = clampNumber(value, min, max)
  const percentage = sliderTrackPercent(displayNumber, min, max)
  const decimals = decimalPlaces(step)

  const [inputValue, setInputValue] = useState(() => formatNumericValue(displayNumber, decimals))
  const [isHovered, setIsHovered] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isLabelDragging, setIsLabelDragging] = useState(false)
  const [isInputFocused, setIsInputFocused] = useState(false)
  const interactionActiveRef = useRef(false)
  const enterCommittedValueRef = useRef<number | null>(null)

  // Refs for cleanup of label drag event listeners on unmount
  const labelDragListenersRef = useRef<{
    move: ((e: MouseEvent) => void) | null
    up: (() => void) | null
  }>({ move: null, up: null })

  const clearLabelDragListeners = React.useCallback(() => {
    const listeners = labelDragListenersRef.current
    if (listeners.move) {
      window.removeEventListener('mousemove', listeners.move)
    }
    if (listeners.up) {
      window.removeEventListener('mouseup', listeners.up)
    }
    labelDragListenersRef.current.move = null
    labelDragListenersRef.current.up = null
  }, [])

  // Sync input value with external value, but only when input is not focused
  useEffect(() => {
    if (!isInputFocused) {
      setInputValue(formatNumericValue(displayNumber, decimals))
    }
  }, [displayNumber, decimals, isInputFocused])

  useEffect(() => {
    if (!disabled) return

    if (interactionActiveRef.current) {
      interactionActiveRef.current = false
      onInteractionEnd?.()
    }
    clearLabelDragListeners()
    document.body.style.cursor = ''
    setIsDragging(false)
    setIsLabelDragging(false)
    setIsInputFocused(false)
    enterCommittedValueRef.current = null
    setInputValue(formatNumericValue(displayNumber, decimals))
  }, [clearLabelDragListeners, decimals, disabled, displayNumber, onInteractionEnd])

  // Cleanup event listeners on unmount
  useEffect(() => {
    return () => {
      clearLabelDragListeners()
      // Also restore cursor if unmounted while dragging
      document.body.style.cursor = ''
    }
  }, [clearLabelDragListeners])

  const beginInteraction = () => {
    if (disabled || interactionActiveRef.current) return
    interactionActiveRef.current = true
    setIsDragging(true)
    soundManager.playClick()
    onInteractionStart?.()
  }

  const endInteraction = () => {
    if (disabled || !interactionActiveRef.current) return
    interactionActiveRef.current = false
    setIsDragging(false)
    onInteractionEnd?.()
  }

  const publishValue = (rawValue: number) => {
    const newValue = snapNumberToStep(rawValue, min, max, step)
    if (Object.is(newValue, value)) return
    React.startTransition(() => {
      onChange(newValue)
    })
  }

  // Label Drag Logic
  const handleLabelMouseDown = (e: React.MouseEvent) => {
    if (disabled) return
    beginInteraction()
    setIsLabelDragging(true)
    e.preventDefault()
    document.body.style.cursor = 'ew-resize'

    const startX = e.clientX
    const startValue = value
    const range = max - min
    const sensitivity = e.shiftKey ? DRAG_SENSITIVITY_PRECISE : DRAG_SENSITIVITY_NORMAL

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX
      // Map pixels to value
      const change = delta * (range / DRAG_PIXELS_TO_FULL_RANGE) * sensitivity
      publishValue(startValue + change)
    }

    const handleMouseUp = () => {
      setIsLabelDragging(false)
      document.body.style.cursor = ''
      endInteraction()
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      // Clear refs
      labelDragListenersRef.current.move = null
      labelDragListenersRef.current.up = null
    }

    // Store refs for cleanup on unmount
    labelDragListenersRef.current.move = handleMouseMove
    labelDragListenersRef.current.up = handleMouseUp

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const commitInputValue = () => {
    if (disabled) {
      const currentValue = formatNumericValue(displayNumber, decimals)
      setInputValue(currentValue)
      return displayNumber
    }

    const parsedValue = parseSliderInputValue(inputValue)
    const newValue = parsedValue ?? value
    const snappedValue = snapNumberToStep(newValue, min, max, step)
    const alreadyCommittedFromEnter =
      enterCommittedValueRef.current !== null && Object.is(enterCommittedValueRef.current, snappedValue)

    if (!alreadyCommittedFromEnter && !Object.is(snappedValue, value)) {
      onChange(snappedValue)
    }
    setInputValue(formatNumericValue(snappedValue, decimals))
    return snappedValue
  }

  const handleInputBlur = () => {
    commitInputValue()
    enterCommittedValueRef.current = null
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      enterCommittedValueRef.current = commitInputValue()
      ;(e.target as HTMLInputElement).blur()
    }
  }

  const displayValue = formatValue ? formatValue(displayNumber) : formatNumericValue(displayNumber, decimals)

  return (
    <div
      className={`group/slider relative select-none w-full ${className} ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      onMouseEnter={() => {
        setIsHovered(true)
        soundManager.playHover()
      }}
      onMouseLeave={() => {
        setIsHovered(false)
      }}
      data-testid={dataTestId}
    >
      {/* Header: Label and Value */}
      <div className='flex items-center justify-between mb-2 h-5'>
        <label
          htmlFor={id}
          className={`
            text-[11px] font-medium transition-colors tracking-wide flex items-center gap-1 min-w-0 truncate
            ${isLabelDragging ? 'text-accent cursor-ew-resize' : 'text-text-secondary group-hover/slider:text-text-primary cursor-ew-resize'}
          `}
          title={tooltip ?? 'Drag label to adjust value'}
          onMouseDown={handleLabelMouseDown}
        >
          {label}
        </label>

        {showValue && (
          <div className='flex items-center shrink-0 ms-2'>
            <div className='relative w-[8ch] h-5 flex items-center'>
              <m.input
                type='text'
                value={inputValue}
                onChange={handleInputChange}
                onFocus={() => {
                  enterCommittedValueRef.current = null
                  setIsInputFocused(true)
                }}
                onBlur={() => {
                  setIsInputFocused(false)
                  handleInputBlur()
                }}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                className={`
                    w-full h-full ps-1.5 text-right font-mono text-[10px]
                    bg-[var(--bg-hover)] border border-border-subtle rounded
                    text-text-primary
                    hover:border-border-default hover:bg-[var(--bg-active)]
                    focus:border-[var(--theme-accent)] focus:bg-[var(--bg-active)] focus:outline-none
                    transition-colors duration-150
                    ${unit ? 'pe-7' : 'pe-1.5'}
                  `}
                data-testid={dataTestId ? `${dataTestId}-input` : undefined}
              />
              {unit && (
                <span className='absolute end-1.5 top-1/2 -translate-y-1/2 text-[9px] text-text-tertiary font-medium pointer-events-none'>
                  {unit}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Track Labels */}
      {(minLabel || maxLabel) && (
        <div className='flex justify-between text-[9px] text-text-tertiary mb-1 px-0.5'>
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}

      {/* Slider Track Area */}
      <div className='relative h-5 flex items-center touch-none'>
        {/* Track Background */}
        <div className='absolute w-full h-[3px] bg-[var(--bg-hover)] rounded-full overflow-hidden transition-colors duration-300 group-hover/slider:bg-[var(--bg-active)] backdrop-blur-sm shadow-inner'>
          {/* Active Fill Track - Gradient */}
          <div
            className='h-full bg-gradient-to-r from-accent/50 to-accent shadow-[0_0_10px_var(--color-accent-glow)] opacity-80 group-hover/slider:opacity-100 transition-all duration-100 ease-out'
            data-testid={dataTestId ? `${dataTestId}-track-fill` : undefined}
            style={sx({ width: `${String(percentage)}%` })}
          />
        </div>

        {/* Native Input - Invisible but clickable */}
        <m.input
          id={id}
          type='range'
          min={min}
          max={max}
          step={step}
          value={displayNumber}
          data-testid={dataTestId ? `${dataTestId}-range-input` : undefined}
          onChange={(e) => {
            publishValue(Number(e.target.value))
          }}
          onBlur={endInteraction}
          onPointerCancel={endInteraction}
          onPointerDown={beginInteraction}
          onPointerUp={endInteraction}
          disabled={disabled}
          className='absolute w-full h-full !opacity-0 !appearance-none cursor-pointer disabled:cursor-not-allowed z-20'
          style={sx({ WebkitAppearance: 'none' })}
          aria-label={label}
        />

        {/* Custom Thumb */}
        <div
          className={`
            absolute h-3.5 w-3.5 rounded-full 
            bg-background border border-accent 
            shadow-[0_0_12px_var(--color-accent-glow)] 
            pointer-events-none z-10 
            transition-transform duration-100 ease-out
            flex items-center justify-center
            ${isDragging || isLabelDragging ? 'scale-125 bg-accent' : 'scale-100 group-hover/slider:scale-110'}
          `}
          style={sx({ left: `calc(${String(percentage)}% - 7px)` })}
        >
          <div
            className={`w-1 h-1 rounded-full bg-text-primary transition-opacity duration-200 ${isDragging || isHovered ? 'opacity-100' : 'opacity-50'}`}
          />
        </div>

        {/* Tooltip while dragging */}
        <AnimatePresence>
          {(isDragging || isLabelDragging) && (
            <m.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: -20, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              className='absolute top-0 -translate-x-1/2 px-2 py-1 glass-panel-dark border border-border-default rounded text-[10px] font-mono text-accent pointer-events-none shadow-xl z-30 whitespace-nowrap'
              style={sx({ left: `${String(percentage)}%` })}
            >
              {displayValue}
              {unit}
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {showRange && (
        <div
          className='flex items-center justify-between px-0.5 pt-0.5 text-[9px] font-mono text-text-tertiary'
          data-testid={dataTestId ? `${dataTestId}-range` : undefined}
        >
          <span data-testid={dataTestId ? `${dataTestId}-range-min` : undefined}>{formatBoundLabel(min, unit)}</span>
          <span data-testid={dataTestId ? `${dataTestId}-range-max` : undefined}>{formatBoundLabel(max, unit)}</span>
        </div>
      )}
    </div>
  )
}

function parseSliderInputValue(inputValue: string): number | null {
  const trimmedValue = inputValue.trim()
  if (trimmedValue.length === 0) return null

  const parsedValue = Number(trimmedValue)
  return Number.isFinite(parsedValue) ? parsedValue : null
}

function formatBoundLabel(value: number, unit: string): string {
  if (!Number.isFinite(value)) return ''
  const formatted = Number.isInteger(value) ? String(value) : value.toString()
  return unit ? `${formatted}${unit}` : formatted
}

function sliderTrackPercent(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) return 0
  return clampNumber(((value - min) / (max - min)) * 100, 0, 100)
}
