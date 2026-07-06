/**
 * Selector Hooks Factory
 *
 * Factory function for creating selector hooks for registry stores.
 * Consolidates duplicated selector patterns across simulators.
 *
 * Generated hooks:
 * - useItem(id) - Single item by ID
 * - useIds() - All IDs array
 * - useEntries() - All entries with useShallow
 * - useExists(id) - Boolean existence check
 * - useCount() - Map size
 * - useInitFlags() - Initialization state
 * - useViewModel(id) - Memoized ViewModel transformation
 * - useIconInfo(id) - Memoized lightweight IconInfo
 *
 * @example
 * ```tsx
 * const selectors = createSelectorHooks({
 *   useRegistry: useMyRegistry,
 *   buildViewModel: (item) => ({ ... }),
 *   emptyViewModel: { isActive: false, ... },
 *   buildIconInfo: (item) => ({ ... }),
 *   emptyIconInfo: { isActive: false, ... },
 * })
 *
 * // Use generated hooks
 * const item = selectors.useItem('my-id')
 * const viewModel = selectors.useViewModel('my-id')
 * ```
 */

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { useShallow } from 'zustand/react/shallow'
import type { UseBoundStore, StoreApi } from 'zustand'

const SELECTOR_CLOCK_INTERVAL_MS = 1000
const selectorClockSubscribers = new Set<() => void>()
let selectorClockInterval: ReturnType<typeof setInterval> | null = null

function emitSelectorClockTick(): void {
  selectorClockSubscribers.forEach((listener) => {
    listener()
  })
}

function subscribeSelectorClock(listener: () => void): () => void {
  selectorClockSubscribers.add(listener)

  selectorClockInterval ??= setInterval(emitSelectorClockTick, SELECTOR_CLOCK_INTERVAL_MS)

  return () => {
    selectorClockSubscribers.delete(listener)

    if (selectorClockSubscribers.size === 0 && selectorClockInterval !== null) {
      clearInterval(selectorClockInterval)
      selectorClockInterval = null
    }
  }
}

function getSelectorClockSnapshot(): number {
  return Math.floor(Date.now() / SELECTOR_CLOCK_INTERVAL_MS) * SELECTOR_CLOCK_INTERVAL_MS
}

/**
 * Shared low-frequency clock for selector views with derived expiry state.
 *
 * Use this only when a hook derives time-sensitive state from stable registry items.
 * Store actions and countdown display components should keep their own domain timing.
 */
export function useSelectorClock(enabled: boolean): number {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!enabled) return () => {}
      return subscribeSelectorClock(listener)
    },
    [enabled],
  )

  return useSyncExternalStore(subscribe, getSelectorClockSnapshot, getSelectorClockSnapshot)
}

// =============================================================================
// TYPES
// =============================================================================

/**
 * Base registry state interface that selector hooks expect.
 */
interface BaseRegistryState<TActive> {
  items: Map<string, TActive>
  hasInitialized: boolean
  userClearedAll: boolean
}

/**
 * Options for creating selector hooks.
 */
export interface CreateSelectorHooksOptions<TActive, TViewModel, TIconInfo> {
  /** The registry store hook to select from */
  useRegistry: UseBoundStore<StoreApi<BaseRegistryState<TActive>>>
  /** Function to transform an active item into a ViewModel */
  buildViewModel: (item: TActive | null, now: number) => TViewModel
  /** Empty ViewModel returned when item is null */
  emptyViewModel: TViewModel
  /** Function to transform an active item into lightweight IconInfo */
  buildIconInfo: (item: TActive | null, now: number) => TIconInfo
  /** Empty IconInfo returned when item is null */
  emptyIconInfo: TIconInfo
}

/**
 * Generated selector hooks interface.
 */
