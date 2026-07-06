/**
 * Demo UI Stores
 *
 * Export all demo UI stores and their pre-composed hooks.
 */

// Layout store
export { useLayoutStore } from '@/stores/layoutStore'

// Dropdown store
export { useDropdownStore } from './dropdownStore'

// Scenario store and hooks
export {
  useScenarioStore,
  useScenarios,
  useActiveScenarioId,
  useScenarioActions,
  useScenarioState,
} from './useScenarioStore'
