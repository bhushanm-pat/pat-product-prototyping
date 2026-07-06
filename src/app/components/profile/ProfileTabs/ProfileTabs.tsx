import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, m as MotionEl, useReducedMotion } from 'motion/react'
import { useSearchParams } from 'react-router-dom'

import { useProfileDeepLinkData } from '@/app/stores/profile/useProfileDeepLinkStore'

export interface ProfileTabItem {
  id: string
  label: string
  panel: ReactNode
}

interface ProfileTabsProps {
  tabs: readonly ProfileTabItem[]
  defaultTabId?: string
  testId?: string
}

function resolveRequestedTabId(
  tabs: readonly ProfileTabItem[],
  defaultTabId: string | undefined,
  tabParam: string | null,
  hasSectionIntent: boolean,
): string {
  if (tabParam && tabs.some((tab) => tab.id === tabParam)) return tabParam
  if (hasSectionIntent && tabs.some((tab) => tab.id === 'account')) return 'account'
  if (defaultTabId && tabs.some((tab) => tab.id === defaultTabId)) return defaultTabId
  return tabs[0]?.id ?? ''
}

/** Renders the Me/Account tab model for brand-owned profile pages. */
export function ProfileTabs({ tabs, defaultTabId = tabs[0]?.id, testId = 'profile-tabs' }: ProfileTabsProps) {
  const baseId = useId()
  const prefersReducedMotion = useReducedMotion()
  const [searchParams] = useSearchParams()
  const { requestedSection } = useProfileDeepLinkData()
  const tabParam = searchParams.get('tab')
  const hasSectionIntent = requestedSection !== null
  const [activeTabId, setActiveTabId] = useState(() =>
    resolveRequestedTabId(tabs, defaultTabId, tabParam, hasSectionIntent),
  )
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeTabId),
  )
  const activeTab = tabs[activeIndex] ?? tabs[0]

  useEffect(() => {
    const requestedTabId = resolveRequestedTabId(tabs, defaultTabId, tabParam, hasSectionIntent)
    if (!requestedTabId) return
    setActiveTabId((current) => (current === requestedTabId ? current : requestedTabId))
  }, [defaultTabId, tabParam, hasSectionIntent, tabs])

  if (activeTab === undefined) return null

  const focusTabAt = (index: number): void => {
    const nextTab = tabs[index]
    if (nextTab === undefined) return
    setActiveTabId(nextTab.id)
    window.requestAnimationFrame(() => {
      document.getElementById(`${baseId}-${nextTab.id}-tab`)?.focus()
    })
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusTabAt((activeIndex + 1) % tabs.length)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusTabAt((activeIndex - 1 + tabs.length) % tabs.length)
    }
    if (event.key === 'Home') {
      event.preventDefault()
      focusTabAt(0)
    }
    if (event.key === 'End') {
      event.preventDefault()
      focusTabAt(tabs.length - 1)
    }
  }

  return (
    <section className='profile-tabs' data-testid={testId}>
      <div className='profile-tabs__tablist' role='tablist' aria-label='Profile sections'>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id
          return (
            <button
              key={tab.id}
              id={`${baseId}-${tab.id}-tab`}
              type='button'
              role='tab'
              data-testid={`${testId}-${tab.id}-tab`}
              className={`profile-tabs__tab${isActive ? ' profile-tabs__tab--active' : ''}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-${tab.id}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                setActiveTabId(tab.id)
              }}
              onKeyDown={onTabKeyDown}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <AnimatePresence mode='wait' initial={false}>
        <MotionEl.div
          key={activeTab.id}
          id={`${baseId}-${activeTab.id}-panel`}
          className='profile-tabs__panel'
          role='tabpanel'
          data-testid={`${testId}-${activeTab.id}-panel`}
          aria-labelledby={`${baseId}-${activeTab.id}-tab`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: 'easeOut' }}
        >
          {activeTab.panel}
        </MotionEl.div>
      </AnimatePresence>
    </section>
  )
}
