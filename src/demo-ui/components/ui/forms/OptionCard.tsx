/**
 * OptionCard Component
 *
 * A two-line selection card button with built-in sound effects.
 * Used for device/viewport selection where each option displays
 * a primary label and secondary description.
 */

import React from 'react'
import { m } from 'motion/react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'

const OPTION_CARD_SELECTOR = '[data-option-card="true"]:not(:disabled)'

export interface OptionCardProps {
  /** Primary label (first line) */
  label: React.ReactNode
  /** Secondary description (second line) */
  description: React.ReactNode
  /** Whether this option is currently selected */
  isSelected: boolean
  /** Callback when option is selected */
  onSelect: () => void
  /** Layout ID for shared layout animations */
  layoutId: string
  /** Unique identifier for the layout animation */
  layoutPrefix: string
  /** Test ID for testing */
  'data-testid'?: string
  /** Optional icon to display before the label */
  icon?: React.ReactNode
}

/**
 * OptionCard - A selectable card with two-line layout and sound effects.
 *
 * Features:
 * - Two-line layout (label + description)
 * - Built-in hover and click sounds
 * - Selection state with animated background
 * - Consistent styling across usage
 */
export const OptionCard: React.FC<OptionCardProps> = ({
  label,
  description,
  isSelected,
  onSelect,
  layoutId,
  layoutPrefix,
  'data-testid': testId,
  icon,
}) => {
  return (
    <m.button
      type='button'
      onClick={() => {
        if (!isSelected) {
          onSelect()
          soundManager.playClick()
        }
      }}
      onMouseEnter={() => {
        if (!isSelected) {
          soundManager.playHover()
        }
      }}
      onKeyDown={(event) => {
        handleOptionCardKeyDown(event)
      }}
      className={`
        relative flex flex-col items-start gap-1 p-2.5 rounded-lg text-start transition-colors duration-200
        border outline-none focus:outline-none focus-visible:ring-1 focus-visible:ring-accent/50 cursor-pointer
        ${
          isSelected
            ? 'border-accent/40 text-[var(--text-primary)]'
            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] hover:bg-[var(--bg-hover)]'
        }
      `}
      aria-checked={isSelected}
      aria-pressed={isSelected}
      data-option-card='true'
      data-testid={testId}
      role='radio'
    >
      {/* Selected background indicator */}
      {isSelected && (
        <m.div
          layoutId={`${layoutPrefix}-active-${layoutId}`}
          className='absolute inset-0 bg-accent/10 rounded-lg shadow-[0_0_12px_color-mix(in_oklch,var(--color-accent)_20%,transparent)]'
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}

      {/* Line 1: Icon + Label */}
      <div className='relative z-10 flex items-center gap-2 w-full'>
        {icon}
        <span className='text-[11px] font-medium truncate flex-1'>{label}</span>
      </div>

      {/* Line 2: Description */}
      <div className='relative z-10 flex items-center gap-2 w-full'>
        <span className='text-[9px] text-[var(--text-tertiary)]'>{description}</span>
      </div>
    </m.button>
  )
}

function handleOptionCardKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
  const target = nextOptionCard(event)
  if (target === null) return
  event.preventDefault()
  target.focus()
  target.click()
}

function nextOptionCard(event: React.KeyboardEvent<HTMLButtonElement>): HTMLButtonElement | null {
  const group = event.currentTarget.closest('[role="radiogroup"]')
  if (group === null) return null
  const options = Array.from(group.querySelectorAll<HTMLButtonElement>(OPTION_CARD_SELECTOR))
  const currentIndex = options.indexOf(event.currentTarget)
  if (currentIndex === -1 || options.length === 0) return null

  if (event.key === 'Home') return options[0] ?? null
  if (event.key === 'End') return options.at(-1) ?? null
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    return options[(currentIndex + 1) % options.length] ?? null
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    return options[(currentIndex - 1 + options.length) % options.length] ?? null
  }
  return null
}
