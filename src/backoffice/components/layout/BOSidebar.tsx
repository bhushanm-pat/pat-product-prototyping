import React, { useMemo, useState } from 'react'
import { gamingSidebarGroups, isGamingFeatureView } from '@/backoffice/config/gamingNavigation'
import { syncGamingBackofficeUrl } from '@/backoffice/lib/backofficeShareUrl'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { BOSidebarBase, SidebarGroupComponent } from './BOSidebarBase'
import { BOSidebarSearch } from './BOSidebarSearch'
import { filterSidebarSections, normalizeSidebarSearchQuery } from './sidebarFiltering'

/**
 * Renders the BOSidebar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOSidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const { expandedGroups, activeView, toggleGroup, setActiveView } = useBoNavigation()
  const normalizedSearchQuery = normalizeSidebarSearchQuery(searchQuery)
  const isSearching = normalizedSearchQuery.length > 0
  const filteredGroups = useMemo(() => filterSidebarSections(gamingSidebarGroups, searchQuery), [searchQuery])
  const handleSelectView = (view: string): void => {
    if (!isGamingFeatureView(view)) return

    setActiveView(view)
    syncGamingBackofficeUrl(view)
  }

  return (
    <BOSidebarBase
      header={
        <BOSidebarSearch
          ariaLabel='Search Gaming Backoffice navigation'
          clearAriaLabel='Clear Gaming Backoffice navigation search'
          clearTestId='bogaming-sidebar-search-clear'
          inputTestId='bogaming-sidebar-search-input'
          onQueryChange={setSearchQuery}
          query={searchQuery}
          testId='bogaming-sidebar-search'
        />
      }
    >
      {filteredGroups.map((group) => (
        <SidebarGroupComponent
          key={group.id}
          group={group}
          isExpanded={isSearching || expandedGroups.has(group.id)}
          activeView={activeView}
          onToggle={() => {
            toggleGroup(group.id)
          }}
          onSelectView={handleSelectView}
          groupButtonClassName='text-[13px] leading-5'
          itemButtonClassName='text-[13px] leading-5 py-1.5'
        />
      ))}
      {filteredGroups.length === 0 ? (
        <div className='px-2 py-3 text-xs leading-snug text-white/45' data-testid='bogaming-sidebar-empty'>
          No Backoffice views match this search.
        </div>
      ) : null}
    </BOSidebarBase>
  )
}
