/**
 * Scenario Store
 *
 * Manages saving and loading of app state snapshots as named scenarios.
 * Allows PMs, designers, and ops to save different user states and quickly switch between them.
 *
 * @remarks
 * - Scenarios can be saved, renamed, deleted, duplicated
 * - Snapshots capture: wallet, UI state, questline state, animation parameters, and demo harness state
 * - All scenarios persist to localStorage
 * - Supports import/export to JSON files for sharing
 *
 * @example
 * ```tsx
 * import { useScenarioStore, useScenarioActions } from '@/demo-ui/stores/useScenarioStore'
 *
 * // Get scenarios list
 * const scenarios = useScenarioStore((state) => state.scenarios)
 *
 * // Get actions
 * const { saveScenario, loadScenario, deleteScenario } = useScenarioActions()
 *
 * // Save current state
 * const id = saveScenario('My Test State', 'Testing chain offer flow')
 *
 * // Load a scenario
 * loadScenario(id)
 * ```
 */

import { create, type StateCreator } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import { logger } from '@/shared/logger'

import type { Scenario, ScenarioState, ScenarioActions } from '../types/scenario'
import { createUniqueScenarioId } from './scenarios/scenarioIds'
import { exportScenariosToFile, readScenarioImportFile } from './scenarios/scenarioImportExport'
import { reserveUniqueScenarioName } from './scenarios/scenarioNameUniqueness'
import { extractCurrentSnapshot, restoreSnapshot } from './scenarios/scenarioSnapshots'

// ============================================
// Store Definition
// ============================================

type ScenarioStore = ScenarioState & ScenarioActions
type ScenarioSet = Parameters<StateCreator<ScenarioStore>>[0]
type ScenarioGet = Parameters<StateCreator<ScenarioStore>>[1]
const DEFAULT_SCENARIO_NAME = 'Untitled Scenario'

function findScenario(get: ScenarioGet, id: string): Scenario | null {
  const scenario = get().scenarios.find((s) => s.id === id)
  if (!scenario) logger.warn(`Scenario not found: ${id}`)
  return scenario ?? null
}

function normalizeScenarioName(name: string, fallback = DEFAULT_SCENARIO_NAME): string {
  return name.trim() || fallback
}

function createUniqueManualScenarioName(name: string, scenarios: Scenario[], ignoreId?: string): string {
  const existingNames = new Set(
    scenarios.filter((scenario) => scenario.id !== ignoreId).map((scenario) => scenario.name),
  )
  return reserveUniqueScenarioName(name, existingNames, (index) => `${name} (${String(index)})`)
}

function createCopyScenarioName(sourceName: string, scenarios: Scenario[]): string {
  const existingNames = new Set(scenarios.map((scenario) => scenario.name))
  const baseName = `${sourceName} (Copy)`
  return reserveUniqueScenarioName(baseName, existingNames, (index) => `${sourceName} (Copy ${String(index)})`)
}

function createSavedScenario(name: string, description: string | undefined, get: ScenarioGet): Scenario {
  const now = Date.now()
  const normalizedName = normalizeScenarioName(name)
  return {
    id: createUniqueScenarioId(new Set(get().scenarios.map((scenario) => scenario.id))),
    name: createUniqueManualScenarioName(normalizedName, get().scenarios),
    description: description?.trim(),
    createdAt: now,
    updatedAt: now,
    snapshot: extractCurrentSnapshot(),
  }
}

function renameScenarioInList(scenarios: Scenario[], id: string, name: string): Scenario[] {
  return scenarios.map((scenario) =>
    scenario.id === id
      ? {
          ...scenario,
          name: createUniqueManualScenarioName(name, scenarios, id),
          updatedAt: Date.now(),
        }
      : scenario,
  )
}

function createDuplicatedScenario(scenario: Scenario, newId: string, name: string): Scenario {
  const now = Date.now()
  return {
    ...scenario,
    id: newId,
    name,
    createdAt: now,
    updatedAt: now,
    snapshot: structuredClone(scenario.snapshot),
  }
}

