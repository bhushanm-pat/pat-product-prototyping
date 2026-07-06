import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type FC,
  type KeyboardEvent,
  type MutableRefObject,
} from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './Tabs.module.css'

/** Definition for a single tab — the `id` is used as the test-id slug too. */
export interface TabDefinition<Id extends string = string> {
  id: Id
  label: string
  /** Optional numeric badge rendered after the label. */
  badgeCount?: number
  /** Optional error flag — adds a red dot to the tab label. */
  hasError?: boolean
  /** Optional disabled state — renders the tab as unclickable. */
  disabled?: boolean
}

/** Props for the shared <Tabs> primitive. */
export interface TabsProps<Id extends string = string> {
  tabs: readonly TabDefinition<Id>[]
  value: Id
  onChange: (next: Id) => void
  /**
   * data-testid for the root `<div role="tablist">` element. Individual tab
   * buttons get `${testid}-${id}` (e.g. `general` tab → `${testid}-general`).
   */
  'data-testid': string
}

/** Pixel position and width of the sliding active-tab indicator. */
interface IndicatorRect {
  left: number
  width: number
}

const ZERO_RECT: IndicatorRect = { left: 0, width: 0 }

/**
 * Tabs — shared horizontal tab switcher. Renders an ARIA tablist with a
 * sliding indicator that animates between the active tab positions.
 * Font-weight stays constant across active/inactive so layout never shifts.
 * Supports Arrow / Home / End keyboard navigation and skips disabled tabs.
 */
export const Tabs = <Id extends string = string>({
  tabs,
  value,
  onChange,
  'data-testid': testid,
}: TabsProps<Id>): ReturnType<FC> => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<Map<Id, HTMLButtonElement>>(new Map())
  const indicator = useTabIndicator({
    containerRef,
    tabRefs,
    value,
    depsKey: tabs.map((t) => t.id).join('|'),
  })
  const handleKeyDown = useTabKeyboardNav({ tabs, value, onChange, tabRefs })

  const setTabRef = useCallback(
    (id: Id) =>
      (node: HTMLButtonElement | null): void => {
        if (node !== null) tabRefs.current.set(id, node)
        else tabRefs.current.delete(id)
      },
    [],
  )

  return (
    <div ref={containerRef} className={styles.tabsRow} data-testid={testid} role='tablist' onKeyDown={handleKeyDown}>
      <span
        className={styles.tabIndicator}
        aria-hidden='true'
        data-testid={`${testid}-indicator`}
        style={{
          transform: `translateX(${String(indicator.left)}px)`,
          width: `${String(indicator.width)}px`,
          opacity: indicator.width > 0 ? 1 : 0,
        }}
      />
      {tabs.map((t) => (
        <TabButton
          key={t.id}
          tab={t}
          isActive={t.id === value}
          testid={testid}
          onSelect={onChange}
          setRef={setTabRef(t.id)}
        />
      ))}
    </div>
  )
}

/** Args for the indicator-positioning hook (refs plus active value). */
interface UseTabIndicatorArgs<Id extends string> {
  containerRef: MutableRefObject<HTMLDivElement | null>
  tabRefs: MutableRefObject<Map<Id, HTMLButtonElement>>
  value: Id
  depsKey: string
}

/** Measures the active tab and returns its left/width for the indicator. */
function useTabIndicator<Id extends string>({
  containerRef,
  tabRefs,
  value,
  depsKey,
}: UseTabIndicatorArgs<Id>): IndicatorRect {
  const [rect, setRect] = useState<IndicatorRect>(ZERO_RECT)
  useLayoutEffect(() => {
    const measure = (): void => {
      const el = tabRefs.current.get(value)
      if (el === undefined) return
      const next: IndicatorRect = { left: el.offsetLeft, width: el.offsetWidth }
      setRect((prev) => (prev.left === next.left && prev.width === next.width ? prev : next))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    if (containerRef.current !== null) ro.observe(containerRef.current)
    for (const node of tabRefs.current.values()) ro.observe(node)
    return () => ro.disconnect()
  }, [containerRef, tabRefs, value, depsKey])
  return rect
}

/** Args for the Arrow/Home/End keyboard navigation hook for tabs. */
interface UseTabKeyboardNavArgs<Id extends string> {
  tabs: readonly TabDefinition<Id>[]
  value: Id
  onChange: (next: Id) => void
  tabRefs: MutableRefObject<Map<Id, HTMLButtonElement>>
}

/** Returns a keydown handler that wraps Arrow/Home/End across enabled tabs. */
function useTabKeyboardNav<Id extends string>({
  tabs,
  value,
  onChange,
  tabRefs,
}: UseTabKeyboardNavArgs<Id>): (e: KeyboardEvent<HTMLDivElement>) => void {
  return useCallback(
    (e) => {
      const enabled = tabs.filter((t) => t.disabled !== true).map((t) => t.id)
      if (enabled.length === 0) return
      const i = enabled.indexOf(value)
      let next: Id | undefined
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = enabled[(i + 1 + enabled.length) % enabled.length]
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = enabled[(i - 1 + enabled.length) % enabled.length]
      } else if (e.key === 'Home') {
        next = enabled[0]
      } else if (e.key === 'End') {
        next = enabled[enabled.length - 1]
      }
      if (next !== undefined && next !== value) {
        e.preventDefault()
        onChange(next)
        tabRefs.current.get(next)?.focus()
      }
    },
    [tabs, value, onChange, tabRefs],
  )
}

/** Props for one tab button rendered inside the tablist container. */
interface TabButtonProps<Id extends string> {
  tab: TabDefinition<Id>
  isActive: boolean
  testid: string
  onSelect: (id: Id) => void
  setRef: (node: HTMLButtonElement | null) => void
}

const TabButton = <Id extends string>({
  tab,
  isActive,
  testid,
  onSelect,
  setRef,
}: TabButtonProps<Id>): ReturnType<FC> => (
  <Button
    ref={setRef}
    variant='ghost'
    size='bare'
    data-testid={`${testid}-${tab.id}`}
    data-active={isActive ? 'true' : 'false'}
    className={styles.tab}
    role='tab'
    aria-selected={isActive}
    tabIndex={isActive ? 0 : -1}
    disabled={tab.disabled === true}
    onClick={() => onSelect(tab.id)}
  >
    <span className={styles.tabLabel}>
      {tab.hasError === true && (
        <span className={styles.tabErrorDot} aria-hidden='true' data-testid={`${testid}-${tab.id}-error-dot`} />
      )}
      {tab.label}
      {tab.badgeCount !== undefined && tab.badgeCount !== null && (
        <span className={styles.tabBadge} data-testid={`${testid}-${tab.id}-badge`}>
          {String(tab.badgeCount)}
        </span>
      )}
    </span>
  </Button>
)
