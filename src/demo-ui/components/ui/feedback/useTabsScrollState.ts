import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

interface UseTabsScrollStateOptions {
  activeIndex: number
  activeValue: string | undefined
  fullWidth: boolean
  tabIdsKey: string
  tabsRef: RefObject<Array<HTMLButtonElement | null>>
  variant: 'default' | 'minimal' | 'pills'
}

interface TabsScrollState {
  canScrollLeft: boolean
  canScrollRight: boolean
  scrollContainerRef: RefObject<HTMLDivElement | null>
  scrollTabs: (direction: 'left' | 'right') => void
}

/** Manages horizontal tab-list scrolling, indicators, and active-tab reveal. */
export function useTabsScrollState({
  activeIndex,
  activeValue,
  fullWidth,
  tabIdsKey,
  tabsRef,
  variant,
}: UseTabsScrollStateOptions): TabsScrollState {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollIndicators = useCallback(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const { scrollLeft, scrollWidth, clientWidth } = container
    const overflowThreshold = 5
    setCanScrollLeft(scrollLeft > overflowThreshold)
    setCanScrollRight(scrollWidth - clientWidth - scrollLeft > overflowThreshold)
  }, [])

  useActiveTabReveal({ activeIndex, activeValue, scrollContainerRef, tabsRef, updateScrollIndicators })
  useLayoutRefresh({ fullWidth, tabIdsKey, updateScrollIndicators, variant })
  useObservedScrollIndicators({ scrollContainerRef, updateScrollIndicators })

  const scrollTabs = useCallback((direction: 'left' | 'right') => {
    const container = scrollContainerRef.current
    if (!container) return
    const scrollAmount = 100
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    })
  }, [])

  return { canScrollLeft, canScrollRight, scrollContainerRef, scrollTabs }
}

interface ActiveTabRevealOptions {
  activeIndex: number
  activeValue: string | undefined
  scrollContainerRef: RefObject<HTMLDivElement | null>
  tabsRef: RefObject<Array<HTMLButtonElement | null>>
  updateScrollIndicators: () => void
}

function useActiveTabReveal({
  activeIndex,
  activeValue,
  scrollContainerRef,
  tabsRef,
  updateScrollIndicators,
}: ActiveTabRevealOptions): void {
  useEffect(() => {
    if (activeIndex < 0) return
    const container = scrollContainerRef.current
    const activeTab = tabsRef.current[activeIndex]
    if (container === null || activeTab === null || activeTab === undefined) return

    if (scrollTabIntoView(container, activeTab)) {
      requestAnimationFrame(updateScrollIndicators)
    }
  }, [activeIndex, activeValue, scrollContainerRef, tabsRef, updateScrollIndicators])
}

interface LayoutRefreshOptions {
  fullWidth: boolean
  tabIdsKey: string
  updateScrollIndicators: () => void
  variant: 'default' | 'minimal' | 'pills'
}

function useLayoutRefresh({ fullWidth, tabIdsKey, updateScrollIndicators, variant }: LayoutRefreshOptions): void {
  useEffect(() => {
    const rafId = requestAnimationFrame(updateScrollIndicators)
    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [fullWidth, tabIdsKey, updateScrollIndicators, variant])
}

interface ObservedScrollIndicatorsOptions {
  scrollContainerRef: RefObject<HTMLDivElement | null>
  updateScrollIndicators: () => void
}

function useObservedScrollIndicators({
  scrollContainerRef,
  updateScrollIndicators,
}: ObservedScrollIndicatorsOptions): void {
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const state = createStableLayoutState()
    const scheduleCheck = () => {
      scheduleObservedCheck(state, updateScrollIndicators)
    }
    const waitForStableLayout = () => {
      waitForObservedStableLayout(container, state, updateScrollIndicators)
    }
    const resizeObserver = new ResizeObserver(scheduleCheck)
    resizeObserver.observe(container)
    state.rafId = requestAnimationFrame(waitForStableLayout)

    const handleScroll = () => {
      scheduleCheck()
    }
    container.addEventListener('scroll', handleScroll, { passive: true })

    const handleWheel = (event: WheelEvent) => {
      if (container.scrollWidth <= container.clientWidth) return
      event.preventDefault()
      container.scrollBy({ left: event.deltaY, behavior: 'smooth' })
    }
    container.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      state.isCleanedUp = true
      cancelObservedFrame(state)
      resizeObserver.disconnect()
      container.removeEventListener('scroll', handleScroll)
      container.removeEventListener('wheel', handleWheel)
    }
  }, [scrollContainerRef, updateScrollIndicators])
}

interface StableLayoutState {
  isCleanedUp: boolean
  lastClientWidth: number
  lastScrollWidth: number
  rafId: number | null
  stableCheckCount: number
}

function createStableLayoutState(): StableLayoutState {
  return {
    isCleanedUp: false,
    lastClientWidth: 0,
    lastScrollWidth: 0,
    rafId: null,
    stableCheckCount: 0,
  }
}

function scheduleObservedCheck(state: StableLayoutState, updateScrollIndicators: () => void): void {
  if (state.isCleanedUp) return
  cancelObservedFrame(state)
  state.rafId = requestAnimationFrame(() => {
    state.rafId = null
    updateScrollIndicators()
  })
}

function waitForObservedStableLayout(
  container: HTMLDivElement,
  state: StableLayoutState,
  updateScrollIndicators: () => void,
): void {
  if (state.isCleanedUp) return

  const { scrollWidth, clientWidth } = container
  if (scrollWidth === state.lastScrollWidth && clientWidth === state.lastClientWidth) {
    state.stableCheckCount += 1
    if (state.stableCheckCount >= 2) {
      updateScrollIndicators()
      return
    }
  } else {
    state.stableCheckCount = 0
  }

  state.lastScrollWidth = scrollWidth
  state.lastClientWidth = clientWidth
  state.rafId = requestAnimationFrame(() => {
    waitForObservedStableLayout(container, state, updateScrollIndicators)
  })
}

function cancelObservedFrame(state: StableLayoutState): void {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId)
    state.rafId = null
  }
}

function scrollTabIntoView(container: HTMLDivElement, tab: HTMLButtonElement): boolean {
  const margin = 16
  const visibleStart = container.scrollLeft
  const visibleEnd = visibleStart + container.clientWidth
  const tabStart = tab.offsetLeft
  const tabEnd = tabStart + tab.offsetWidth

  let nextScrollLeft = visibleStart
  if (tabStart < visibleStart + margin) {
    nextScrollLeft = Math.max(0, tabStart - margin)
  } else if (tabEnd > visibleEnd - margin) {
    nextScrollLeft = tabEnd - container.clientWidth + margin
  }

  if (nextScrollLeft === visibleStart) return false
  if (typeof container.scrollTo === 'function') {
    container.scrollTo({ behavior: 'smooth', left: nextScrollLeft })
  } else {
    container.scrollLeft = nextScrollLeft
  }
  return true
}
