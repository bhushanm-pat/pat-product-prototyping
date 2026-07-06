import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'

describe('scenario export cleanup', () => {
  beforeEach(() => {
    localStorage.clear()
    useScenarioStore.getState().clearAll()
  })

  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('cleans up export links and object urls when download click throws', () => {
    useScenarioStore.getState().saveScenario('Export Cleanup Test')

    const anchor = {
      click: vi.fn(() => {
        throw new Error('Download blocked')
      }),
      href: '',
      download: '',
    }
    const mockAppendChild = vi.fn()
    const mockRemoveChild = vi.fn()
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- document.createElement is not actually deprecated; DOM lib overload has stale @deprecated tag
    const originalCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'a') return anchor as unknown as HTMLAnchorElement

      return originalCreateElement(tagName)
    })
    vi.spyOn(document.body, 'appendChild').mockImplementation(mockAppendChild)
    vi.spyOn(document.body, 'removeChild').mockImplementation(mockRemoveChild)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    expect(() => {
      useScenarioStore.getState().exportToFile()
    }).toThrow('Download blocked')
    expect(mockAppendChild).toHaveBeenCalledWith(anchor)
    expect(mockRemoveChild).toHaveBeenCalledWith(anchor)
    expect(revoke).toHaveBeenCalledWith('blob:test')
  })
})
