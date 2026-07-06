import React from 'react'

interface LockIconProps {
  className?: string
  tooltip?: string
}

/**
 * Lock icon component for indicating locked fields on templates
 * Per PRD Story 14: Show visual lock indicator on non-editable fields
 */
export const LockIcon: React.FC<LockIconProps> = ({ className = '', tooltip }) => {
  return (
    <span
      className={`inline-flex items-center text-bo-amber-500 ${className}`}
      title={tooltip ?? 'This field is locked because the lottery has started'}
    >
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='currentColor' className='w-4 h-4'>
        <path
          fillRule='evenodd'
          d='M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z'
          clipRule='evenodd'
        />
      </svg>
    </span>
  )
}
