import React from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Button } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'
import { useActiveSidebarItemScroll } from './useActiveSidebarItemScroll'

export interface SidebarItem {
  id: string
  label: string
}

export interface SidebarGroup {
  id: string
  label: string
  items: SidebarItem[]
}

interface SidebarGroupProps {
  group: SidebarGroup
  isExpanded: boolean
  activeView: string | null
  onToggle: () => void
  onSelectView: (view: string) => void
  groupButtonClassName?: string
  itemButtonClassName?: string
}

/**
 * Renders the Sidebar Group Component mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SidebarGroupComponent: React.FC<SidebarGroupProps> = ({
  group,
  isExpanded,
  activeView,
  onToggle,
  onSelectView,
  groupButtonClassName,
  itemButtonClassName,
}) => {
  const activeItemRef = useActiveSidebarItemScroll(isExpanded && activeView !== null, activeView)

  return (
    <div className='mb-0.5'>
      <Button
        data-testid='bosidebar-base-toggle'
        variant='ghost'
        size='sm'
        onClick={onToggle}
        className={cn(
          'flex items-center justify-start gap-1.5 w-full px-2 py-1.5 text-white/80 text-xs font-semibold uppercase tracking-wide hover:text-white hover:bg-transparent transition-colors text-left cursor-pointer h-auto',
          groupButtonClassName,
        )}
      >
        {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <span>{group.label}</span>
      </Button>

      {isExpanded && (
        <div className='ml-2 border-l border-white/10 pl-3 py-0.5'>
          {group.items.map((item) => {
            const isActive = activeView === item.id
            return (
              <Button
                ref={isActive ? activeItemRef : undefined}
                data-active={isActive ? 'true' : undefined}
                data-testid='bosidebar-base-select-view'
                key={item.id}
                variant='ghost'
                size='sm'
                onClick={() => {
                  onSelectView(item.id)
                }}
                className={cn(
                  'block w-full px-2 py-1 rounded text-xs transition-colors text-left cursor-pointer h-auto',
                  itemButtonClassName,
                  isActive
                    ? 'bg-bo-nav-accent/20 text-bo-nav-accent font-medium'
                    : 'text-white/60 hover:text-white/90 hover:bg-white/5',
                )}
              >
                {item.label}
              </Button>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface BOSidebarBaseProps {
  children: React.ReactNode
  header?: React.ReactNode
}

/**
 * Renders the BOSidebar Base mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOSidebarBase: React.FC<BOSidebarBaseProps> = ({ children, header }) => {
  return (
    <aside
      className='flex h-full w-56 min-w-[224px] flex-col overflow-y-auto bg-bo-nav-bg px-3 py-4 font-sans text-sm max-[720px]:h-48 max-[720px]:w-full max-[720px]:min-w-0 max-[720px]:shrink-0 max-[720px]:py-2'
      data-testid='bo-sidebar'
    >
      <div className='pb-3 mb-3 border-b border-white/10 text-white/90 text-sm font-semibold tracking-tight'>
        Backoffice
      </div>

      {header}

      <nav className='flex-1 space-y-1'>{children}</nav>

      <div className='pt-3 mt-auto border-t border-white/10 text-white/40 text-[10px]'>v1.0.0 — Mock</div>
    </aside>
  )
}
