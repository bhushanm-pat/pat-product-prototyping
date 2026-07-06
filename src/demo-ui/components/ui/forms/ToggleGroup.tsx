import React from 'react'
import { m, LayoutGroup } from 'motion/react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { Tooltip } from '@/demo-ui/components/ui/feedback/Tooltip'

export interface ToggleOption<T extends string = string> {
  value: T
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type ToggleGroupOptionButtonProps = {
  'aria-controls'?: string
  'aria-describedby'?: string
  'aria-haspopup'?: React.AriaAttributes['aria-haspopup']
  id?: string
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  onFocus?: React.FocusEventHandler<HTMLButtonElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>
  onMouseEnter?: React.MouseEventHandler<HTMLButtonElement>
  onMouseLeave?: React.MouseEventHandler<HTMLButtonElement>
  style?: React.CSSProperties
} & Partial<Record<`data-${string}`, string | number | boolean>>

export interface ToggleGroupProps<T extends string = string> {
  options: readonly ToggleOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  density?: 'default' | 'compact'
  distribution?: 'equal' | 'content'
  disabled?: boolean
  ariaLabel?: string
  tooltip?: React.ReactNode
  optionButtonProps?: ToggleGroupOptionButtonProps
  'data-testid'?: string
}

type ToggleDensity = NonNullable<ToggleGroupProps['density']>
type ToggleDistribution = NonNullable<ToggleGroupProps['distribution']>

function firstEnabledOptionIndex<T extends string>(
  options: readonly ToggleOption<T>[],
  groupDisabled: boolean,
): number | null {
  if (groupDisabled) return null
  const index = options.findIndex((option) => option.disabled !== true)
  return index >= 0 ? index : null
}

function lastEnabledOptionIndex<T extends string>(
  options: readonly ToggleOption<T>[],
  groupDisabled: boolean,
): number | null {
  if (groupDisabled) return null
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (options[index]?.disabled !== true) return index
  }
  return null
}

function nextEnabledOptionIndex<T extends string>(
  options: readonly ToggleOption<T>[],
  currentIndex: number,
  direction: 1 | -1,
  groupDisabled: boolean,
): number | null {
  if (groupDisabled || options.length === 0) return null

  for (let step = 1; step <= options.length; step += 1) {
    const index = (currentIndex + direction * step + options.length) % options.length
    if (options[index]?.disabled !== true) return index
  }

  return null
}

function keyboardTargetIndex<T extends string>(
  options: readonly ToggleOption<T>[],
  currentIndex: number,
  key: string,
  groupDisabled: boolean,
): number | null {
  if (key === 'Home') return firstEnabledOptionIndex(options, groupDisabled)
  if (key === 'End') return lastEnabledOptionIndex(options, groupDisabled)
  if (key === 'ArrowRight' || key === 'ArrowDown') {
    return nextEnabledOptionIndex(options, currentIndex, 1, groupDisabled)
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    return nextEnabledOptionIndex(options, currentIndex, -1, groupDisabled)
  }
  return null
}

