/**
 * Registry Store Factory
 *
 * Factory function for creating Zustand registry stores with Map persistence.
 * Consolidates duplicated patterns across chainoffer, questline, and randomreward simulators.
 *
 * Common features provided:
 * - Map<string, TActive> storage with hasInitialized/userClearedAll flags
 * - CRUD operations: create, remove, clear
 * - Initialization tracking: markInitialized, resetInitFlags
 * - Debug actions: debug_expire, debug_reset
 * - Zustand persist with Map serialization
 *
 * @example
 * ```tsx
 * const useMyRegistry = createRegistryStore({
 *   storeName: 'my-registry',
 *   entityName: 'My entity',
 *   validateConfig,
 *   buildActive: (id, config, rng) => ({ ... }),
 *   getResetFields: (item) => ({ status: 'initial' }),
 * })
 * ```
 */

import { create, type StateCreator } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ValidationResult, RngFunction } from '../types'
import { createRegistryPersistConfig } from './createRegistryStorePersistence'

// =============================================================================
// TYPES
// =============================================================================

/**
 * Base constraint for active items in the registry.
 * All active items must have expiration time and a config with duration.
 */
export interface BaseActiveItem {
  expiresAt: number
  config: {
    durationMinutes: number
  }
}

/**
 * Base registry state shared by all simulators.
 */
export interface BaseRegistryState<TActive> {
  /** Map of item ID to active item */
  items: Map<string, TActive>
  /** Flag to track if presets have been initialized */
  hasInitialized: boolean
  /** Flag to track if user has manually cleared all items */
  userClearedAll: boolean
}

/**
 * Base registry actions shared by all simulators.
 */
export interface BaseRegistryActions<TConfig, TActive> {
  /** Type anchor for TActive to preserve generic information */
  readonly _activeItemType?: TActive
  /** Create a new item with the given ID and config */
  create: (id: string, config: TConfig, rng?: RngFunction) => ValidationResult
  /** Remove an item by ID */
  remove: (id: string) => void
  /** Clear all items */
  clear: () => void
  /** Mark as initialized (prevents auto-init on refresh) */
  markInitialized: () => void
  /** Reset initialization flags (for testing) */
  resetInitFlags: () => void
  /** Force expire an item immediately */
  debug_expire: (id: string) => void
  /** Reset an item to initial state */
  debug_reset: (id: string) => void
}

/**
 * Helper type for updateItem function provided to extended actions.
 */
export type UpdateItemFn<TActive> = (id: string, updater: (item: TActive) => TActive | null) => void

/**
 * Helper utilities provided to createExtendedActions callback.
 */
export interface ExtendedActionHelpers<TActive> {
  /** Update a single item in the registry */
  updateItem: UpdateItemFn<TActive>
  /** Get the current items Map */
  getItems: () => Map<string, TActive>
}

/**
 * Options for creating a registry store.
 */
export interface CreateRegistryStoreOptions<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object = Record<string, never>,
  TExtActions extends object = Record<string, never>,
> {
  /** LocalStorage key for persistence */
  storeName: string
  /** Entity name for error messages (e.g., "Chain offer", "Questline") */
  entityName: string
  /** The key name for the items Map in state (e.g., 'offers', 'questlines', 'rewards') */
  itemsKey: string
  /** Function to validate config before creating an item */
  validateConfig: (config: TConfig) => ValidationResult
  /** Function to build an active item from config */
  buildActive: (id: string, config: TConfig, rng: RngFunction) => TActive
  /** Function to get reset fields for debug_reset action */
  getResetFields: (item: TActive) => Partial<TActive>
  /** Optional function to get expire fields for debug_expire action (e.g., set status to 'expired') */
  getExpireFields?: (item: TActive) => Partial<TActive>
  /** Optional function to migrate items during hydration */
  migrateItem?: (item: TActive) => TActive
  /** Optional extended initial state beyond the base state */
  extendedInitialState?: TExtState
  /** Optional factory to create extended actions */
  createExtendedActions?: (
    set: RegistrySet<TConfig, TActive, TExtState, TExtActions>,
    get: RegistryGet<TConfig, TActive, TExtState, TExtActions>,
    helpers: ExtendedActionHelpers<TActive>,
  ) => TExtActions
  /** Optional fields from extended state to persist */
  persistExtendedFields?: (keyof TExtState)[]
  /** Optional callback to get additional state to clear when clear() is called */
  getExtendedClearState?: () => Partial<TExtState>
  /** Optional callback to get additional state when an item is removed */
  getRemoveState?: (removedId: string, state: TExtState) => Partial<TExtState>
}

// =============================================================================
// FACTORY
// =============================================================================

type RegistryFullState<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
> = BaseRegistryState<TActive> & TExtState & BaseRegistryActions<TConfig, TActive> & TExtActions

type RegistryStoreCreator<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
> = StateCreator<
  RegistryFullState<TConfig, TActive, TExtState, TExtActions>,
  [['zustand/persist', unknown]],
  [],
  RegistryFullState<TConfig, TActive, TExtState, TExtActions>
