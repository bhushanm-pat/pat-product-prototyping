/**
 * Tabs Component
 *
 * A reusable tab component for organizing content into switchable panels.
 * Follows the project's premium aesthetic with subtle motion and glass effects.
 *
 * Optimized to avoid forced reflows and support "keep-alive" with "mount-on-demand" for tab content.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { m } from 'motion/react'
import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { soundManager } from '@/demo-ui/lib/audio/SoundManager'
import { addMountedTab, getActiveTabValue, getTabKeyboardTargetIndex, tabsPanelId, tabsTabId } from './Tabs.model'
import { useTabsScrollState } from './useTabsScrollState'

export interface Tab {
  /** Unique identifier for the tab */
  id: string
  /** Label displayed on the tab button */
  label: React.ReactNode
  /** Content rendered when tab is active */
  content: React.ReactNode
}

export interface TabsProps {
  /** Accessible label for the tab list */
  ariaLabel?: string
  /** Array of tab definitions */
  tabs: Tab[]
  /** Currently active tab id */
  value: string
  /** Callback when active tab changes */
  onChange: (id: string) => void
  /** Optional class name for the container */
  className?: string
  /** Optional class name for the tab list */
  tabListClassName?: string
  /** Optional class name for the content panel */
  contentClassName?: string
  /** Visual variant of the tabs */
  variant?: 'default' | 'minimal' | 'pills'
  /** Whether tabs should expand to fill the container width */
  fullWidth?: boolean
  /** Test ID for testing */
  'data-testid'?: string
}

