/**
 * Scenario Store Tests
 *
 * Tests for the scenario management store.
 * Verifies save, load, delete, rename, duplicate, import/export functionality.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// cleanup is automatic in Vitest
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useAnimationParametersStore } from '@/app/stores/core/useAnimationParametersStore'
import { INITIAL_DIALOGS_STATE, useUIStore } from '@/app/stores/core/useUIStore'
import { useQuestlineStore } from '@/app/stores/features/useQuestlineStore'
import { defaultAnimationParameters } from '@/app/types/animationParameters'
import { must } from '@/shared/utils/guards'

describe('useScenarioStore', () => {
  // Reset all stores before each test
  beforeEach(() => {
    // Clear localStorage
    localStorage.clear()

    // Reset scenario store
    useScenarioStore.getState().clearAll()

    // Reset other stores
    useWalletStore.getState().reset()
    useUIStore.setState({
      dialogs: { ...INITIAL_DIALOGS_STATE },
      sidebar: { isOpen: false },
      animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
    })
    useQuestlineStore.getState().resetAllStates()
    useAnimationParametersStore.getState().setAllParameters(structuredClone(defaultAnimationParameters))
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('initial state', () => {
    it('starts with empty scenarios', () => {
      const { scenarios } = useScenarioStore.getState()
      expect(scenarios).toHaveLength(0)
    })

    it('has no active scenario initially', () => {
      const { activeScenarioId } = useScenarioStore.getState()
      expect(activeScenarioId).toBeNull()
    })
  })

  describe('saveScenario', () => {
    it('creates a new scenario with current state', () => {
      const { saveScenario } = useScenarioStore.getState()
      useWalletStore.getState().setGC(50000)

      const id = saveScenario('Test Scenario')

      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.name).toBe('Test Scenario')
      expect(scenario?.snapshot.wallet.gc).toBe(50000)
    })

    it('sets the new scenario as active', () => {
      const { saveScenario } = useScenarioStore.getState()

      const id = saveScenario('Active Test')

      expect(useScenarioStore.getState().activeScenarioId).toBe(id)
    })

    it('allocates a unique id when generated scenario ids collide', () => {
      const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(123)
      const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.456789)

      try {
        const { saveScenario } = useScenarioStore.getState()

        const firstId = saveScenario('First')
        const secondId = saveScenario('Second')

        expect(firstId).toBe('scenario-123-gfzy42')
        expect(secondId).toBe('scenario-123-gfzy42-2')
        expect(new Set(useScenarioStore.getState().scenarios.map((scenario) => scenario.id)).size).toBe(2)
      } finally {
        dateSpy.mockRestore()
        randomSpy.mockRestore()
      }
    })

    it('trims whitespace from name', () => {
      const { saveScenario } = useScenarioStore.getState()

      const id = saveScenario('  Trimmed Name  ')

      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.name).toBe('Trimmed Name')
    })

    it('uses a fallback name for direct blank saves', () => {
      const { saveScenario } = useScenarioStore.getState()

      const id = saveScenario('   ')

      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.name).toBe('Untitled Scenario')
    })

    it('includes description when provided', () => {
      const { saveScenario } = useScenarioStore.getState()

      const id = saveScenario('With Description', 'This is a test description')

      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.description).toBe('This is a test description')
    })

    it('captures dialog state', () => {
      useUIStore.getState().openDialog('chainOffer')
      const { saveScenario } = useScenarioStore.getState()

      const id = saveScenario('Dialog Test')

      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.snapshot.ui.dialogs.chainOffer).toBe(true)
    })
  })

  describe('loadScenario', () => {
    it('restores wallet state from scenario', () => {
      const { saveScenario, loadScenario } = useScenarioStore.getState()

      // Save with specific wallet state
      useWalletStore.getState().setGC(99999)
      useWalletStore.getState().setSC(5555)
      const id = saveScenario('Wallet Test')

      // Change wallet
      useWalletStore.getState().setGC(0)
      useWalletStore.getState().setSC(0)

      // Load scenario
      loadScenario(id)

      expect(useWalletStore.getState().gc).toBe(99999)
      expect(useWalletStore.getState().sc).toBe(5555)
    })

    it('sets activeScenarioId when loaded', () => {
      const { saveScenario, loadScenario } = useScenarioStore.getState()
      const id = saveScenario('Test')

      // Clear active by saving another
      saveScenario('Another')

      loadScenario(id)

      expect(useScenarioStore.getState().activeScenarioId).toBe(id)
    })

    it('returns false for non-existent scenario', () => {
      const { loadScenario } = useScenarioStore.getState()

      const result = loadScenario('non-existent-id')

      expect(result).toBe(false)
    })

    it('closes all dialogs before restoring', () => {
      const { saveScenario, loadScenario } = useScenarioStore.getState()

      // Save with dialogs closed
      const id = saveScenario('Clean State')

      // Open some dialogs
      useUIStore.getState().openDialog('chainOffer')
      useUIStore.getState().openDialog('questline')

      // Load scenario
      loadScenario(id)

      expect(useUIStore.getState().dialogs.chainOffer).toBe(false)
      expect(useUIStore.getState().dialogs.questline).toBe(false)
    })

    it('falls back when loading a scenario with a removed animation type', () => {
      const { saveScenario, loadScenario } = useScenarioStore.getState()
      const id = saveScenario('Removed Animation Type')
      useScenarioStore.setState((state) => ({
        scenarios: state.scenarios.map((scenario) =>
          scenario.id === id
            ? {
                ...scenario,
                snapshot: {
                  ...scenario.snapshot,
                  ui: {
                    ...scenario.snapshot.ui,
                    animation: { selectedType: 'removed-animation' as never, replayTrigger: 7 },
                  },
                },
              }
            : scenario,
        ),
      }))

      expect(loadScenario(id)).toBe(true)
      expect(useUIStore.getState().animation).toEqual({
        selectedType: 'stagger-inview',
        replayTrigger: 7,
      })
    })
  })

  describe('deleteScenario', () => {
    it('deletes a scenario', () => {
      const { saveScenario, deleteScenario } = useScenarioStore.getState()
      const id = saveScenario('To Delete')

      expect(useScenarioStore.getState().scenarios).toHaveLength(1)

      const result = deleteScenario(id)

      expect(result).toBe(true)
      expect(useScenarioStore.getState().scenarios).toHaveLength(0)
    })

    it('returns false for non-existent scenario', () => {
      const { deleteScenario } = useScenarioStore.getState()

      const result = deleteScenario('non-existent')

      expect(result).toBe(false)
    })

    it('clears activeScenarioId if deleted scenario was active', () => {
      const { saveScenario, loadScenario, deleteScenario } = useScenarioStore.getState()
      const id = saveScenario('Active Then Deleted')
      loadScenario(id)

      expect(useScenarioStore.getState().activeScenarioId).toBe(id)

      deleteScenario(id)

      expect(useScenarioStore.getState().activeScenarioId).toBeNull()
    })

    it('preserves activeScenarioId when deleting non-active scenario', () => {
      const { saveScenario, loadScenario, deleteScenario } = useScenarioStore.getState()

      // Save first scenario
      const id1 = saveScenario('First')

      // Load first scenario to make it active
      loadScenario(id1)
      expect(useScenarioStore.getState().activeScenarioId).toBe(id1)

      // Create another scenario (will have different ID since time passed)
      const id2 = saveScenario('Second')

      // Reload the first one (id2's save set it as active)
      loadScenario(id1)
      expect(useScenarioStore.getState().activeScenarioId).toBe(id1)

      // Delete the second one
      const deleted = deleteScenario(id2)
      expect(deleted).toBe(true)

      // First should still be active
      expect(useScenarioStore.getState().activeScenarioId).toBe(id1)
    })
  })

  describe('renameScenario', () => {
    it('renames a scenario', () => {
      const { saveScenario, renameScenario } = useScenarioStore.getState()
      const id = saveScenario('Original Name')

      const result = renameScenario(id, 'New Name')

      expect(result).toBe(true)
      const renamed = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(renamed?.name).toBe('New Name')
    })

    it('trims whitespace from new name', () => {
      const { saveScenario, renameScenario } = useScenarioStore.getState()
      const id = saveScenario('Original')

      renameScenario(id, '  Trimmed  ')

      const renamed = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(renamed?.name).toBe('Trimmed')
    })

    it('returns false for empty name', () => {
      const { saveScenario, renameScenario } = useScenarioStore.getState()
      const id = saveScenario('Original')

      const result = renameScenario(id, '   ')

      expect(result).toBe(false)
      const scenario = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(scenario?.name).toBe('Original')
    })

    it('updates updatedAt timestamp', () => {
      const { saveScenario, renameScenario } = useScenarioStore.getState()
      const id = saveScenario('Original')
      const original = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      const originalCreatedAt = original?.createdAt

      renameScenario(id, 'Renamed')

      const renamed = useScenarioStore.getState().scenarios.find((s) => s.id === id)
      expect(renamed?.updatedAt).toBeGreaterThanOrEqual(must(originalCreatedAt))
    })

    it('returns false for non-existent scenario', () => {
      const { renameScenario } = useScenarioStore.getState()

      const result = renameScenario('non-existent', 'New Name')

      expect(result).toBe(false)
    })
  })

  describe('duplicateScenario', () => {
    it('duplicates a scenario', () => {
      const { saveScenario, duplicateScenario } = useScenarioStore.getState()
      useWalletStore.getState().setGC(50000)
      const originalId = saveScenario('Original')

      duplicateScenario(originalId)

      expect(useScenarioStore.getState().scenarios).toHaveLength(2)

      // Find by name to avoid ID collision issues with Date.now()
      const duplicated = useScenarioStore.getState().scenarios.find((s) => s.name === 'Original (Copy)')
      expect(duplicated?.snapshot.wallet.gc).toBe(50000)
    })

    it('increments default copy names for repeated duplicates', () => {
      const { saveScenario, duplicateScenario } = useScenarioStore.getState()
      const originalId = saveScenario('Original')

      duplicateScenario(originalId)
      duplicateScenario(originalId)

      expect(useScenarioStore.getState().scenarios.map((scenario) => scenario.name)).toEqual([
        'Original',
        'Original (Copy)',
        'Original (Copy 2)',
      ])
    })

    it('allocates a unique id when duplicated scenario ids collide', () => {
      const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(123)
      const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.456789)

      try {
        const { saveScenario, duplicateScenario } = useScenarioStore.getState()
        const originalId = saveScenario('Original')
        const duplicateId = duplicateScenario(originalId)

        expect(originalId).toBe('scenario-123-gfzy42')
        expect(duplicateId).toBe('scenario-123-gfzy42-2')
        expect(new Set(useScenarioStore.getState().scenarios.map((scenario) => scenario.id)).size).toBe(2)
      } finally {
        dateSpy.mockRestore()
        randomSpy.mockRestore()
      }
    })

    it('returns null for non-existent scenario', () => {
      const { duplicateScenario } = useScenarioStore.getState()

      const result = duplicateScenario('non-existent')

      expect(result).toBeNull()
    })

    it('creates independent copy (deep clone)', () => {
      const { saveScenario, duplicateScenario, loadScenario } = useScenarioStore.getState()

      // Create and save a scenario
      useWalletStore.getState().setGC(12345)
      const originalId = saveScenario('Original')

      // Duplicate it
      const copyId = must(duplicateScenario(originalId))

      // Modify wallet and load the copy - should have original value
      useWalletStore.getState().setGC(99999)
      loadScenario(copyId)

      expect(useWalletStore.getState().gc).toBe(12345)
    })
  })

  describe('clearAll', () => {
    it('removes all scenarios', () => {
      const { saveScenario, clearAll } = useScenarioStore.getState()

      saveScenario('User 1')
      saveScenario('User 2')
      saveScenario('User 3')

      expect(useScenarioStore.getState().scenarios).toHaveLength(3)

      clearAll()

      expect(useScenarioStore.getState().scenarios).toHaveLength(0)
    })

    it('clears activeScenarioId', () => {
      const { saveScenario, loadScenario, clearAll } = useScenarioStore.getState()
      const id = saveScenario('Test')
      loadScenario(id)

      expect(useScenarioStore.getState().activeScenarioId).toBe(id)

      clearAll()

      expect(useScenarioStore.getState().activeScenarioId).toBeNull()
    })
  })

  describe('exportToFile', () => {
    it('does nothing when no scenarios exist', () => {
      const { exportToFile } = useScenarioStore.getState()

      // Should not throw
      expect(() => {
        exportToFile()
      }).not.toThrow()
    })

    it('creates export data structure', () => {
      const { saveScenario } = useScenarioStore.getState()
      saveScenario('Export Test')

      // Mock the DOM methods
      const mockClick = vi.fn()
      const mockRemoveChild = vi.fn()
      const mockAppendChild = vi.fn()
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- document.createElement is not actually deprecated; DOM lib overload has stale @deprecated tag
      const originalCreateElement = document.createElement.bind(document)
      vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        if (tagName === 'a') {
          return { click: mockClick, href: '', download: '' } as unknown as HTMLAnchorElement
        }
        return originalCreateElement(tagName)
      })
      vi.spyOn(document.body, 'appendChild').mockImplementation(mockAppendChild)
      vi.spyOn(document.body, 'removeChild').mockImplementation(mockRemoveChild)
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

      const { exportToFile } = useScenarioStore.getState()
      exportToFile()

      expect(mockClick).toHaveBeenCalled()
      expect(mockAppendChild).toHaveBeenCalled()
      expect(mockRemoveChild).toHaveBeenCalled()

      // Restore
      vi.restoreAllMocks()
    })
  })

  describe('importFromFile', () => {
    it('imports valid scenarios from file', async () => {
      const file = createImportFile([createImportScenario('imported-1', 'Imported Scenario')])

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(1)
      expect(result.errors).toHaveLength(0)
      expect(useScenarioStore.getState().scenarios).toHaveLength(1)
    })

    it('allocates a unique id when imported scenario replacement ids collide', async () => {
      const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(123)
      const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.456789)

      try {
        const existingId = useScenarioStore.getState().saveScenario('Shared Demo')
        const file = createImportFile([
          createImportScenario(existingId, 'Shared Demo'),
          createImportScenario('imported-2', 'Shared Demo'),
        ])

        const { importFromFile } = useScenarioStore.getState()
        const result = await importFromFile(file)
        const scenarios = useScenarioStore.getState().scenarios

        expect(result.imported).toBe(2)
        expect(scenarios.map((scenario) => scenario.id).join('|')).toBe(
          'scenario-123-gfzy42|scenario-123-gfzy42-2|imported-2',
        )
        expect(scenarios.map((scenario) => scenario.name).join('|')).toBe(
          'Shared Demo|Shared Demo (Imported)|Shared Demo (Imported 2)',
        )
      } finally {
        dateSpy.mockRestore()
        randomSpy.mockRestore()
      }
    })

    it('loads legacy imported dialog snapshots with current dialog defaults', async () => {
      const expectedDialogKeys = Object.keys(useUIStore.getState().dialogs).sort()
      const file = createImportFile([createImportScenario('legacy-dialogs', 'Legacy Dialogs')], 'legacy-dialogs.json')

      useUIStore.getState().openDialog('randomReward')
      const { importFromFile, loadScenario } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(1)
      expect(loadScenario('legacy-dialogs')).toBe(true)
      const dialogs = useUIStore.getState().dialogs
      expect(Object.keys(dialogs).sort()).toEqual(expectedDialogKeys)
      expect(dialogs.randomReward).toBe(false)
    })

    it('loads legacy imported animation snapshots with current defaults', async () => {
      const file = createImportFile(
        [createImportScenario('legacy-animations', 'Legacy Animations')],
        'legacy-animations.json',
      )

      useAnimationParametersStore.getState().setAllParameters({} as never)
      const { importFromFile, loadScenario } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(1)
      expect(loadScenario('legacy-animations')).toBe(true)
      expect(useAnimationParametersStore.getState().parametersMap).toEqual(defaultAnimationParameters)
    })

    it('rejects dialog snapshots with malformed current dialog keys', async () => {
      const file = createImportFile(
        [
          createImportScenario(
            'malformed-dialog',
            'Malformed Dialog',
            createImportSnapshot({ ui: createImportUi({ dialogs: createImportDialogs({ randomReward: 'false' }) }) }),
          ),
        ],
        'malformed-dialog.json',
      )

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(0)
      expect(useScenarioStore.getState().scenarios).toHaveLength(0)
    })

    it('rejects malformed animation parameter snapshots', async () => {
      const file = createImportFile(
        [
          createImportScenario(
            'malformed-animation-parameters',
            'Malformed Animation Parameters',
            createImportSnapshot({
              animationParameters: {
                'stagger-inview': { durationScale: 'fast', staggerChildren: 0.1, delayChildren: 0.2 },
              },
            }),
          ),
        ],
        'malformed-animations.json',
      )

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(0)
      expect(useScenarioStore.getState().scenarios).toHaveLength(0)
    })

    it('rejects imported scenarios with blank names', async () => {
      const file = createImportFile([createImportScenario('blank-name', '   ')], 'blank-name.json')

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(0)
      expect(useScenarioStore.getState().scenarios).toHaveLength(0)
    })

    it('returns error for invalid JSON', async () => {
      const file = new File(['not valid json'], 'test.json', { type: 'application/json' })

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(0)
    })

    it('returns error for missing scenarios array', async () => {
      const file = new File([JSON.stringify({ version: 1 })], 'test.json', { type: 'application/json' })

      const { importFromFile } = useScenarioStore.getState()
      const result = await importFromFile(file)

      expect(result.imported).toBe(0)
      expect(result.errors).toContain('No scenarios array found in file')
    })
  })

  describe('hooks', () => {
    // Note: Zustand hooks work directly without React rendering context
    // We test via the store's getState() and subscribe, which is what the hooks use

    describe('useScenarios hook export', () => {
      it('scenarios are accessible from store', () => {
        const scenarios = useScenarioStore.getState().scenarios
        expect(scenarios).toHaveLength(0)
      })

      it('scenarios update when changed', () => {
        const initialLength = useScenarioStore.getState().scenarios.length
        useScenarioStore.getState().saveScenario('New One')
        expect(useScenarioStore.getState().scenarios).toHaveLength(initialLength + 1)
      })
    })

    describe('useActiveScenarioId hook export', () => {
      it('activeScenarioId is null initially', () => {
        expect(useScenarioStore.getState().activeScenarioId).toBeNull()
      })

      it('activeScenarioId updates when scenario is loaded', () => {
        const id = useScenarioStore.getState().saveScenario('Test')
        useScenarioStore.getState().loadScenario(id)
        expect(useScenarioStore.getState().activeScenarioId).toBe(id)
      })
    })
  })
})

function createImportFile(scenarios: unknown[], filename = 'test.json'): File {
  return new File([JSON.stringify({ version: 1, scenarios })], filename, { type: 'application/json' })
}

function createImportScenario(id: string, name: string, snapshot: unknown = createImportSnapshot()) {
  return { id, name, createdAt: Date.now(), updatedAt: Date.now(), snapshot }
}

function createImportSnapshot(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    wallet: { gc: 10000, sc: 100 },
    ui: createImportUi(),
    questline: {
      questStates: {},
      headerState: 'active',
      rewardsState: 'active',
      buttonState: 'default',
      isAnimating: false,
    },
    animationParameters: {},
    ...overrides,
  }
}

function createImportUi(overrides: Record<string, unknown> = {}) {
  return {
    dialogs: createImportDialogs(),
    sidebar: { isOpen: false },
    animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
    ...overrides,
  }
}

function createImportDialogs(overrides: Record<string, unknown> = {}) {
  return {
    chainOffer: false,
    questline: false,
    simpleQuest: false,
    figmaQuest: false,
    loyalty: false,
    ...overrides,
  }
}