>

type RegistrySet<TConfig, TActive extends BaseActiveItem, TExtState extends object, TExtActions extends object> = (
  partial:
    | Partial<RegistryFullState<TConfig, TActive, TExtState, TExtActions>>
    | ((state: RegistryFullState<TConfig, TActive, TExtState, TExtActions>) => object),
) => void

type RegistryGet<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
> = () => RegistryFullState<TConfig, TActive, TExtState, TExtActions>

/**
 * Creates a Zustand registry store with Map persistence and common CRUD operations.
 *
 * @param options - Configuration options for the registry store
 * @returns A Zustand store hook with the combined state and actions
 */
export function createRegistryStore<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object = Record<string, never>,
  TExtActions extends object = Record<string, never>,
>(options: CreateRegistryStoreOptions<TConfig, TActive, TExtState, TExtActions>) {
  type FullState = RegistryFullState<TConfig, TActive, TExtState, TExtActions>
  return create<FullState>()(
    persist(createRegistryStateCreator(options), createRegistryPersistConfig<TActive, TExtState, FullState>(options)),
  )
}

function createRegistryStateCreator<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
>(
  options: CreateRegistryStoreOptions<TConfig, TActive, TExtState, TExtActions>,
): RegistryStoreCreator<TConfig, TActive, TExtState, TExtActions> {
  type FullState = RegistryFullState<TConfig, TActive, TExtState, TExtActions>

  return (set, get) => {
    const fullSet = set as RegistrySet<TConfig, TActive, TExtState, TExtActions>
    const fullGet = get as RegistryGet<TConfig, TActive, TExtState, TExtActions>
    const updateItem = createUpdateItem<TConfig, TActive, TExtState, TExtActions>(fullSet)
    const getItems = () => fullGet().items
    const extendedActions = options.createExtendedActions
      ? options.createExtendedActions(fullSet, fullGet, { updateItem, getItems })
      : ({} as TExtActions)

    return {
      items: new Map<string, TActive>(),
      hasInitialized: false,
      userClearedAll: false,
      ...options.extendedInitialState,
      ...createBaseActions({ set: fullSet, get: fullGet, updateItem, options }),
      ...extendedActions,
    } as FullState
  }
}

function createUpdateItem<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
>(set: RegistrySet<TConfig, TActive, TExtState, TExtActions>): UpdateItemFn<TActive> {
  return (id, updater) => {
    set((state) => {
      const currentItem = state.items.get(id)
      if (!currentItem) return state

      const updatedItem = updater(currentItem)
      if (updatedItem === null) return state

      const newItems = new Map(state.items)
      newItems.set(id, updatedItem)
      return { items: newItems }
    })
  }
}

function createBaseActions<
  TConfig,
  TActive extends BaseActiveItem,
  TExtState extends object,
  TExtActions extends object,
>(params: {
  set: RegistrySet<TConfig, TActive, TExtState, TExtActions>
  get: RegistryGet<TConfig, TActive, TExtState, TExtActions>
  updateItem: UpdateItemFn<TActive>
  options: CreateRegistryStoreOptions<TConfig, TActive, TExtState, TExtActions>
}): BaseRegistryActions<TConfig, TActive> {
  const { set, get, updateItem, options } = params
  const { entityName, validateConfig, buildActive, getResetFields, getExpireFields } = options

  return {
    create: (id: string, config: TConfig, rng: RngFunction = Math.random): ValidationResult => {
      const validation = validateConfig(config)
      if (!validation.success) return validation
      if (get().items.has(id)) return { success: false, errors: [`${entityName} with ID "${id}" already exists`] }

      const activeItem = buildActive(id, config, rng)
      set((state) => {
        const newItems = new Map(state.items)
        newItems.set(id, activeItem)
        return { items: newItems, userClearedAll: false }
      })

      return { success: true, errors: [] }
    },
    remove: (id: string): void => {
      set((state) => {
        const newItems = new Map(state.items)
        newItems.delete(id)
        const removeState = options.getRemoveState ? options.getRemoveState(id, state) : {}
        return { items: newItems, ...removeState }
      })
    },
    clear: (): void => {
      const extendedClear = options.getExtendedClearState ? options.getExtendedClearState() : {}
      set(() => ({ items: new Map<string, TActive>(), hasInitialized: false, userClearedAll: true, ...extendedClear }))
    },
    markInitialized: (): void => {
      set(() => ({ hasInitialized: true }))
    },
    resetInitFlags: (): void => {
      set(() => ({ hasInitialized: false, userClearedAll: false }))
    },
    debug_expire: (id: string): void => {
      updateItem(id, (item) => ({ ...item, expiresAt: Date.now() - 1, ...(getExpireFields?.(item) ?? {}) }))
    },
    debug_reset: (id: string): void => {
      updateItem(id, (item) => {
        const now = Date.now()
        return {
          ...item,
          ...getResetFields(item),
          expiresAt: now + item.config.durationMinutes * 60 * 1000,
          startedAt: now,
        }
      })
    },
  }
}
