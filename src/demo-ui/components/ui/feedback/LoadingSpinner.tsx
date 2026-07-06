import React from 'react'
import { sx } from '@/shared/utils/sx'

interface LoadingSpinnerProps {
  ariaLabel?: string | null
  size?: number
  color?: string
  className?: string
}

/**
 * Renders the Loading Spinner mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  ariaLabel = 'Loading',
  size = 16,
  color = 'currentColor',
  className = '',
}) => {
  const isDecorative = ariaLabel === null

  return (
    <div
      className={`flex items-center justify-center ${className}`}
      aria-hidden={isDecorative ? true : undefined}
      aria-label={isDecorative ? undefined : ariaLabel}
      aria-live={isDecorative ? undefined : 'polite'}
      role={isDecorative ? undefined : 'status'}
    >
      <svg
        aria-hidden='true'
        width={size}
        height={size}
        viewBox='0 0 24 24'
        xmlns='http://www.w3.org/2000/svg'
        className='animate-spin'
        style={sx({ color })}
      >
        <circle cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='3' fill='none' className='opacity-20' />
        <path
          d='M12 2C6.47715 2 2 6.47715 2 12C2 12.6667 2.1 13.3 2.2 13.9'
          stroke='currentColor'
          strokeWidth='3'
          fill='none'
          strokeLinecap='round'
        />
      </svg>
    </div>
  )
}
