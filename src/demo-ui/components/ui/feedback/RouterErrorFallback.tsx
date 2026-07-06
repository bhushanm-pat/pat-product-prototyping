/**
 * RouterErrorFallback - Error fallback for React Router errors
 *
 * Uses React Router's useRouteError hook to get error details,
 * then renders via ErrorPortal to escape container constraints.
 */

import { useRouteError, isRouteErrorResponse } from 'react-router-dom'
import { ErrorPortal } from './ErrorPortal'
import { ErrorDisplay } from './ErrorDisplay'

/**
 * RouterErrorFallback Component
 *
 * Used as errorElement in React Router routes.
 * Renders error UI via portal to #error-portal.
 */
export function RouterErrorFallback() {
  const error = useRouteError()

  let title = 'Something went wrong'
  let message = 'An unexpected error occurred'
  let details = ''

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? 'Page not found' : `Error ${String(error.status)}`
    message = error.statusText || 'An error occurred while loading this page.'
    details = ''
  } else if (error instanceof Error) {
    message = 'An error occurred while rendering the application.'
    details = error.message
  }

  return (
    <ErrorPortal>
      <ErrorDisplay
        title={title}
        message={message}
        details={details}
        actionLabel='Go Home'
        onAction={() => (window.location.href = '/')}
      />
    </ErrorPortal>
  )
}
