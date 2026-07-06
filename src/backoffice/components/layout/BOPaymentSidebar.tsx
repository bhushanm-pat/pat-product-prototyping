import React, { useMemo, useState } from 'react'
import {
  isPaymentFeatureView,
  paymentSidebarSections,
  type PaymentSidebarItem,
  type PaymentSidebarStandaloneSection,
} from '@/backoffice/config/paymentNavigation'
import { useBoPaymentNavigation } from '@/backoffice/stores/boPaymentNavigationStore'
import { syncPaymentBackofficeUrl } from '@/backoffice/lib/backofficeShareUrl'
import { BOSidebarBase, SidebarGroupComponent } from './BOSidebarBase'
import { BOSidebarSearch } from './BOSidebarSearch'
import { useActiveSidebarItemScroll } from './useActiveSidebarItemScroll'
import { Button } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'
import { filterSidebarSections, normalizeSidebarSearchQuery } from './sidebarFiltering'

const StandaloneItemComponent: React.FC<{ item: PaymentSidebarItem; isActive: boolean; onSelect: () => void }> = ({
  item,
  isActive,
  onSelect,
}) => {
  const activeItemRef = useActiveSidebarItemScroll(isActive, item.id)

  return (
    <Button
      ref={activeItemRef}
      data-active={isActive ? 'true' : undefined}
      data-testid='bopayment-sidebar-select'
      variant='ghost'
      size='sm'
      onClick={onSelect}
      className={cn(
        'block w-full px-2 py-1 rounded text-xs transition-colors text-left cursor-pointer h-auto',
        isActive
          ? 'bg-bo-nav-accent/20 text-bo-nav-accent font-medium'
          : 'text-white/60 hover:text-white/90 hover:bg-white/5',
      )}
    >
      {item.label}
    </Button>
  )
}

const StandaloneSection: React.FC<{
  section: PaymentSidebarStandaloneSection
  activeView: string | null
  onSelect: (item: PaymentSidebarItem) => void
}> = ({ section, activeView, onSelect }) => {
  const items = section.items.map((item) => (
    <StandaloneItemComponent
      key={item.id}
      item={item}
      isActive={activeView === item.id}
      onSelect={() => {
        onSelect(item)
      }}
    />
  ))

  if (section.label === undefined) {
    return <React.Fragment>{items}</React.Fragment>
  }

  return (
    <div className='mb-3'>
      <div className='px-2 py-1 text-[10px] uppercase tracking-wider text-white/40 font-semibold'>{section.label}</div>
      {items}
    </div>
  )
}

/**
 * Renders the BOPayment Sidebar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOPaymentSidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const { expandedGroups, activeView, toggleGroup, setActiveView } = useBoPaymentNavigation()
  const normalizedSearchQuery = normalizeSidebarSearchQuery(searchQuery)
  const isSearching = normalizedSearchQuery.length > 0
  const filteredSections = useMemo(() => filterSidebarSections(paymentSidebarSections, searchQuery), [searchQuery])
  const selectPaymentView = (view: string): void => {
    if (!isPaymentFeatureView(view)) return

    setActiveView(view)
    syncPaymentBackofficeUrl(view)
  }

  const header = (
    <>
      <div className='pb-2 mb-2 border-b border-white/10 text-white/90 text-xs font-semibold uppercase tracking-wide'>
        Payments
      </div>
      <BOSidebarSearch
        ariaLabel='Search Payment Backoffice navigation'
        clearAriaLabel='Clear Payment Backoffice navigation search'
        clearTestId='bopayment-sidebar-search-clear'
        inputTestId='bopayment-sidebar-search-input'
        onQueryChange={setSearchQuery}
        query={searchQuery}
        testId='bopayment-sidebar-search'
      />
    </>
  )

  return (
    <BOSidebarBase header={header}>
      {filteredSections.map((section) => {
        if (section.type === 'standalone') {
          return (
            <StandaloneSection
              key={section.id}
              section={section}
              activeView={activeView}
              onSelect={(item) => {
                selectPaymentView(item.id)
              }}
            />
          )
        }

        return (
          <SidebarGroupComponent
            key={section.id}
            group={section}
            isExpanded={isSearching || expandedGroups.has(section.id)}
            activeView={activeView}
            onToggle={() => {
              toggleGroup(section.id)
            }}
            onSelectView={(view: string) => {
              selectPaymentView(view)
            }}
          />
        )
      })}
      {filteredSections.length === 0 ? (
        <div className='px-2 py-3 text-xs leading-snug text-white/45' data-testid='bopayment-sidebar-empty'>
          No Payment views match this search.
        </div>
      ) : null}
    </BOSidebarBase>
  )
}
