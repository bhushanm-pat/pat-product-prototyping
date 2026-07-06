import React from 'react'
import { Settings } from 'lucide-react'
import { BO_HEADER_CATEGORIES, useBOCategorySelection, type BOCategory } from '@/backoffice/stores/boShellStore'
import {
  syncAccountBackofficeUrl,
  syncGamingBackofficeUrl,
  syncPaymentBackofficeUrl,
} from '@/backoffice/lib/backofficeShareUrl'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigation } from '@/backoffice/stores/boPaymentNavigationStore'
import { Button } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'

/**
 * Renders the BOHeader mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOHeader: React.FC = () => {
  const { boCategory, setBOCategory } = useBOCategorySelection()
  const { activeTab, generalInfoSubTab, integrationsSubTab } = useBoAccountNavigation()
  const { activeView: gamingView } = useBoNavigation()
  const { activeView: paymentView } = useBoPaymentNavigation()

  const selectCategory = (category: BOCategory): void => {
    setBOCategory(category)

    switch (category) {
      case 'account':
        syncAccountBackofficeUrl(activeTab, { generalInfoSubTab, integrationsSubTab })
        break
      case 'payment':
        if (paymentView !== null) syncPaymentBackofficeUrl(paymentView)
        break
      case 'gaming-features':
        if (gamingView !== null) syncGamingBackofficeUrl(gamingView)
        break
    }
  }

  return (
    <header className='sticky top-0 z-50 flex min-h-[48px] flex-wrap items-center gap-x-3 gap-y-2 bg-bo-header-bg px-3 py-2 text-white shadow-md'>
      <div className='flex min-w-0 flex-1 items-center gap-3'>
        <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/15' aria-hidden='true'>
          <Settings size={17} strokeWidth={2.25} />
        </div>

        <nav aria-label='Backoffice categories' className='flex min-w-0 flex-1 items-center gap-3 overflow-x-auto'>
          {BO_HEADER_CATEGORIES.map((cat) => {
            const isActive = boCategory === cat.id
            return (
              <Button
                key={cat.id}
                aria-label={cat.label}
                data-testid={`boheader-category-${cat.id}`}
                variant='ghost'
                onClick={() => {
                  selectCategory(cat.id)
                }}
                className={cn(
                  'h-auto shrink-0 cursor-pointer rounded-none border-b-2 px-1 pb-1 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'text-white border-white'
                    : 'text-white/60 border-transparent hover:text-white/85 hover:bg-transparent',
                )}
              >
                {cat.shortLabel === undefined ? (
                  cat.label
                ) : (
                  <>
                    <span className='sm:hidden'>{cat.shortLabel}</span>
                    <span className='hidden sm:inline'>{cat.label}</span>
                  </>
                )}
              </Button>
            )
          })}
        </nav>
      </div>

      <div className='ml-auto flex shrink-0 items-center gap-2' data-testid='boheader-user-actions'>
        <div className='flex items-center gap-2 text-white/90'>
          <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bo-nav-accent text-sm font-semibold text-white'>
            AD
          </div>
          <span className='hidden text-sm sm:inline'>Admin</span>
        </div>

        <Button
          variant='ghost'
          size='sm'
          className='shrink-0 rounded px-2.5 py-1.5 text-xs text-white/70 transition-colors hover:text-white'
        >
          Logout
        </Button>
      </div>
    </header>
  )
}
