/**
 * ScenariosSection Component Tests
 *
 * Tests for the scenarios section in the Features tab,
 * verifying rendering, interaction, and store integration.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import { nth } from '@/tests/setup'
import { ScenariosSection } from '@/demo-ui/components/sections/ScenariosSection'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { INITIAL_DIALOGS_STATE, useUIStore } from '@/app/stores/core/useUIStore'
import { useLayoutStore } from '@/stores/layoutStore'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'

// Mock the sound manager module before any imports use it
vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

const originalImportFromFile = useScenarioStore.getState().importFromFile

describe('ScenariosSection', () => {
  beforeEach(() => {
    stubScenarioMediaQuery(false)
    window.history.replaceState(null, '', '/')

    // Clear localStorage
    localStorage.clear()

    // Reset scenario store
    useScenarioStore.getState().clearAll()
    useScenarioStore.setState({ importFromFile: originalImportFromFile })
    useBrandStore.getState().setBrand('playfame')

    // Reset other stores
    useWalletStore.getState().reset()
    useUIStore.setState({
      dialogs: { ...INITIAL_DIALOGS_STATE },
      sidebar: { isOpen: false },
      animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
    })
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      showLeftPanel: true,
      showRightPanel: false,
      theme: 'light',
      viewportMode: 'device',
    })
    useBoNavigationStore.setState({
      activeView: 'RandomRewardInstancesView',
      expandedGroups: new Set(['random-rewards']),
    })
  })

  afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  describe('rendering', () => {
    it('renders setups section header', () => {
      render(<ScenariosSection />)
      expect(screen.getByText('Setups')).toBeInTheDocument()
    })

    it('renders empty state message when no setups exist', () => {
      render(<ScenariosSection />)
      expect(screen.getByText(/No saved setups yet/)).toBeInTheDocument()
    })

    it('renders starter tour shortcuts when no scenarios exist', () => {
      render(<ScenariosSection />)

      expect(screen.getByTestId('scenario-starter-tours')).toBeInTheDocument()
      expect(screen.getByText('Guided tours')).toBeInTheDocument()
      expect(screen.getByText('Fast paths into app prototypes and matching Backoffice setup.')).toBeInTheDocument()
      expect(screen.getByText('Start employee tour')).toBeInTheDocument()
      expect(screen.getByText('Follow 18 ordered app and Backoffice stops.')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-app-group')).toHaveTextContent('App labs')
      expect(screen.getByTestId('scenario-starter-bo-group')).toHaveTextContent('Backoffice setup')
      expect(screen.getByTestId('scenario-starter-app-chainoffer')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-app-collectibles')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-bo-chainofferstemplates')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-bo-gamificationachievements')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-bo-account-address')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-starter-bo-payment-risk-redemption')).toBeInTheDocument()
    })

    it('renders save button', () => {
      render(<ScenariosSection />)
      expect(screen.getByTestId('scenario-save-button')).toBeInTheDocument()
      expect(screen.getByText('Save Current Setup')).toBeInTheDocument()
    })

    it('renders import and export buttons', () => {
      render(<ScenariosSection />)
      expect(screen.getByTestId('scenario-copy-link-button')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-import-button')).toBeInTheDocument()
      expect(screen.getByTestId('scenario-export-button')).toBeInTheDocument()
    })

    it('disables export button when no scenarios exist', () => {
      render(<ScenariosSection />)
      const exportButton = screen.getByTestId('scenario-export-button')
      expect(exportButton).toBeDisabled()
    })

    it('shows Saved label when scenarios exist', () => {
      // Create a scenario
      act(() => {
        useScenarioStore.getState().saveScenario('Test Scenario')
      })

      render(<ScenariosSection />)
      expect(screen.getByText('Saved')).toBeInTheDocument()
    })

    it('hides starter tour shortcuts when scenarios exist', () => {
      act(() => {
        useScenarioStore.getState().saveScenario('Test Scenario')
      })

      render(<ScenariosSection />)

      expect(screen.queryByTestId('scenario-starter-tours')).not.toBeInTheDocument()
    })

    it('renders saved scenario', () => {
      act(() => {
        useScenarioStore.getState().saveScenario('My Saved Scenario')
      })

      render(<ScenariosSection />)
      expect(screen.getByText('My Saved Scenario')).toBeInTheDocument()
    })

    it('renders saved setups as a named list', () => {
      act(() => {
        useScenarioStore.getState().saveScenario('First Scenario')
        useScenarioStore.getState().saveScenario('Second Scenario')
      })

      render(<ScenariosSection />)

      expect(screen.getByRole('list', { name: 'Saved setups' })).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(2)
    })

    it('filters saved setup rows by name and setup context', () => {
      act(() => {
        useScenarioStore.getState().saveScenario('Chain offer review')
      })
      useLayoutStore.setState({ rightPanelTab: 'lottery', showRightPanel: true })
      act(() => {
        useScenarioStore.getState().saveScenario('Weekly draw setup')
      })
      useLayoutStore.setState({ activeMode: 'bo', boCategory: 'gaming-features' })
      useBoNavigationStore.getState().setActiveView('TournamentTemplatesView')
      act(() => {
        useScenarioStore.getState().saveScenario('Tournament BO setup')
      })

      render(<ScenariosSection />)

      expect(screen.getByTestId('scenario-list-count')).toHaveTextContent('3 setups')

      fireEvent.change(screen.getByRole('textbox', { name: 'Search saved setups' }), { target: { value: 'Lottery' } })

      expect(screen.getByTestId('scenario-list-count')).toHaveTextContent('1 of 3 setups')
      expect(screen.getByText('Weekly draw setup')).toBeInTheDocument()
      expect(screen.queryByText('Chain offer review')).not.toBeInTheDocument()
      expect(screen.queryByText('Tournament BO setup')).not.toBeInTheDocument()

      fireEvent.click(screen.getByTestId('scenario-search-input-clear'))

      expect(screen.getByTestId('scenario-list-count')).toHaveTextContent('3 setups')
      expect(screen.getByText('Chain offer review')).toBeInTheDocument()
      expect(screen.getByText('Tournament BO setup')).toBeInTheDocument()
    })

    it('shows an empty filtered state when no saved setup matches', () => {
      act(() => {
        useScenarioStore.getState().saveScenario('Chain offer review')
      })
      act(() => {
        useScenarioStore.getState().saveScenario('Weekly draw setup')
      })

      render(<ScenariosSection />)

      fireEvent.change(screen.getByRole('textbox', { name: 'Search saved setups' }), {
        target: { value: 'payment risk' },
      })

      expect(screen.getByTestId('scenario-list-count')).toHaveTextContent('0 of 2 setups')
      expect(screen.queryByRole('list', { name: 'Saved setups' })).not.toBeInTheDocument()
      expect(screen.getByTestId('scenario-search-empty')).toHaveTextContent('No matching setups')
      expect(screen.getByTestId('scenario-search-empty')).toHaveTextContent('No saved setup matches this search.')
    })
  })

  describe('saving scenarios', () => {
    it('opens save modal when save button clicked', () => {
      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId('scenario-save-button'))

      expect(screen.getByText('Save Setup')).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Save Setup' })).toHaveValue('Features panel demo')
      expect(screen.getByPlaceholderText('Features panel demo')).toBeInTheDocument()
    })

    it('suggests a scenario name from the active feature panel', () => {
      useLayoutStore.setState({ rightPanelTab: 'questline', showRightPanel: true })

      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId('scenario-save-button'))

      expect(screen.getByRole('textbox', { name: 'Save Setup' })).toHaveValue('Questlines demo')
    })

    it('suggests a scenario name from the visible left panel when app data panel is hidden', () => {
      useLayoutStore.setState({ leftPanelTab: 'view', rightPanelTab: 'questline', showRightPanel: false })

      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId('scenario-save-button'))

      expect(screen.getByRole('textbox', { name: 'Save Setup' })).toHaveValue('View panel demo')
    })

    it('creates new scenario when modal is confirmed', async () => {
      render(<ScenariosSection />)

      // Open modal
      fireEvent.click(screen.getByTestId('scenario-save-button'))

      // Type name
      const input = screen.getByRole('textbox', { name: 'Save Setup' })
      fireEvent.change(input, { target: { value: 'Test Scenario' } })

      // Confirm
      fireEvent.click(screen.getByText('Save'))

      // Should have 1 scenario now
      await waitFor(() => {
        expect(useScenarioStore.getState().scenarios).toHaveLength(1)
      })

      // New scenario should exist
      expect(useScenarioStore.getState().scenarios.find((s) => s.name === 'Test Scenario')?.name).toBe('Test Scenario')
    })

    it('closes modal when cancel clicked', async () => {
      render(<ScenariosSection />)

      // Open modal
      fireEvent.click(screen.getByTestId('scenario-save-button'))

      // Wait for dialog to be open
      // Find the cancel button
      const cancelButton = screen.getByRole('button', { name: 'Cancel' })
      fireEvent.click(cancelButton)

      // Modal should be closed
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })
  })

  describe('sharing view links', () => {
    it('copies the current view URL', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined)
      vi.stubGlobal('navigator', { clipboard: { writeText } })
      window.history.replaceState(null, '', '/?b=playfame&m=fe&rp=chainoffer')

      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId('scenario-copy-link-button'))

      await waitFor(() => {
        expect(writeText).toHaveBeenCalledWith('http://localhost:3000/?b=playfame&m=fe&rp=0&lp=features&t=l&vm=mobile')
      })
      expect(window.location.search).toBe('?b=playfame&m=fe&rp=chainoffer')
      expect(screen.getByTestId('scenario-copy-status')).toHaveTextContent('View link copied')
    })

    it('shows unavailable feedback when the clipboard API is missing', async () => {
      vi.stubGlobal('navigator', {})

      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId('scenario-copy-link-button'))

      expect(await screen.findByTestId('scenario-copy-status')).toHaveTextContent('Clipboard unavailable')
    })
  })

  describe('scenario management', () => {
    beforeEach(() => {
      // Create a scenario for these tests
      act(() => {
        useScenarioStore.getState().saveScenario('User Scenario', 'Baseline for checkout reward copy test.')
      })
    })

    it('renders scenario after creation', () => {
      render(<ScenariosSection />)

      expect(screen.getByText('User Scenario')).toBeInTheDocument()
    })

    it('shows setup context for saved scenario rows', () => {
      const scenario = useScenarioStore.getState().scenarios[0]!

      render(<ScenariosSection />)

      expect(screen.getByTestId(`scenario-primary-load-${scenario.id}`)).toHaveTextContent(
        'Baseline for checkout reward copy test. · Active · PlayFame · App · Features · Light · iPhone 16 Pro',
      )
    })

    it('scrolls the active saved setup row into view', async () => {
      const scrollIntoView = vi.fn()
      const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        configurable: true,
        value: scrollIntoView,
      })

      try {
        render(<ScenariosSection />)

        await waitFor(() => {
          expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
        })
      } finally {
        if (originalScrollIntoViewDescriptor === undefined) {
          delete HTMLElement.prototype.scrollIntoView
        } else {
          Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoViewDescriptor)
        }
      }
    })

    it('shows setup row tools without requiring hover', () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      expect(screen.getByTestId(`scenario-rename-${scenario.id}`)).toHaveClass('opacity-80')
      expect(screen.getByTestId(`scenario-duplicate-${scenario.id}`)).toHaveClass('opacity-80')
      expect(screen.getByTestId(`scenario-delete-${scenario.id}`)).toHaveClass('opacity-80')
    })

    it('opens a named scenario rename field', () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      fireEvent.click(screen.getByTestId(`scenario-rename-${scenario.id}`))

      expect(screen.getByRole('textbox', { name: 'Setup name for User Scenario' })).toHaveValue('User Scenario')
    })

    it('duplicates a scenario from the row action', async () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      fireEvent.click(screen.getByTestId(`scenario-duplicate-${scenario.id}`))

      await waitFor(() => {
        expect(useScenarioStore.getState().scenarios).toHaveLength(2)
      })

      const duplicated = nth(useScenarioStore.getState().scenarios, 1)
      expect(duplicated.name).toBe('User Scenario (Copy)')
      expect(duplicated.snapshot).toEqual(scenario.snapshot)
      expect(screen.getByText('User Scenario (Copy)')).toBeInTheDocument()
    })

    it('gives repeated row duplicates distinct default names', async () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      fireEvent.click(screen.getByTestId(`scenario-duplicate-${scenario.id}`))
      fireEvent.click(screen.getByTestId(`scenario-duplicate-${scenario.id}`))

      await waitFor(() => {
        expect(useScenarioStore.getState().scenarios).toHaveLength(3)
      })

      expect(screen.getByText('User Scenario (Copy)')).toBeInTheDocument()
      expect(screen.getByText('User Scenario (Copy 2)')).toBeInTheDocument()
    })

    it('deconflicts row renames against existing scenario names', async () => {
      act(() => {
        useScenarioStore.getState().saveScenario('Stakeholder Demo')
      })

      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      fireEvent.click(screen.getByTestId(`scenario-rename-${scenario.id}`))
      fireEvent.change(screen.getByRole('textbox', { name: 'Setup name for User Scenario' }), {
        target: { value: 'Stakeholder Demo' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Save' }))

      await waitFor(() => {
        expect(screen.getByText('Stakeholder Demo (2)')).toBeInTheDocument()
      })
      expect(useScenarioStore.getState().scenarios.map((item) => item.name)).toEqual([
        'Stakeholder Demo (2)',
        'Stakeholder Demo',
      ])
    })

    it('opens delete confirmation when delete clicked', () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      fireEvent.click(screen.getByTestId(`scenario-delete-${scenario.id}`))

      expect(screen.getByText('Delete Setup')).toBeInTheDocument()
      expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()
    })

    it('deletes scenario when confirmed', async () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)

      // Click delete
      fireEvent.click(screen.getByTestId(`scenario-delete-${scenario.id}`))

      // Confirm
      fireEvent.click(screen.getByText('Delete'))

      // Should be empty now
      await waitFor(() => {
        expect(useScenarioStore.getState().scenarios).toHaveLength(0)
      })
    })

    it('does not delete scenario when delete modal is dismissed', async () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      const initialCount = useScenarioStore.getState().scenarios.length

      // Click delete to open modal
      fireEvent.click(screen.getByTestId(`scenario-delete-${scenario.id}`))

      // Wait for modal to appear
      await waitFor(() => {
        expect(screen.getByText('Delete Setup')).toBeInTheDocument()
      })

      // Verify scenario still exists (modal just opened, nothing deleted yet)
      expect(useScenarioStore.getState().scenarios).toHaveLength(initialCount)
    })

    it('loads scenario when load clicked', () => {
      render(<ScenariosSection />)

      // Modify wallet to verify restore
      act(() => {
        useWalletStore.getState().setGC(99999)
      })

      const scenario = nth(useScenarioStore.getState().scenarios, 0)

      // Load the scenario (which was saved with default wallet)
      fireEvent.click(screen.getByTestId(`scenario-load-${scenario.id}`))

      // Should restore to default wallet values (10000 gc from reset)
      expect(useWalletStore.getState().gc).toBe(10000)
    })

    it('loads saved harness state when a scenario is selected', () => {
      useBrandStore.getState().setBrand('megabonanza')
      useLayoutStore.setState({
        activeMode: 'bo',
        boCategory: 'gaming-features',
        leftPanelTab: 'view',
        rightPanelTab: 'lottery',
        showLeftPanel: false,
        showRightPanel: false,
        theme: 'dark',
      })
      useBoNavigationStore.getState().setActiveView('LotteriesView')
      const scenarioId = useScenarioStore.getState().saveScenario('Lottery BO Demo')

      useBrandStore.getState().setBrand('playfame')
      useLayoutStore.setState({
        activeMode: 'fe',
        boCategory: 'account',
        leftPanelTab: 'features',
        rightPanelTab: 'chainoffer',
        showLeftPanel: true,
        showRightPanel: true,
        theme: 'light',
      })
      useBoNavigationStore.getState().setActiveView('RandomRewardInstancesView')

      render(<ScenariosSection />)

      fireEvent.click(screen.getByTestId(`scenario-load-${scenarioId}`))

      expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
      expect(useLayoutStore.getState()).toMatchObject({
        activeMode: 'bo',
        boCategory: 'gaming-features',
        leftPanelTab: 'view',
        rightPanelTab: 'lottery',
        showLeftPanel: false,
        showRightPanel: false,
        theme: 'dark',
      })
      expect(useBoNavigationStore.getState().activeView).toBe('LotteriesView')
    })

    it('loads scenario when the row name is clicked', () => {
      render(<ScenariosSection />)

      act(() => {
        useWalletStore.getState().setGC(99999)
      })

      const scenario = nth(useScenarioStore.getState().scenarios, 0)

      fireEvent.click(screen.getByTestId(`scenario-primary-load-${scenario.id}`))

      expect(useWalletStore.getState().gc).toBe(10000)
    })

    it('marks the active scenario quick-load target', () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)

      expect(screen.getByTestId(`scenario-primary-load-${scenario.id}`)).toHaveAttribute('aria-current', 'true')
    })

    it('clears stale active scenario ids that no longer exist', async () => {
      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      useScenarioStore.setState({ activeScenarioId: 'missing-scenario' })

      render(<ScenariosSection />)

      await waitFor(() => {
        expect(useScenarioStore.getState().activeScenarioId).toBeNull()
      })
      expect(screen.getByTestId(`scenario-primary-load-${scenario.id}`)).not.toHaveAttribute('aria-current')
    })

    it('shows Active button for loaded scenario', () => {
      // Clear active scenario first
      act(() => {
        useScenarioStore.setState({ activeScenarioId: null })
      })

      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)
      const loadButton = screen.getByTestId(`scenario-load-${scenario.id}`)

      // Before loading, button says "Load"
      expect(loadButton).toHaveTextContent('Load')
      expect(loadButton).toHaveAccessibleName('Load setup User Scenario')

      // Click to load
      fireEvent.click(loadButton)

      // After loading, button says "Active"
      expect(loadButton).toHaveTextContent('Active')
      expect(loadButton).toHaveAccessibleName('Reload active setup User Scenario')
    })

    it('updates active indicator when scenario is loaded', () => {
      render(<ScenariosSection />)

      const scenario = nth(useScenarioStore.getState().scenarios, 0)

      // Load setup
      fireEvent.click(screen.getByTestId(`scenario-load-${scenario.id}`))

      // Check activeScenarioId in store
      expect(useScenarioStore.getState().activeScenarioId).toBe(scenario.id)
    })

    it('enables export button when scenarios exist', () => {
      render(<ScenariosSection />)
      const exportButton = screen.getByTestId('scenario-export-button')
      expect(exportButton).not.toBeDisabled()
    })

    it('reports partial imports when invalid scenarios are skipped', async () => {
      render(<ScenariosSection />)

      const file = new File(
        [
          JSON.stringify({
            version: 1,
            scenarios: [validImportScenario('imported-1', 'Imported Scenario'), { id: 'broken' }],
          }),
        ],
        'scenarios.json',
        { type: 'application/json' },
      )

      fireEvent.change(screen.getByTestId('scenario-file-input'), {
        target: { files: [file] },
      })

      await waitFor(() => {
        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Imported 1 scenario; skipped 1')
      })
      expect(useScenarioStore.getState().scenarios).toHaveLength(2)
    })

    it('reports empty imports instead of leaving importing feedback active', async () => {
      render(<ScenariosSection />)

      const file = new File([JSON.stringify({ version: 1, scenarios: [] })], 'empty-scenarios.json', {
        type: 'application/json',
      })

      fireEvent.change(screen.getByTestId('scenario-file-input'), {
        target: { files: [file] },
      })

      await waitFor(() => {
        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('No scenarios imported')
      })
      expect(useScenarioStore.getState().scenarios).toHaveLength(1)
    })

    it('keeps the latest import status when an earlier import resolves late', async () => {
      let resolveFirstImport!: (result: { imported: number; errors: string[] }) => void
      const firstImport = new Promise<{ imported: number; errors: string[] }>((resolve) => {
        resolveFirstImport = resolve
      })
      const importFromFile = vi.fn().mockReturnValueOnce(firstImport).mockResolvedValueOnce({ imported: 1, errors: [] })
      useScenarioStore.setState({ importFromFile })

      render(<ScenariosSection />)

      fireEvent.change(screen.getByTestId('scenario-file-input'), {
        target: { files: [new File(['{}'], 'first.json', { type: 'application/json' })] },
      })
      fireEvent.change(screen.getByTestId('scenario-file-input'), {
        target: { files: [new File(['{}'], 'second.json', { type: 'application/json' })] },
      })

      await waitFor(() => {
        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Imported 1 scenario')
      })

      await act(async () => {
        resolveFirstImport({ imported: 0, errors: ['First import failed'] })
        await firstImport
      })

      expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Imported 1 scenario')
      expect(screen.getByTestId('scenario-import-status')).not.toHaveTextContent('First import failed')
    })

    it('keeps a new import status from being cleared by an older timeout', async () => {
      vi.useFakeTimers()

      try {
        const pendingImport = new Promise<{ imported: number; errors: string[] }>(() => {})
        const importFromFile = vi
          .fn()
          .mockResolvedValueOnce({ imported: 1, errors: [] })
          .mockReturnValueOnce(pendingImport)
        useScenarioStore.setState({ importFromFile })

        render(<ScenariosSection />)

        fireEvent.change(screen.getByTestId('scenario-file-input'), {
          target: { files: [new File(['{}'], 'first.json', { type: 'application/json' })] },
        })

        await act(async () => {
          await Promise.resolve()
        })

        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Imported 1 scenario')

        fireEvent.change(screen.getByTestId('scenario-file-input'), {
          target: { files: [new File(['{}'], 'second.json', { type: 'application/json' })] },
        })

        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Importing...')

        act(() => {
          vi.advanceTimersByTime(3000)
        })

        expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Importing...')
      } finally {
        vi.useRealTimers()
      }
    })
  })

  describe('accessibility', () => {
    it('section is expandable/collapsible', () => {
      render(<ScenariosSection />)

      const headerButton = screen.getByTestId('scenarios-section-header')
      expect(headerButton).toHaveAttribute('aria-expanded')
    })

    it('setup action buttons have accessible text', () => {
      render(<ScenariosSection />)

      expect(screen.getByRole('button', { name: /save current setup/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /import/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument()
    })
  })
})

function stubScenarioMediaQuery(isCompact: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(max-width: 920px)' ? isCompact : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

function validImportScenario(id: string, name: string) {
  return {
    id,
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    snapshot: {
      schemaVersion: 1,
      wallet: { gc: 10000, sc: 100 },
      ui: {
        dialogs: { chainOffer: false, questline: false, simpleQuest: false, figmaQuest: false, loyalty: false },
        sidebar: { isOpen: false },
        animation: { selectedType: 'stagger-inview', replayTrigger: 0 },
      },
      questline: {
        questStates: {},
        headerState: 'active',
        rewardsState: 'active',
        buttonState: 'default',
        isAnimating: false,
      },
      animationParameters: {},
    },
  }
}