function createScenarioActions(set: ScenarioSet, get: ScenarioGet): ScenarioActions {
  return {
    saveScenario: (name: string, description?: string): string => {
      const scenario = createSavedScenario(name, description, get)

      set((state) => ({ scenarios: [...state.scenarios, scenario], activeScenarioId: scenario.id }))
      return scenario.id
    },

    loadScenario: (id: string): boolean => {
      const scenario = findScenario(get, id)
      if (!scenario) return false

      try {
        restoreSnapshot(scenario.snapshot)
        set({ activeScenarioId: id })
        return true
      } catch (error) {
        logger.error('Failed to restore scenario:', error)
        return false
      }
    },

    deleteScenario: (id: string): boolean => {
      const scenario = findScenario(get, id)
      if (!scenario) return false

      set((state) => ({
        scenarios: state.scenarios.filter((s) => s.id !== id),
        activeScenarioId: state.activeScenarioId === id ? null : state.activeScenarioId,
      }))

      return true
    },

    renameScenario: (id: string, newName: string): boolean => {
      const scenario = findScenario(get, id)
      const trimmedName = newName.trim()
      if (!scenario) return false
      if (!trimmedName) {
        logger.warn('Scenario name cannot be empty')
        return false
      }

      set((state) => ({ scenarios: renameScenarioInList(state.scenarios, id, trimmedName) }))

      return true
    },

    duplicateScenario: (id: string, newName?: string): string | null => {
      const scenario = findScenario(get, id)
      if (!scenario) return null

      const newId = createUniqueScenarioId(new Set(get().scenarios.map((scenario) => scenario.id)))
      const fallbackName = createCopyScenarioName(scenario.name, get().scenarios)
      const normalizedName = normalizeScenarioName(newName ?? '', fallbackName)
      const uniqueName = createUniqueManualScenarioName(normalizedName, get().scenarios)
      const duplicated = createDuplicatedScenario(scenario, newId, uniqueName)

      set((state) => ({ scenarios: [...state.scenarios, duplicated] }))
      return newId
    },

    clearAll: (): void => {
      set({ scenarios: [], activeScenarioId: null })
    },

    exportToFile: (): void => {
      exportScenariosToFile(get().scenarios)
    },

    importFromFile: async (file) => {
      const { result, scenarios } = await readScenarioImportFile(file, () => get().scenarios)
      if (scenarios.length > 0) {
        set((state) => ({ scenarios: [...state.scenarios, ...scenarios] }))
      }

      return result
    },
  }
}

/**
 * Scenario Store
 *
 * Manages saving, loading, and organizing app state scenarios.
 */
export const useScenarioStore = create<ScenarioStore>()(
  persist(
    (set, get) => ({
      scenarios: [],
      activeScenarioId: null,
      ...createScenarioActions(set, get),
    }),
    {
      name: 'playfame-scenarios',
    },
  ),
)

// ============================================
// Pre-composed Hooks
// ============================================

/**
 * Hook to get all scenarios with shallow comparison.
 * Re-renders when the scenarios list changes.
 */
export function useScenarios() {
  return useScenarioStore((state) => state.scenarios)
}

/**
 * Hook to get the active scenario ID.
 */
export function useActiveScenarioId() {
  return useScenarioStore((state) => state.activeScenarioId)
}

/**
 * Hook to get all scenario actions.
 * Never triggers re-renders since actions are stable.
 */
export function useScenarioActions() {
  return useScenarioStore(
    useShallow((state) => ({
      saveScenario: state.saveScenario,
      loadScenario: state.loadScenario,
      deleteScenario: state.deleteScenario,
      renameScenario: state.renameScenario,
      duplicateScenario: state.duplicateScenario,
      clearAll: state.clearAll,
      exportToFile: state.exportToFile,
      importFromFile: state.importFromFile,
    })),
  )
}

/**
 * Hook to get scenarios and actions together.
 */
export function useScenarioState() {
  return useScenarioStore(
    useShallow((state) => ({
      scenarios: state.scenarios,
      activeScenarioId: state.activeScenarioId,
      saveScenario: state.saveScenario,
      loadScenario: state.loadScenario,
      deleteScenario: state.deleteScenario,
      renameScenario: state.renameScenario,
      duplicateScenario: state.duplicateScenario,
      clearAll: state.clearAll,
      exportToFile: state.exportToFile,
      importFromFile: state.importFromFile,
    })),
  )
}