/**
 * Renders the Toggle Group mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ToggleGroup = <T extends string = string>({
  options,
  value,
  onChange,
  className = '',
  density = 'default',
  distribution = 'equal',
  disabled = false,
  ariaLabel,
  tooltip,
  optionButtonProps,
  'data-testid': testId,
}: ToggleGroupProps<T>) => {
  const layoutId = React.useId()
  const optionButtonRefsRef = React.useRef<Array<HTMLButtonElement | null>>([])
  const fallbackFocusIndex = firstEnabledOptionIndex(options, disabled)
  const fallbackValue = fallbackFocusIndex === null ? undefined : options[fallbackFocusIndex]?.value
  const selectedOption = options.find((option) => option.value === value)
  const valueExists = selectedOption !== undefined && (disabled || selectedOption.disabled !== true)
  const activeValue = valueExists ? value : fallbackValue
  const selectedIndex = options.findIndex((option) => option.value === activeValue)

  React.useEffect(() => {
    if (!valueExists && fallbackValue !== undefined) {
      onChange(fallbackValue)
    }
  }, [fallbackValue, onChange, value, valueExists])

  const handleKeyboardNavigate = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const targetIndex = keyboardTargetIndex(options, index, event.key, disabled)
    if (targetIndex === null) return
    const targetOption = options[targetIndex]
    if (!targetOption) return

    event.preventDefault()
    if (targetOption.value !== activeValue) {
      onChange(targetOption.value)
      soundManager.playClick()
    }
    optionButtonRefsRef.current[targetIndex]?.focus()
  }

  const group = (
    <div
      className={toggleGroupRootClass(density, distribution, className)}
      role='radiogroup'
      aria-label={ariaLabel}
      data-testid={testId}
      style={toggleGroupStyle(distribution, options.length)}
    >
      {options.map((option, index) => {
        const isSelected = option.value === activeValue
        const isDisabled = disabled || option.disabled === true
        const isFocusable = isSelected || (selectedIndex < 0 && index === fallbackFocusIndex)
        const hasIcon = hasRenderableNode(option.icon)
        const { onKeyDown, onMouseEnter, ...buttonProps } = optionButtonProps ?? {}
        return (
          <m.button
            key={option.value}
            {...buttonProps}
            ref={(element) => {
              optionButtonRefsRef.current[index] = element
            }}
            type='button'
            onClick={() => {
              if (!isDisabled && !isSelected) {
                onChange(option.value)
                soundManager.playClick()
              }
            }}
            onMouseEnter={(event) => {
              onMouseEnter?.(event)
              if (!isSelected && !isDisabled) {
                soundManager.playHover()
              }
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (!event.defaultPrevented) {
                handleKeyboardNavigate(event, index)
              }
            }}
            disabled={isDisabled}
            tabIndex={isFocusable ? 0 : -1}
            className={toggleOptionClass(density, hasIcon, isSelected)}
            role='radio'
            aria-checked={isSelected}
            aria-pressed={isSelected}
            aria-label={hasIcon ? option.label : undefined}
            title={hasIcon ? option.label : undefined}
            data-toggle-option-index={index}
            data-testid={testId ? `${testId}-${option.value}` : undefined}
          >
            {isSelected && (
              <m.div
                layoutId={`active-bg-${layoutId}`}
                className='absolute inset-0 bg-accent/15 border border-accent/40 rounded-md shadow-[0_0_15px_color-mix(in_oklch,var(--color-accent)_15%,transparent)] z-[-1]'
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
            <span className={toggleOptionContentClass(hasIcon)}>{hasIcon ? option.icon : option.label}</span>
          </m.button>
        )
      })}
    </div>
  )

  return (
    <LayoutGroup id={layoutId}>
      {hasRenderableNode(tooltip) ? (
        <Tooltip content={tooltip} className={distribution === 'equal' ? 'w-full block' : 'inline-flex max-w-full'}>
          {group}
        </Tooltip>
      ) : (
        group
      )}
    </LayoutGroup>
  )
}

function toggleGroupRootClass(density: ToggleDensity, distribution: ToggleDistribution, className: string): string {
  const layoutClass = distribution === 'equal' ? 'grid w-full' : 'inline-flex w-max max-w-full align-middle'
  const densityClass = density === 'compact' ? 'p-0.5 gap-0.5 rounded-lg min-h-7' : 'p-1 gap-1 rounded-lg'

  return `${layoutClass} ${densityClass} glass-input border border-[var(--border-subtle)] ${className}`
}

function toggleGroupStyle(distribution: ToggleDistribution, optionCount: number): React.CSSProperties | undefined {
  if (distribution !== 'equal') return undefined
  return { gridTemplateColumns: `repeat(${String(optionCount)}, minmax(0, 1fr))` }
}

function toggleOptionClass(density: ToggleDensity, hasIcon: boolean, isSelected: boolean): string {
  const densityClass = density === 'compact' ? 'px-1 py-1 text-[10px] leading-none' : 'px-3 py-1.5 text-xs'
  const iconClass = hasIcon ? 'inline-flex items-center justify-center' : ''
  const toneClass = isSelected ? 'text-accent' : 'text-text-secondary hover:text-text-primary'

  return `
    relative min-w-0 overflow-hidden rounded-md font-medium transition-colors duration-200 z-10
    cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-1 focus-visible:ring-accent/40 focus-visible:ring-inset
    ${densityClass} ${iconClass} ${toneClass}
  `
}

function toggleOptionContentClass(hasIcon: boolean): string {
  return hasIcon
    ? 'relative z-10 flex min-w-0 items-center justify-center'
    : 'relative z-10 block min-w-0 truncate whitespace-nowrap'
}

function hasRenderableNode(node: React.ReactNode): boolean {
  return node !== null && node !== undefined && node !== false
}