export interface SelectorHooks<TActive, TViewModel, TIconInfo> {
  /** Get a single item by ID */
  useItem: (id: string | null) => TActive | null
  /** Get all item IDs */
  useIds: () => string[]
  /** Get all items as entries (id, item pairs) */
  useEntries: () => [string, TActive][]
  /** Check if an item exists */
  useExists: (id: string) => boolean
  /** Get the count of items */
  useCount: () => number
  /** Get initialization flags */
  useInitFlags: () => { hasInitialized: boolean; userClearedAll: boolean }
  /** Get ViewModel for a specific item */
  useViewModel: (id: string | null) => TViewModel
  /** Get lightweight IconInfo for a specific item */
  useIconInfo: (id: string | null) => TIconInfo
}

// =============================================================================
// FACTORY
// =============================================================================

/**
 * Creates selector hooks for a registry store.
 *
 * @param options - Configuration options for the selector hooks
 * @returns An object containing all generated selector hooks
 */
export function createSelectorHooks<TActive, TViewModel, TIconInfo>(
  options: CreateSelectorHooksOptions<TActive, TViewModel, TIconInfo>,
): SelectorHooks<TActive, TViewModel, TIconInfo> {
  const { useRegistry, buildViewModel, emptyViewModel, buildIconInfo, emptyIconInfo } = options

  /**
   * Get a single item by ID.
   */
  function useItem(id: string | null): TActive | null {
    return useRegistry(
      useCallback((state: BaseRegistryState<TActive>) => (id ? (state.items.get(id) ?? null) : null), [id]),
    )
  }

  /**
   * Get all item IDs.
   *
   * Uses useShallow on the Map, then useMemo to convert to array.
   * This prevents infinite loops from creating new arrays inside selectors.
   */
  function useIds(): string[] {
    const items = useRegistry(useShallow((state: BaseRegistryState<TActive>) => state.items))
    return useMemo(() => Array.from(items.keys()), [items])
  }

  /**
   * Get all items as entries (id, item pairs).
   *
   * Uses useShallow on the Map, then useMemo to convert to array.
   * This prevents infinite loops from creating new arrays inside selectors.
   */
  function useEntries(): [string, TActive][] {
    const items = useRegistry(useShallow((state: BaseRegistryState<TActive>) => state.items))
    return useMemo(() => Array.from(items.entries()), [items])
  }

  /**
   * Check if an item exists.
   */
  function useExists(id: string): boolean {
    return useRegistry(useCallback((state: BaseRegistryState<TActive>) => state.items.has(id), [id]))
  }

  /**
   * Get the count of items.
   */
  function useCount(): number {
    return useRegistry(useCallback((state: BaseRegistryState<TActive>) => state.items.size, []))
  }

  /**
   * Get initialization flags.
   */
  function useInitFlags(): { hasInitialized: boolean; userClearedAll: boolean } {
    return useRegistry(
      useShallow((state: BaseRegistryState<TActive>) => ({
        hasInitialized: state.hasInitialized,
        userClearedAll: state.userClearedAll,
      })),
    )
  }

  /**
   * Get ViewModel for a specific item.
   *
   * Returns a memoized ViewModel transformation.
   * If item is null, returns the empty ViewModel.
   */
  function useViewModel(id: string | null): TViewModel {
    const item = useItem(id)
    const now = useSelectorClock(item != null)
    return useMemo<TViewModel>(() => {
      if (item == null) {
        return emptyViewModel
      }
      return buildViewModel(item, now)
    }, [item, now])
  }

  /**
   * Get lightweight IconInfo for a specific item.
   *
   * Returns a memoized IconInfo transformation.
   * If item is null, returns the empty IconInfo.
   */
  function useIconInfo(id: string | null): TIconInfo {
    const item = useItem(id)
    const now = useSelectorClock(item != null)
    return useMemo<TIconInfo>(() => {
      if (item == null) {
        return emptyIconInfo
      }
      return buildIconInfo(item, now)
    }, [item, now])
  }

  return {
    useItem,
    useIds,
    useEntries,
    useExists,
    useCount,
    useInitFlags,
    useViewModel,
    useIconInfo,
  }
}
