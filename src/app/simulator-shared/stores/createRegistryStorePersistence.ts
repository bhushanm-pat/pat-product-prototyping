import { createJSONStorage } from 'zustand/middleware'
import type { BaseActiveItem, BaseRegistryState } from './createRegistryStore'

type PersistableRegistryState<TActive extends BaseActiveItem, TExtState extends object> = BaseRegistryState<TActive> &
  TExtState

type RegistryPersistenceOptions<TActive extends BaseActiveItem, TExtState extends object> = {
  storeName: string
  itemsKey: string
  migrateItem?: (item: TActive) => TActive
  persistExtendedFields?: (keyof TExtState)[]
}

/** Creates the Zustand persist configuration for registry store hydration and serialization. */
export function createRegistryPersistConfig<
  TActive extends BaseActiveItem,
  TExtState extends object,
  TState extends PersistableRegistryState<TActive, TExtState>,
>(options: RegistryPersistenceOptions<TActive, TExtState>) {
  return {
    name: options.storeName,
    storage: createJSONStorage(() => localStorage),
    partialize: (state: TState) =>
      partializeRegistryState(state, options.itemsKey, options.persistExtendedFields ?? []),
    merge: (persisted: unknown, current: TState) => mergeRegistryState(persisted, current, options),
  }
}

function partializeRegistryState<TActive extends BaseActiveItem, TExtState extends object>(
  state: PersistableRegistryState<TActive, TExtState>,
  itemsKey: string,
  persistExtendedFields: (keyof TExtState)[],
): Record<string, unknown> {
  const partializedState: Record<string, unknown> = {
    [itemsKey]: Array.from(state.items.entries()),
    hasInitialized: state.hasInitialized,
    userClearedAll: state.userClearedAll,
  }

  persistExtendedFields.forEach((field) => {
    partializedState[String(field)] = state[field]
  })

  return partializedState
}

function mergeRegistryState<
  TActive extends BaseActiveItem,
  TExtState extends object,
  TState extends PersistableRegistryState<TActive, TExtState>,
>(persisted: unknown, current: TState, options: RegistryPersistenceOptions<TActive, TExtState>): TState {
  const persistedState = isRecord(persisted) ? persisted : null
  const migratedItems = readPersistedRegistryItems(persistedState, options)
  const mergedState: TState = {
    ...current,
    items: new Map(migratedItems),
    hasInitialized: persistedState?.hasInitialized === true,
    userClearedAll: persistedState?.userClearedAll === true,
  }

  copyPersistedFields(mergedState, persistedState, options.persistExtendedFields ?? [])

  return mergedState
}

function copyPersistedFields(
  target: object,
  persistedState: Record<string, unknown> | null,
  fields: readonly PropertyKey[],
): void {
  fields.forEach((field) => {
    const key = String(field)
    if (persistedState && Object.prototype.hasOwnProperty.call(persistedState, key)) {
      Reflect.set(target, key, persistedState[key])
    }
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBaseActiveItem(value: unknown): value is BaseActiveItem {
  if (!isRecord(value)) return false

  const config = value.config

  return (
    typeof value.expiresAt === 'number' &&
    Number.isFinite(value.expiresAt) &&
    isRecord(config) &&
    typeof config.durationMinutes === 'number' &&
    Number.isFinite(config.durationMinutes)
  )
}

function isPersistedRegistryEntry(entry: unknown): entry is [string, BaseActiveItem] {
  return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' && isBaseActiveItem(entry[1])
}

function migratePersistedRegistryItem<TActive extends BaseActiveItem>(
  item: TActive,
  migrateItem?: (item: TActive) => TActive,
): TActive | null {
  try {
    const migratedItem = migrateItem ? migrateItem(item) : item
    return isBaseActiveItem(migratedItem) ? migratedItem : null
  } catch {
    return null
  }
}

function readPersistedRegistryItems<TActive extends BaseActiveItem, TExtState extends object>(
  persistedState: Record<string, unknown> | null,
  options: RegistryPersistenceOptions<TActive, TExtState>,
): [string, TActive][] {
  if (!persistedState) return []

  const persistedItems = persistedState[options.itemsKey]
  if (!Array.isArray(persistedItems)) return []

  const migratedItems: [string, TActive][] = []

  persistedItems.forEach((entry) => {
    if (!isPersistedRegistryEntry(entry)) return

    const [id, item] = entry
    const migratedItem = migratePersistedRegistryItem(item as TActive, options.migrateItem)
    if (migratedItem) migratedItems.push([id, migratedItem])
  })

  return migratedItems
}
