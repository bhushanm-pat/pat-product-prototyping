import React from 'react'
import { Card, CardHeader, CardContent, CardTitle } from '@/backoffice/components/ui'

interface AccountPlaceholderPageProps {
  title: string
  description: string
  emoji: string
}

/**
 * Renders the Account Placeholder Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountPlaceholderPage: React.FC<AccountPlaceholderPageProps> = ({ title, description, emoji }) => {
  return (
    <div className='flex flex-col gap-6'>
      <Card>
        <CardHeader variant='gradient-blue'>
          <CardTitle>
            {emoji} {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col items-center justify-center py-12 text-center'>
            <p className='text-sm text-bo-text-primary mb-2'>{description}</p>
            <p className='text-xs text-bo-text-muted'>
              This section is a placeholder. Implement based on actual Retool structure.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
