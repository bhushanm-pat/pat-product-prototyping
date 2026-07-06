/**
 * Simulator Shared Stores
 *
 * Factory functions for creating registry stores and selector hooks.
 */

export {
  createRegistryStore,
  type BaseActiveItem,
  type BaseRegistryState,
  type BaseRegistryActions,
  type UpdateItemFn,
  type ExtendedActionHelpers,
  type CreateRegistryStoreOptions,
} from './createRegistryStore'

export {
  createSelectorHooks,
  useSelectorClock,
  type CreateSelectorHooksOptions,
  type SelectorHooks,
} from './createSelectorHooks'
