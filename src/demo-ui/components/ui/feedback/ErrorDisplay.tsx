import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

/**
 * ErrorDisplay - Shared error UI component
 *
 * Used by both ErrorBoundary and RouterErrorFallback.
 * Renders a centered error message with optional details and action button.
 * Uses CSS variables directly for demo-ui theming compatibility.
 */

interface ErrorDisplayProps {
  title?: string
  message?: string
  details?: string
  actionLabel?: string
  onAction?: () => void
}

/**
 * ErrorDisplay Component
 *
 * Renders the error UI with demo-ui theming.
 * Uses inline CSS variable references to work in #error-portal
 * which has data-demo-ui but may not have full Tailwind utility support.
 */
export function ErrorDisplay({
  title = 'Something went wrong',
  message = 'An error occurred while rendering the application.',
  details,
  actionLabel = 'Reload Page',
  onAction = () => {
    window.location.reload()
  },
}: ErrorDisplayProps) {
  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      style={sx({
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-primary)',
      })}
    >
      <div
        aria-live='assertive'
        className='w-full max-w-md rounded-lg p-6 backdrop-blur-md'
        data-testid='error-display-alert'
        role='alert'
        style={sx({
          backgroundColor: 'var(--bg-danger)',
          border: '1px solid var(--border-danger)',
        })}
      >
        <h2 className='mb-4 text-xl font-bold' style={sx({ color: 'var(--text-danger)' })}>
          {title}
        </h2>
        <p className='mb-4 text-sm' style={sx({ color: 'var(--text-secondary)' })}>
          {message}
        </p>
        {details && (
          <pre
            className='mb-4 max-h-40 overflow-auto rounded p-2 text-xs'
            style={sx({
              backgroundColor: 'var(--bg-overlay)',
              color: 'var(--text-danger)',
            })}
          >
            {details}
          </pre>
        )}
        <MotionEl.button
          data-testid='error-display-retry'
          type='button'
          className='rounded px-4 py-2 text-sm font-semibold transition-colors hover:brightness-110'
          style={sx({
            backgroundColor: 'var(--bg-danger-solid)',
            color: 'var(--text-inverse)',
          })}
          onClick={onAction}
        >
          {actionLabel}
        </MotionEl.button>
      </div>
    </div>
  )
}
