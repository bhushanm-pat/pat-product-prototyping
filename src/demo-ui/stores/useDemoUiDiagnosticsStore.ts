import { useEffect } from 'react'
import { create } from 'zustand'

export type DemoUiSimulatorId = 'chainoffer' | 'questline' | 'randomreward'

export interface DemoUiSimulatorDiagnostics {
  activeCount: number
  errorCount: number
  errors: readonly string[]
  selectedId: string | null
}

interface DemoUiDiagnosticsStore {
  clearSimulatorDiagnostics: (simulatorId: DemoUiSimulatorId) => void
  setSimulatorDiagnostics: (
    simulatorId: DemoUiSimulatorId,
    diagnostics: Omit<DemoUiSimulatorDiagnostics, 'errorCount'>,
  ) => void
  simulators: Record<DemoUiSimulatorId, DemoUiSimulatorDiagnostics>
}

const SIMULATOR_IDS: readonly DemoUiSimulatorId[] = ['chainoffer', 'questline', 'randomreward']

/** Stores local demo-ui diagnostics that are otherwise held in component state. */
export const useDemoUiDiagnosticsStore = create<DemoUiDiagnosticsStore>()((set) => ({
  clearSimulatorDiagnostics: (simulatorId) => {
    set((state) => ({
      simulators: {
        ...state.simulators,
        [simulatorId]: createEmptySimulatorDiagnostics(),
      },
    }))
  },
  setSimulatorDiagnostics: (simulatorId, diagnostics) => {
    const normalizedDiagnostics = normalizeSimulatorDiagnostics(diagnostics)
    set((state) => ({
      simulators: {
        ...state.simulators,
        [simulatorId]: normalizedDiagnostics,
      },
    }))
  },
  simulators: createInitialSimulatorDiagnostics(),
}))

/** Publishes component-local simulator status to the demo-ui diagnostics mirror. */
export function usePublishSimulatorDiagnostics(
  simulatorId: DemoUiSimulatorId,
  diagnostics: Omit<DemoUiSimulatorDiagnostics, 'errorCount'>,
) {
  const { activeCount, errors, selectedId } = diagnostics
  const clearSimulatorDiagnostics = useDemoUiDiagnosticsStore((state) => state.clearSimulatorDiagnostics)
  const setSimulatorDiagnostics = useDemoUiDiagnosticsStore((state) => state.setSimulatorDiagnostics)

  useEffect(() => {
    setSimulatorDiagnostics(simulatorId, { activeCount, errors, selectedId })
    return () => {
      clearSimulatorDiagnostics(simulatorId)
    }
  }, [activeCount, clearSimulatorDiagnostics, errors, selectedId, setSimulatorDiagnostics, simulatorId])
}

function createInitialSimulatorDiagnostics(): Record<DemoUiSimulatorId, DemoUiSimulatorDiagnostics> {
  return Object.fromEntries(
    SIMULATOR_IDS.map((simulatorId) => [simulatorId, createEmptySimulatorDiagnostics()]),
  ) as Record<DemoUiSimulatorId, DemoUiSimulatorDiagnostics>
}

function createEmptySimulatorDiagnostics(): DemoUiSimulatorDiagnostics {
  return {
    activeCount: 0,
    errorCount: 0,
    errors: [],
    selectedId: null,
  }
}

function normalizeSimulatorDiagnostics(
  diagnostics: Omit<DemoUiSimulatorDiagnostics, 'errorCount'>,
): DemoUiSimulatorDiagnostics {
  const errors = normalizeErrors(diagnostics.errors)
  return {
    activeCount: normalizeCount(diagnostics.activeCount),
    errorCount: errors.length,
    errors,
    selectedId: normalizeSelectedId(diagnostics.selectedId),
  }
}

function normalizeErrors(errors: unknown): string[] {
  if (!Array.isArray(errors)) return []
  return errors.map((error) => (typeof error === 'string' ? error.trim() : '')).filter((error) => error.length > 0)
}

function normalizeCount(count: unknown): number {
  if (typeof count !== 'number' || !Number.isFinite(count)) return 0
  return Math.max(0, Math.trunc(count))
}

function normalizeSelectedId(selectedId: unknown): string | null {
  if (selectedId === null) return null
  if (typeof selectedId !== 'string') return null

  const trimmed = selectedId.trim()
  return trimmed.length > 0 ? trimmed : null
}
