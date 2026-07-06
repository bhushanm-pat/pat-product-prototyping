/**
 * LabFeaturePanel
 *
 * Shared layout for one Prototype Lab feature block: heading, status rows,
 * and a wrapping action-button row.
 */

import React from 'react'
import { StatusRow } from '@/demo-ui/components/ui/feedback/StatusTable'

interface LabFeaturePanelProps {
  title: string
  rows: Array<{ label: string; value: string }>
  children?: React.ReactNode
}

/**
 * Renders one prototype feature's demo controls inside the Prototype Lab.
 *
 * @returns Section block with status rows and action buttons.
 */
export const LabFeaturePanel: React.FC<LabFeaturePanelProps> = ({ title, rows, children }) => (
  <div className='space-y-2'>
    <p className='font-semibold'>{title}</p>
    <div aria-label={`${title} status`} className='space-y-1 text-xs' role='status'>
      {rows.map((row) => (
        <StatusRow key={row.label} label={row.label} value={row.value} />
      ))}
    </div>
    {children != null ? (
      <div aria-label={`${title} review actions`} className='mt-1 flex flex-wrap gap-2' role='group'>
        {children}
      </div>
    ) : null}
  </div>
)
