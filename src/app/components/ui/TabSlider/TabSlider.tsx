import { m } from 'motion/react'
import { cn } from '@/app/utils/cn'
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  useId,
  useRef,
} from 'react'

export interface TabSliderItem<T extends string = string> {
  id: T
  label: ReactNode
  disabled?: boolean
}

export interface TabSliderProps<T extends string = string> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** Tabs to display in the slider */
  tabs: ReadonlyArray<TabSliderItem<T>>
  /** Currently selected tab id */
  activeTab: T
  /** Change callback for selected tab */
  onTabChange: (tab: T) => void
  /** Inline style overrides for container */
  containerStyle?: CSSProperties
  /** Inline style overrides for slider indicator */
  indicatorStyle?: CSSProperties
  /** Base style for each tab button */
  buttonStyle?: CSSProperties
  /** Additional style for active tab button */
  activeButtonStyle?: CSSProperties
  /** Additional style for inactive tab button */
  inactiveButtonStyle?: CSSProperties
  /** Accessible label for tablist */
  tabListLabel?: string
  /** Returns the panel id associated with each tab id for aria-controls */
  getPanelId?: (tab: T) => string
}

const BASE_CONTAINER_STYLE: CSSProperties = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'row',
  height: '52px',
  borderRadius: '26px',
  padding: '6px',
  backgroundColor: 'var(--color-base-10)',
}

const BASE_BUTTON_STYLE: CSSProperties = {
  flex: 1,
  borderRadius: '100px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  fontWeight: 700,
  textTransform: 'uppercase',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  transition: 'color 0.2s ease',
  position: 'relative',
  zIndex: 1,
}

const BASE_ACTIVE_BUTTON_STYLE: CSSProperties = {
  color: 'var(--color-base-0)',
}

const BASE_INACTIVE_BUTTON_STYLE: CSSProperties = {
  color: 'var(--color-base-50)',
}

const BASE_INDICATOR_STYLE: CSSProperties = {
  position: 'absolute',
  top: '6px',
  bottom: '6px',
  borderRadius: '100px',
  backgroundColor: 'var(--color-base-90)',
  zIndex: 0,
}

/**
 * Reusable segmented tab slider with an animated active indicator.
 * Based on the TournamentDialog tab slider behavior.
 */
export function TabSlider<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  className,
  containerStyle,
  indicatorStyle,
  buttonStyle,
  activeButtonStyle,
  inactiveButtonStyle,
  tabListLabel = 'Section tabs',
  getPanelId,
  ...props
}: TabSliderProps<T>) {
  const instanceId = useId()
  const tabButtonsRef = useRef<Array<HTMLButtonElement | null>>([])
  if (tabs.length === 0) return null

  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab)
  const firstEnabledIndex = tabs.findIndex((tab) => !tab.disabled)
  const focusableIndex = activeIndex >= 0 && !tabs[activeIndex]?.disabled ? activeIndex : Math.max(firstEnabledIndex, 0)
  const normalizedIndex = activeIndex >= 0 ? activeIndex : 0
  const tabCount = tabs.length
  const indicatorLeft = `calc(6px + ${String(normalizedIndex)} * (100% - 12px) / ${String(tabCount)})`
  const indicatorWidth = `calc((100% - 12px) / ${String(tabCount)})`

  const findNextEnabledIndex = (startIndex: number, direction: 1 | -1): number => {
    if (tabCount === 0) return -1

    let candidate = startIndex
    for (let i = 0; i < tabCount; i += 1) {
      candidate = (candidate + direction + tabCount) % tabCount
      if (!tabs[candidate]?.disabled) return candidate
    }
    return -1
  }

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (tabCount <= 1) return

    let targetIndex = -1

    if (event.key === 'ArrowRight') {
      targetIndex = findNextEnabledIndex(index, 1)
    } else if (event.key === 'ArrowLeft') {
      targetIndex = findNextEnabledIndex(index, -1)
    } else if (event.key === 'Home') {
      targetIndex = firstEnabledIndex
    } else if (event.key === 'End') {
      targetIndex = findNextEnabledIndex(0, -1)
    }

    if (targetIndex < 0 || targetIndex === index) return

    event.preventDefault()
    const nextTab = tabs[targetIndex]
    if (!nextTab || nextTab.disabled) return

    onTabChange(nextTab.id)
    tabButtonsRef.current[targetIndex]?.focus()
  }

  return (
    <div
      role='tablist'
      aria-label={tabListLabel}
      aria-orientation='horizontal'
      className={cn(className)}
      style={{ ...BASE_CONTAINER_STYLE, ...containerStyle }}
      {...props}
    >
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id
        return (
          <m.button
            data-testid='tab-slider-tab'
            key={tab.id}
            type='button'
            role='tab'
            id={`${instanceId}-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={getPanelId ? getPanelId(tab.id) : undefined}
            disabled={tab.disabled}
            tabIndex={index === focusableIndex ? 0 : -1}
            ref={(node) => {
              tabButtonsRef.current[index] = node
            }}
            onClick={() => {
              if (!tab.disabled) {
                onTabChange(tab.id)
              }
            }}
            onKeyDown={(event) => {
              handleTabKeyDown(event, index)
            }}
            style={{
              ...BASE_BUTTON_STYLE,
              ...buttonStyle,
              ...(isActive
                ? { ...BASE_ACTIVE_BUTTON_STYLE, ...activeButtonStyle }
                : { ...BASE_INACTIVE_BUTTON_STYLE, ...inactiveButtonStyle }),
            }}
          >
            {tab.label}
          </m.button>
        )
      })}

      <m.div
        style={{ ...BASE_INDICATOR_STYLE, ...indicatorStyle }}
        initial={{ left: indicatorLeft, width: indicatorWidth }}
        animate={{ left: indicatorLeft, width: indicatorWidth }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      />
    </div>
  )
}

export default TabSlider
