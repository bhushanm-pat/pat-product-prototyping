import React from 'react'
import { useBOCategory } from '@/backoffice/stores/boShellStore'
import { BOHeader } from './BOHeader'
import { BOSidebar } from './BOSidebar'
import { BOAccountSidebar } from './BOAccountSidebar'
import { BOPaymentSidebar } from './BOPaymentSidebar'

interface BOLayoutProps {
  children: React.ReactNode
}

const CategorySidebar: React.FC = () => {
  const boCategory = useBOCategory()

  switch (boCategory) {
    case 'gaming-features':
      return <BOSidebar />
    case 'account':
      return <BOAccountSidebar />
    case 'payment':
      return <BOPaymentSidebar />
    default:
      return <BOSidebar />
  }
}

/**
 * Renders the BOLayout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOLayout: React.FC<BOLayoutProps> = ({ children }) => {
  return (
    <div
      data-bo
      data-testid='bo-layout'
      className='flex h-full flex-col bg-bo-bg-app font-sans text-bo-text-primary antialiased'
    >
      <BOHeader />
      <div className='flex min-h-0 flex-1 overflow-hidden max-[720px]:flex-col'>
        <CategorySidebar />
        <main className='min-w-0 flex-1 overflow-y-auto p-6 max-[720px]:p-3' data-testid='bo-main'>
          {children}
        </main>
      </div>
    </div>
  )
}