/**
 * Renders the Tabs mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Tabs: React.FC<TabsProps> = ({
  ariaLabel = 'Tabs',
  tabs,
  value,
  onChange,
  className = '',
  tabListClassName = '',
  contentClassName = '',
  variant = 'default',
  fullWidth = false,
  'data-testid': testId,
}) => {
  const instanceId = useId()
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const fallbackTabId = tabs[0]?.id
  const valueExists = tabs.some((tab) => tab.id === value)
  const activeValue = getActiveTabValue(tabs, value)
  const [mountedTabs, setMountedTabs] = useState<Set<string>>(() => addMountedTab(new Set<string>(), activeValue))

  // Track direction for slide animation
  const prevValueRef = useRef(activeValue)
  const activeIndex = tabs.findIndex((tab) => tab.id === activeValue)
  const prevIndex = tabs.findIndex((tab) => tab.id === prevValueRef.current)
  const tabIdsKey = tabs.map((tab) => tab.id).join('|')
  const { canScrollLeft, canScrollRight, scrollContainerRef, scrollTabs } = useTabsScrollState({
    activeIndex,
    activeValue,
    fullWidth,
    tabIdsKey,
    tabsRef,
    variant,
  })

  useEffect(() => {
    if (!valueExists && fallbackTabId !== undefined) {
      onChange(fallbackTabId)
    }
  }, [fallbackTabId, onChange, value, valueExists])

  useEffect(() => {
    if (activeValue === undefined) return
    if (activeIndex !== prevIndex) {
      prevValueRef.current = activeValue
    }
    // Mark tab as mounted when it becomes active
    setMountedTabs((prev) => addMountedTab(prev, activeValue))
  }, [activeValue, activeIndex, prevIndex])

  const handleTabChange = useCallback(
    (id: string) => {
      if (id !== activeValue) {
        onChange(id)
      }
    },
    [activeValue, onChange],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, index: number) => {
      const newIndex = getTabKeyboardTargetIndex(index, event.key, tabs.length)
      if (newIndex === undefined) return
      event.preventDefault()
      if (newIndex >= 0 && newIndex < tabs.length) {
        const targetTab = tabs[newIndex]
        if (!targetTab) return
        handleTabChange(targetTab.id)
        tabsRef.current[newIndex]?.focus()
      }
    },
    [tabs, handleTabChange],
  )

  // Styling logic
  const listContainerStyles =
    variant === 'pills' ? 'bg-[var(--bg-hover)] rounded-lg p-1 gap-1' : 'border-b border-border-subtle pb-[1px]'

  const widthStyles = fullWidth ? 'w-full min-w-max' : 'min-w-full w-max'

  return (
    <div className={`flex flex-col ${className}`} data-testid={testId}>
      {/* Header Area - tabListClassName applied here for spacing, outside indicator context */}
      <div className={`shrink-0 z-10 ${tabListClassName}`}>
        {/* Inner wrapper for scroll indicator positioning - excludes margin */}
        <div className='relative'>
          {/* Scroll Indicators */}
          {canScrollLeft && (
            <m.button
              aria-label='Scroll tabs left'
              data-testid='tabs-scroll-left'
              type='button'
              onClick={() => {
                soundManager.playClick()
                scrollTabs('left')
              }}
              onMouseEnter={() => {
                soundManager.playHover()
              }}
              className='absolute start-0 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-panel/90 border border-border-subtle backdrop-blur-sm shadow-md flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-panel transition-colors cursor-pointer [&>svg]:pointer-events-none'
            >
              <ChevronLeft aria-hidden='true' size={14} strokeWidth={2.5} />
            </m.button>
          )}

          {/* Tab List */}
          <div
            ref={scrollContainerRef}
            className={`overflow-x-auto scrollbar-none ${fullWidth ? 'w-full' : ''}`}
            data-testid={testId ? `${testId}-scroll-container` : undefined}
          >
            <div
              className={`flex items-center ${listContainerStyles} ${widthStyles}`}
              role='tablist'
              aria-label={ariaLabel}
            >
              {tabs.map((tab, index) => {
                const isActive = tab.id === activeValue
                const tabDomId = tabsTabId(instanceId, tab.id)
                const panelDomId = tabsPanelId(instanceId, tab.id)

                return (
                  <m.button
                    key={tab.id}
                    ref={(el) => {
                      tabsRef.current[index] = el
                    }}
                    type='button'
                    role='tab'
                    id={tabDomId}
                    aria-selected={isActive}
                    aria-controls={panelDomId}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => {
                      if (!isActive) {
                        soundManager.playClick()
                      }
                      handleTabChange(tab.id)
                    }}
                    onMouseEnter={() => {
                      if (!isActive) {
                        soundManager.playHover()
                      }
                    }}
                    onKeyDown={(e) => {
                      handleKeyDown(e, index)
                    }}
                    className={`
                      relative px-4 py-2 text-[10px] uppercase tracking-widest font-bold whitespace-nowrap select-none transition-colors duration-200 cursor-pointer
                      outline-none focus:outline-none focus-visible:outline-none border-none focus:ring-0
                      ${fullWidth ? 'flex-1' : ''}
                      ${isActive ? 'text-accent text-glow-subtle' : 'text-text-secondary hover:text-text-primary'}
                      ${variant === 'pills' && isActive ? 'bg-[var(--bg-active)] rounded shadow-sm' : ''}
                      ${variant === 'pills' && !isActive ? 'hover:bg-[var(--bg-hover)] rounded' : ''}
                    `}
                    data-testid={testId ? `${testId}-tab-${tab.id}` : undefined}
                  >
                    {isActive && variant !== 'pills' && (
                      <m.div
                        layoutId={`activeTab-${instanceId}`}
                        className='absolute bottom-[-1px] inset-inline-0 h-[2px] bg-accent shadow-[0_0_8px_var(--color-accent)]'
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    {isActive && variant !== 'pills' && (
                      <div className='absolute inset-0 bg-gradient-to-t from-accent/5 to-transparent pointer-events-none' />
                    )}
                    <span className='relative z-10'>{tab.label}</span>
                  </m.button>
                )
              })}
            </div>
          </div>

          {/* Right Scroll Indicator */}
          {canScrollRight && (
            <m.button
              aria-label='Scroll tabs right'
              data-testid='tabs-scroll-right'
              type='button'
              onClick={() => {
                soundManager.playClick()
                scrollTabs('right')
              }}
              onMouseEnter={() => {
                soundManager.playHover()
              }}
              className='absolute end-0 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-panel/90 border border-border-subtle backdrop-blur-sm shadow-md flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-panel transition-colors cursor-pointer [&>svg]:pointer-events-none'
            >
              <ChevronRight aria-hidden='true' size={14} strokeWidth={2.5} />
            </m.button>
          )}
        </div>
      </div>

      {/* Content Panel - Keep Alive with Mount on Demand */}
      <div className={`flex-1 min-h-0 relative overflow-y-auto scrollbar-none ${contentClassName}`}>
        {tabs.map((tab) => {
          // Only render if it has been mounted at least once
          if (!mountedTabs.has(tab.id)) {
            return (
              <div
                key={tab.id}
                id={tabsPanelId(instanceId, tab.id)}
                role='tabpanel'
                aria-labelledby={tabsTabId(instanceId, tab.id)}
                hidden
                data-testid={testId ? `${testId}-panel-${tab.id}` : undefined}
              />
            )
          }

          const isActive = tab.id === activeValue

          return (
            <div
              key={tab.id}
              id={tabsPanelId(instanceId, tab.id)}
              className={`w-full h-full ${isActive ? 'block animate-fade-in' : 'hidden'}`}
              role='tabpanel'
              aria-labelledby={tabsTabId(instanceId, tab.id)}
              hidden={!isActive}
              data-testid={testId ? `${testId}-panel-${tab.id}` : undefined}
            >
              {tab.content}
            </div>
          )
        })}
      </div>
    </div>
  )
}
