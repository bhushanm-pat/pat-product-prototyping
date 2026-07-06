import React from 'react'
import { m } from 'motion/react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { Tooltip } from '@/demo-ui/components/ui/feedback/Tooltip'

export type SwitchLabelPlacement = 'inline' | 'top'

export interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  ariaLabel?: string
  label?: string
  labelPlacement?: SwitchLabelPlacement
  disabled?: boolean
  className?: string
  iconOn?: React.ReactNode
  iconOff?: React.ReactNode
  tooltip?: React.ReactNode
  'data-testid'?: string
}

/**
 * Renders the Switch mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onCheckedChange,
  ariaLabel,
  label,
  labelPlacement = 'inline',
  disabled = false,
  className = '',
  iconOn,
  iconOff,
  tooltip,
  'data-testid': dataTestId,
}) => {
  const isLabelTop = labelPlacement === 'top'
  const rootClass = isLabelTop
    ? 'flex flex-col items-start gap-2 cursor-pointer select-none group/switch relative'
    : 'flex items-center gap-3 cursor-pointer select-none group/switch relative'
  const labelElement =
    label !== undefined && label.length > 0 ? (
      <span className='text-xs font-medium text-text-secondary group-hover/switch:text-text-primary transition-colors tracking-wide'>
        {label}
      </span>
    ) : null

  const switchContent = (
    <label
      className={`
        ${rootClass}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      onMouseEnter={() => {
        if (!disabled) {
          soundManager.playHover()
        }
      }}
      data-testid={dataTestId}
    >
      {isLabelTop ? labelElement : null}

      <div className='relative isolate w-11 h-6 min-w-[2.75rem] flex-none'>
        <m.input
          type='checkbox'
          className='sr-only'
          checked={checked}
          onChange={(e) => {
            if (!disabled) {
              onCheckedChange(e.target.checked)
              soundManager.playClick()
            }
          }}
          disabled={disabled}
          role='switch'
          aria-checked={checked}
          aria-label={ariaLabel ?? label}
        />

        {/* Track */}
        <div
          className={`
            absolute inset-0 rounded-full border transition-all duration-300 ease-out
            ${
              checked
                ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)] shadow-[0_0_15px_var(--theme-accent-glow)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-default)] group-hover/switch:bg-[var(--bg-hover)]'
            }
          `}
        />

        {/* Thumb */}
        <m.div
          data-testid={dataTestId !== undefined ? `${dataTestId}-thumb` : undefined}
          initial={false}
          transition={{
            type: 'spring',
            stiffness: 700,
            damping: 30,
          }}
          animate={{
            x: checked ? 22 : 2,
          }}
          className={`
            absolute top-0.5 start-0 w-5 h-5 rounded-full shadow-md z-10
            flex items-center justify-center overflow-hidden
            transition-colors duration-200 pointer-events-none
            ${checked ? 'bg-[var(--text-inverse)]' : 'bg-text-secondary group-hover/switch:bg-text-primary'}
          `}
        >
          {/* Icon Animations */}
          <div className='relative w-full h-full flex items-center justify-center'>
            {Boolean(iconOn) && (
              <m.div
                aria-hidden='true'
                data-testid={dataTestId !== undefined ? `${dataTestId}-icon-on` : undefined}
                initial={false}
                animate={{ opacity: checked ? 1 : 0, scale: checked ? 1 : 0.5 }}
                className='absolute text-accent text-[10px]'
              >
                {iconOn}
              </m.div>
            )}
            {Boolean(iconOff) && (
              <m.div
                aria-hidden='true'
                data-testid={dataTestId !== undefined ? `${dataTestId}-icon-off` : undefined}
                initial={false}
                animate={{ opacity: checked ? 0 : 1, scale: checked ? 0.5 : 1 }}
                className='absolute text-background text-[10px]'
              >
                {iconOff}
              </m.div>
            )}
          </div>
        </m.div>
      </div>

      {!isLabelTop ? labelElement : null}
    </label>
  )

  if (tooltip === undefined || tooltip === null || tooltip === false) return switchContent

  return (
    <Tooltip content={tooltip} className={isLabelTop ? 'inline-flex' : ''}>
      {switchContent}
    </Tooltip>
  )
}
