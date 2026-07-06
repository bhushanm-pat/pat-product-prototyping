import { useEffect, useRef } from 'react'

import { Button } from '@/backoffice/components/ui'
import { cn } from '@/backoffice/theme'

interface AccountSubTabDefinition<T extends string> {
  id: T
  label: string
  emoji: string
  shortLabel?: string
}

interface AccountSubTabRailProps<T extends string> {
  activeTab: T
  ariaLabel: string
  onSelect: (tab: T) => void
  tabs: readonly AccountSubTabDefinition<T>[]
  testId: string
}

/**
 * Horizontal account sub-tab rail that keeps restored URL state visible in narrow demo viewports.
 */
export function AccountSubTabRail<T extends string>({
  activeTab,
  ariaLabel,
  onSelect,
  tabs,
  testId,
}: AccountSubTabRailProps<T>) {
  const activeTabRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    scrollActiveSubTabIntoView(activeTabRef.current)
  }, [activeTab])

  return (
    <div className='min-w-0 overflow-hidden border-b border-bo-border-default'>
      <div
        aria-label={ariaLabel}
        className='-mx-1 flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain px-1 scrollbar-none'
        data-testid={`${testId}-rail`}
        role='tablist'
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id

          return (
            <Button
              aria-label={tab.label}
              aria-selected={isActive}
              className={cn(
                'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-none border-b-2 px-3 py-3 text-sm font-medium transition-colors -mb-px h-auto sm:px-4',
                isActive
                  ? 'border-bo-primary text-bo-primary'
                  : 'border-transparent text-bo-text-secondary hover:border-bo-border-hover hover:text-bo-text-primary',
              )}
              data-active={isActive ? 'true' : undefined}
              data-testid={testId}
              key={tab.id}
              onClick={() => {
                onSelect(tab.id)
              }}
              ref={isActive ? activeTabRef : undefined}
              role='tab'
              variant='ghost'
            >
              <span aria-hidden='true'>{tab.emoji}</span>
              {tab.shortLabel === undefined ? (
                <span>{tab.label}</span>
              ) : (
                <>
                  <span className='sm:hidden'>{tab.shortLabel}</span>
                  <span className='hidden sm:inline'>{tab.label}</span>
                </>
              )}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

function scrollActiveSubTabIntoView(activeTab: HTMLButtonElement | null): void {
  if (activeTab === null || typeof activeTab.scrollIntoView !== 'function') return

  requestAnimationFrame(() => {
    activeTab.scrollIntoView({ block: 'nearest', inline: 'center' })
  })
}
