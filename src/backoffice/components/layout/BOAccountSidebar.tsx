import React, { useMemo, useState } from 'react'
import {
  accountSidebarSections,
  isAccountMainTab,
  type AccountSidebarItem,
} from '@/backoffice/config/accountNavigation'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { syncAccountBackofficeUrl } from '@/backoffice/lib/backofficeShareUrl'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import { BOSidebarBase, SidebarGroupComponent } from './BOSidebarBase'
import { BOSidebarSearch } from './BOSidebarSearch'
import { useActiveSidebarItemScroll } from './useActiveSidebarItemScroll'
import { Button } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'
import { filterSidebarSections, normalizeSidebarSearchQuery } from './sidebarFiltering'

const StandaloneItem: React.FC<{ item: AccountSidebarItem; activeTab: string; onSelect: () => void }> = ({
  item,
  activeTab,
  onSelect,
}) => {
  const isActive = activeTab === item.id
  const activeItemRef = useActiveSidebarItemScroll(isActive, item.id)

  return (
    <Button
      ref={activeItemRef}
      data-active={isActive ? 'true' : undefined}
      data-testid='boaccount-sidebar-active-tab'
      key={item.id}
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

/**
 * Renders the BOAccount Sidebar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOAccountSidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const { activeTab, generalInfoSubTab, integrationsSubTab, setActiveTab } = useBoAccountNavigation()
  const [expandedGroups, setExpandedGroups] = React.useState<Set<string>>(() => new Set(['general-info']))
  const normalizedSearchQuery = normalizeSidebarSearchQuery(searchQuery)
  const isSearching = normalizedSearchQuery.length > 0
  const filteredSections = useMemo(
    () => filterSidebarSections(accountSidebarRenderSections, searchQuery),
    [searchQuery],
  )

  const selectAccountTab = (tab: string) => {
    if (!isAccountMainTab(tab)) return

    setActiveTab(tab)
    syncAccountBackofficeUrl(tab, { generalInfoSubTab, integrationsSubTab })
  }

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }

  const account = mockAccountData.profile

  const header = (
    <>
      <div className='flex items-start gap-3 py-3 mb-3 border-b border-white/10'>
        <div className='flex items-center justify-center w-12 h-12 min-w-[48px] rounded-full bg-bo-nav-accent text-white font-semibold'>
          {account.firstName[0]}
          {account.lastName[0]}
        </div>
        <div className='flex-1 min-w-0 overflow-hidden'>
          <div className='text-sm font-semibold text-white/95 truncate'>
            {account.firstName} {account.lastName}
          </div>
          <div className='text-xs text-white/70 truncate mt-0.5'>{account.email}</div>
          <div className='text-[11px] text-white/50 font-mono mt-1'>ID: {account.id}</div>
        </div>
      </div>
      <BOSidebarSearch
        ariaLabel='Search Account Backoffice navigation'
        clearAriaLabel='Clear Account Backoffice navigation search'
        clearTestId='boaccount-sidebar-search-clear'
        inputTestId='boaccount-sidebar-search-input'
        onQueryChange={setSearchQuery}
        query={searchQuery}
        testId='boaccount-sidebar-search'
      />
    </>
  )

  return (
    <BOSidebarBase header={header}>
      {filteredSections.map((section) => {
        if (section.type === 'standalone') {
          return (
            <div key={section.id} className='mt-2 pt-2 border-t border-white/10'>
              {section.items.map((item) => (
                <StandaloneItem
                  key={item.id}
                  item={item}
                  activeTab={activeTab}
                  onSelect={() => {
                    selectAccountTab(item.id)
                  }}
                />
              ))}
            </div>
          )
        }

        return (
          <SidebarGroupComponent
            key={section.id}
            group={{ id: section.id, label: section.label, items: [...section.items] }}
            isExpanded={isSearching || expandedGroups.has(section.id)}
            activeView={activeTab}
            onToggle={() => {
              toggleGroup(section.id)
            }}
            onSelectView={(view: string) => {
              selectAccountTab(view)
            }}
          />
        )
      })}
      {filteredSections.length === 0 ? (
        <div className='px-2 py-3 text-xs leading-snug text-white/45' data-testid='boaccount-sidebar-empty'>
          No Account views match this search.
        </div>
      ) : null}
    </BOSidebarBase>
  )
}

type AccountSidebarRenderSection =
  | { id: string; items: AccountSidebarItem[]; label: string; type: 'group' }
  | { id: string; items: AccountSidebarItem[]; type: 'standalone' }

const accountSidebarRenderSections: AccountSidebarRenderSection[] = accountSidebarSections.map((section) => ({
  ...section,
  items: [...section.items],
}))
