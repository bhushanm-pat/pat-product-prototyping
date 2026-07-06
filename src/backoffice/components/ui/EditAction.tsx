import React from 'react'
import { Pencil } from 'lucide-react'

interface EditActionProps {
  /** Click handler */
  onClick: () => void
  /** Accessible label (default: "Edit") */
  label?: string
  /** data-testid for testing */
  'data-testid'?: string
}

/**
 * Standardized edit action button for backoffice table rows.
 * Uses a lucide icon with proper accessibility instead of emoji.
 */
export const EditAction: React.FC<EditActionProps> = ({
  onClick,
  label = 'Edit',
  'data-testid': testId = 'bo-edit-action',
  ...props
}) => {
  return (
    <button
      type='button'
      data-testid={testId}
      onClick={onClick}
      className='p-1.5 text-bo-info-600 hover:text-bo-info-700 hover:bg-bo-gray-100 rounded transition-colors'
      title={label}
      aria-label={label}
      {...props}
    >
      <Pencil size={14} />
    </button>
  )
}
