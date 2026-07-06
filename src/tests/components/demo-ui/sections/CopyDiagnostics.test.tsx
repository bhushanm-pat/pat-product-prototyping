import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DiagnosticsSection } from '@/demo-ui/components/sections/diagnostics/DiagnosticsSection'
import { CopyableJsonBlock } from '@/demo-ui/components/ui/feedback/diagnostics/CopyableJsonBlock'
import { CopyInput } from '@/demo-ui/components/ui/forms/CopyInput'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useBrandStore } from '@/app/brands'
import { useLayoutStore } from '@/stores/layoutStore'

let writeTextMock: ReturnType<typeof vi.fn>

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

describe('copy diagnostics primitives', () => {
  beforeEach(() => {
    localStorage.clear()
    installClipboard()
    useScenarioStore.getState().clearAll()
    window.history.pushState({}, '', '/lobby?m=fe&lp=view')
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/lobby',
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      selectedFixedWidth: 414,
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      viewportMode: 'fixedWidth',
    })
  })

  it('copies read-only input values and reports local status', async () => {
    render(<CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />)

    fireEvent.click(screen.getByTestId('copy-url-copy'))

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('https://example.test/demo')
      expect(screen.getByRole('status')).toHaveTextContent('Copied')
    })
  })

  it('reports clipboard unavailable when writeText is missing', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {},
    })

    render(<CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />)

    fireEvent.click(screen.getByTestId('copy-url-copy'))

    await waitFor(() => {
      expect(writeTextMock).not.toHaveBeenCalled()
      expect(screen.getByRole('status')).toHaveTextContent('Copy unavailable')
    })
  })

  it('reports copy failure when clipboard write never settles', async () => {
    vi.useFakeTimers()

    try {
      writeTextMock.mockReturnValue(new Promise<void>(() => {}))

      render(<CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />)

      fireEvent.click(screen.getByTestId('copy-url-copy'))

      await act(async () => {
        vi.advanceTimersByTime(2000)
        await Promise.resolve()
      })

      expect(screen.getByRole('status')).toHaveTextContent('Copy failed')
    } finally {
      vi.useRealTimers()
    }
  })

  it('clears copied status when the value changes', async () => {
    const { rerender } = render(
      <CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />,
    )

    fireEvent.click(screen.getByTestId('copy-url-copy'))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Copied')
    })

    rerender(<CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/lobby' />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('ignores stale copy input results after the value changes', async () => {
    let resolveCopy: (() => void) | undefined
    const pendingCopy = new Promise<void>((resolve) => {
      resolveCopy = resolve
    })
    writeTextMock.mockReturnValue(pendingCopy)

    const { rerender } = render(
      <CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />,
    )

    fireEvent.click(screen.getByTestId('copy-url-copy'))
    rerender(<CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/lobby' />)

    await act(async () => {
      resolveCopy?.()
      await pendingCopy
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('ignores stale copy input results after copying becomes disabled', async () => {
    let resolveCopy: (() => void) | undefined
    const pendingCopy = new Promise<void>((resolve) => {
      resolveCopy = resolve
    })
    writeTextMock.mockReturnValue(pendingCopy)

    const { rerender } = render(
      <CopyInput data-testid='copy-url' label='Current URL' value='https://example.test/demo' />,
    )

    fireEvent.click(screen.getByTestId('copy-url-copy'))
    rerender(<CopyInput data-testid='copy-url' disabled label='Current URL' value='https://example.test/demo' />)

    await act(async () => {
      resolveCopy?.()
      await pendingCopy
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('formats and copies JSON diagnostics blocks', async () => {
    render(<CopyableJsonBlock data-testid='state-json' label='Runtime State' value={{ brandId: 'playfame' }} />)

    expect(screen.getByTestId('state-json-json')).toHaveTextContent('"brandId": "playfame"')

    fireEvent.click(screen.getByTestId('state-json-copy'))

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('{\n  "brandId": "playfame"\n}')
      expect(screen.getByRole('status')).toHaveTextContent('Copied')
    })
  })

  it('keeps JSON diagnostics copyable when the value is not JSON serializable', async () => {
    const circularValue: { self?: unknown } = {}
    circularValue.self = circularValue

    render(<CopyableJsonBlock data-testid='state-json' label='Runtime State' value={circularValue} />)

    expect(screen.getByTestId('state-json-json')).toHaveTextContent('[Unserializable value]')

    fireEvent.click(screen.getByTestId('state-json-copy'))

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('[Unserializable value]')
    })
  })

  it('keeps JSON diagnostics copyable when JSON.stringify returns undefined', async () => {
    render(<CopyableJsonBlock data-testid='state-json' label='Runtime State' value={undefined} />)

    expect(screen.getByTestId('state-json-json')).toHaveTextContent('undefined')

    fireEvent.click(screen.getByTestId('state-json-copy'))

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('undefined')
    })
  })

  it('clears copied JSON status when the formatted value changes', async () => {
    const { rerender } = render(
      <CopyableJsonBlock data-testid='state-json' label='Runtime State' value={{ brandId: 'playfame' }} />,
    )

    fireEvent.click(screen.getByTestId('state-json-copy'))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Copied')
    })

    rerender(<CopyableJsonBlock data-testid='state-json' label='Runtime State' value={{ brandId: 'jackpota' }} />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('ignores stale JSON copy results after the formatted value changes', async () => {
    let resolveCopy: (() => void) | undefined
    const pendingCopy = new Promise<void>((resolve) => {
      resolveCopy = resolve
    })
    writeTextMock.mockReturnValue(pendingCopy)

    const { rerender } = render(
      <CopyableJsonBlock data-testid='state-json' label='Runtime State' value={{ brandId: 'playfame' }} />,
    )

    fireEvent.click(screen.getByTestId('state-json-copy'))
    rerender(<CopyableJsonBlock data-testid='state-json' label='Runtime State' value={{ brandId: 'jackpota' }} />)

    await act(async () => {
      resolveCopy?.()
      await pendingCopy
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('exposes current URL and shared state snapshot from the collapsed diagnostics section', () => {
    render(<DiagnosticsSection />)

    expect(screen.getByText('Share State')).toBeInTheDocument()
    expect(screen.getByTestId('diagnostics-section-header')).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(screen.getByTestId('diagnostics-section-toggle'))

    expect(screen.getByTestId('diagnostics-summary-input')).toHaveValue(
      'Playfame · App left View + right Chain Offer · /lobby · 414px · 0 setups · simulators idle',
    )
    expect(screen.getByLabelText('Copy experiment summary')).toBeInTheDocument()
    expect(screen.getByTestId('diagnostics-url-input')).toHaveValue(
      'http://localhost:3000/?m=fe&lp=view&b=playfame&rp=chainoffer&t=l&r=%2Flobby&w=414&vm=mobile',
    )
    expect(window.location.href).toBe('http://localhost:3000/lobby?m=fe&lp=view')
    expect(screen.getByLabelText('Copy share URL')).toBeInTheDocument()
    expect(screen.getByLabelText('Copy runtime state JSON')).toBeInTheDocument()
    expect(screen.getByTestId('diagnostics-state-json')).toHaveTextContent('"brandId": "playfame"')
    expect(screen.getByTestId('diagnostics-state-json')).toHaveTextContent('"rightPanelTab": "chainoffer"')
  })

  it('names the active setup in the experiment summary', () => {
    act(() => {
      useScenarioStore.getState().saveScenario('Reward popup variant', 'Variant forked from reward popup baseline.')
    })

    render(<DiagnosticsSection />)

    fireEvent.click(screen.getByTestId('diagnostics-section-toggle'))

    expect(screen.getByTestId('diagnostics-summary-input')).toHaveValue(
      'Playfame · App left View + right Chain Offer · /lobby · 414px · 1 setup, active Reward popup variant, Variant forked from reward popup baseline. · simulators idle',
    )
  })
})

function installClipboard() {
  writeTextMock = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: writeTextMock,
    },
  })
}
