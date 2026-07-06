import type { ReactNode } from 'react'

type SimulatorLiveStatusSpacing = 'default' | 'compact'

const statusSpacingClasses: Record<SimulatorLiveStatusSpacing, string> = {
  default: 'space-y-3',
  compact: 'space-y-2',
}

interface SimulatorLiveStatusPanelProps {
  children: ReactNode
}

interface SimulatorLiveStatusRegionProps {
  ariaLabel: string
  children: ReactNode
  spacing?: SimulatorLiveStatusSpacing
}

interface SimulatorLiveStatusSectionProps {
  children: ReactNode
  label: string
  separated?: boolean
  spacing?: SimulatorLiveStatusSpacing
}

interface SimulatorButtonGridProps {
  children: ReactNode
}

interface SimulatorWrappedButtonGroupProps {
  children: ReactNode
  label: string
  spacing?: SimulatorLiveStatusSpacing
}

/**
 * Renders shared vertical framing for simulator live-status panels.
 *
 * @param props - Panel children.
 * @returns Shared simulator live-status panel chrome.
 */
export function SimulatorLiveStatusPanel({ children }: SimulatorLiveStatusPanelProps) {
  return <div className='space-y-3'>{children}</div>
}

/**
 * Renders an accessible live status region with simulator-specific content.
 *
 * @param props - Status region label, spacing, and children.
 * @returns Shared simulator live status region chrome.
 */
export function SimulatorLiveStatusRegion({
  ariaLabel,
  children,
  spacing = 'default',
}: SimulatorLiveStatusRegionProps) {
  return (
    <div aria-label={ariaLabel} className={statusSpacingClasses[spacing]} role='status'>
      {children}
    </div>
  )
}

/**
 * Renders a labeled simulator action/debug section with optional divider chrome.
 *
 * @param props - Section label, divider mode, spacing, and children.
 * @returns Shared simulator section chrome.
 */
export function SimulatorLiveStatusSection({
  children,
  label,
  separated = true,
  spacing = 'default',
}: SimulatorLiveStatusSectionProps) {
  const sectionClasses = [separated ? 'border-t border-border-subtle pt-3' : 'pt-2', statusSpacingClasses[spacing]]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={sectionClasses}>
      <span className='text-xs uppercase tracking-wider text-text-tertiary'>{label}</span>
      {children}
    </div>
  )
}

/**
 * Renders the standard two-column simulator button grid.
 *
 * @param props - Grid children.
 * @returns Shared two-column simulator button grid chrome.
 */
export function SimulatorButtonGrid({ children }: SimulatorButtonGridProps) {
  return <div className='grid grid-cols-2 gap-2'>{children}</div>
}

/**
 * Renders a labeled wrap group for compact simulator debug buttons.
 *
 * @param props - Group label, spacing, and button children.
 * @returns Shared wrapped simulator button group chrome.
 */
export function SimulatorWrappedButtonGroup({
  children,
  label,
  spacing = 'default',
}: SimulatorWrappedButtonGroupProps) {
  return (
    <div className={statusSpacingClasses[spacing]}>
      <span className='text-xs text-text-tertiary'>{label}</span>
      <div className='flex flex-wrap gap-1'>{children}</div>
    </div>
  )
}
