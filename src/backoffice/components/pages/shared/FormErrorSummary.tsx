import React from 'react'

interface FormErrorSummaryProps {
  errors: Record<string, string>
  maxItems?: number
  'data-testid'?: string
}

/**
 * Renders a tokenized summary for form validation errors.
 *
 * @returns JSX for the backoffice mock experience.
 */
export const FormErrorSummary: React.FC<FormErrorSummaryProps> = ({ errors, maxItems = 5, 'data-testid': testId }) => {
  const entries = Object.entries(errors)
  if (entries.length === 0) return null

  return (
    <div data-testid={testId} className='p-4 bg-bo-danger/10 border border-bo-danger/20 rounded-lg'>
      <p className='text-sm font-medium text-bo-danger mb-2'>Please fix the following errors:</p>
      <ul className='list-disc list-inside text-sm text-bo-danger'>
        {entries.slice(0, maxItems).map(([field, message]) => (
          <li key={field}>{message}</li>
        ))}
        {entries.length > maxItems && <li>...and {entries.length - maxItems} more errors</li>}
      </ul>
    </div>
  )
}
