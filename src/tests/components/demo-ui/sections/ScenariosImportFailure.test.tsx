import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ScenariosSection } from '@/demo-ui/components/sections/ScenariosSection'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

const originalImportFromFile = useScenarioStore.getState().importFromFile

describe('ScenariosSection import failures', () => {
  beforeEach(() => {
    localStorage.clear()
    useScenarioStore.getState().clearAll()
    useScenarioStore.setState({ importFromFile: originalImportFromFile })
  })

  afterEach(() => {
    localStorage.clear()
    useScenarioStore.setState({ importFromFile: originalImportFromFile })
  })

  it('reports rejected imports and allows retrying the same file', async () => {
    const importFromFile = vi
      .fn()
      .mockRejectedValueOnce(new Error('Reader failed'))
      .mockResolvedValueOnce({ errors: [], imported: 0 })
    useScenarioStore.setState({ importFromFile })

    render(<ScenariosSection />)

    const input = screen.getByTestId('scenario-file-input')
    const file = new File(['{}'], 'scenarios.json', { type: 'application/json' })

    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('Reader failed')
    })

    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(importFromFile).toHaveBeenCalledTimes(2)
      expect(screen.getByTestId('scenario-import-status')).toHaveTextContent('No scenarios imported')
    })
  })
})
