import React from 'react'
import { cn } from '@/backoffice/theme'

/** Props for a backoffice form tab panel. */
export interface TabPanelProps {
  id: string
  activeId: string
  children: React.ReactNode
  className?: string
}

/**
 * Renders tab-panel content only while its `id` matches the active tab.
 *
 * Panel-gating helper for backoffice editor forms (lottery, theme, chain-offer
 * themes). The shared Retool `Tabs` primitive ships only the tab strip, so
 * panel content is gated here to preserve the existing show/hide behavior.
 *
 * @returns The panel content when active, otherwise `null`.
 */
export const TabPanel: React.FC<TabPanelProps> = ({ id, activeId, children, className }) => {
  if (id !== activeId) return null

  return (
    <div
      data-testid='tabs-tabpanel'
      role='tabpanel'
      id={`tabpanel-${id}`}
      aria-labelledby={id}
      className={cn(
        'mt-2 ring-offset-bo-bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bo-primary focus-visible:ring-offset-2',
        className,
      )}
    >
      {children}
    </div>
  )
}
