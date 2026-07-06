import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Tabs, type Tab } from '@/demo-ui/components/ui/feedback/Tabs'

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

const tabs: Tab[] = [
  { id: 'first', label: 'First', content: <p>First panel</p> },
  { id: 'second', label: 'Second', content: <p>Second panel</p> },
]

describe('Tabs', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
  })

  it('names the tablist and links active tab to its panel', () => {
    render(<Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={vi.fn()} tabs={tabs} value='first' />)

    const tablist = screen.getByRole('tablist', { name: 'Demo tabs' })
    const firstTab = screen.getByRole('tab', { name: 'First' })
    const firstPanel = screen.getByRole('tabpanel', { name: 'First' })
    const secondTab = screen.getByRole('tab', { name: 'Second' })
    const secondPanel = screen.getByTestId('demo-tabs-panel-second')

    expect(tablist).toBeInTheDocument()
    expect(firstTab).toHaveAttribute('aria-controls', firstPanel.id)
    expect(firstPanel).toHaveAttribute('aria-labelledby', firstTab.id)
    expect(secondTab).toHaveAttribute('aria-controls', secondPanel.id)
    expect(secondPanel).toHaveAttribute('hidden')
    expect(firstTab).toHaveAttribute('aria-selected', 'true')
  })

  it('moves focus and selection with arrow keys', () => {
    render(<TabsHarness />)

    const firstTab = screen.getByRole('tab', { name: 'First' })
    const secondTab = screen.getByRole('tab', { name: 'Second' })

    fireEvent.keyDown(firstTab, { key: 'ArrowRight' })

    expect(secondTab).toHaveFocus()
    expect(secondTab).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toHaveTextContent('Second panel')
  })

  it('falls back to the first tab when controlled value is no longer available', () => {
    const onChange = vi.fn()

    render(<Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={onChange} tabs={tabs} value='missing' />)

    const firstTab = screen.getByRole('tab', { name: 'First' })

    expect(firstTab).toHaveAttribute('aria-selected', 'true')
    expect(firstTab).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveTextContent('First panel')
    expect(onChange).toHaveBeenCalledWith('first')
  })

  it('refreshes scroll indicators when tabs change without a resize event', async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={onChange} tabs={[tabs[0]!]} value='first' />,
    )
    const scrollContainer = screen.getByTestId('demo-tabs-scroll-container')
    let scrollWidth = 100
    let clientWidth = 100
    let scrollLeft = 0
    Object.defineProperties(scrollContainer, {
      clientWidth: { configurable: true, get: () => clientWidth },
      scrollLeft: { configurable: true, get: () => scrollLeft },
      scrollWidth: { configurable: true, get: () => scrollWidth },
    })

    expect(screen.queryByTestId('tabs-scroll-right')).not.toBeInTheDocument()

    scrollWidth = 260
    clientWidth = 100
    scrollLeft = 0
    rerender(<Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={onChange} tabs={tabs} value='first' />)

    await waitFor(() => {
      expect(screen.getByTestId('tabs-scroll-right')).toBeInTheDocument()
    })
  })

  it('scrolls the selected controlled tab into view', async () => {
    const onChange = vi.fn()
    const wideTabs: Tab[] = [...tabs, { id: 'third', label: 'Third', content: <p>Third panel</p> }]
    const { rerender } = render(
      <Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={onChange} tabs={wideTabs} value='first' />,
    )
    const scrollContainer = screen.getByTestId('demo-tabs-scroll-container')
    let scrollLeft = 0
    const scrollTo = vi.fn((options: ScrollToOptions) => {
      if (typeof options.left === 'number') scrollLeft = options.left
    })
    Object.defineProperties(scrollContainer, {
      clientWidth: { configurable: true, get: () => 100 },
      scrollLeft: {
        configurable: true,
        get: () => scrollLeft,
        set: (nextValue: number) => {
          scrollLeft = nextValue
        },
      },
      scrollTo: { configurable: true, value: scrollTo },
      scrollWidth: { configurable: true, get: () => 300 },
    })
    setTabMetrics(screen.getByRole('tab', { name: 'First' }), { left: 0, width: 60 })
    setTabMetrics(screen.getByRole('tab', { name: 'Second' }), { left: 70, width: 70 })
    setTabMetrics(screen.getByRole('tab', { name: 'Third' }), { left: 180, width: 70 })

    rerender(<Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={onChange} tabs={wideTabs} value='third' />)

    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith({ behavior: 'smooth', left: 166 })
    })
  })
})

function TabsHarness() {
  const [activeTab, setActiveTab] = useState('first')
  return <Tabs ariaLabel='Demo tabs' data-testid='demo-tabs' onChange={setActiveTab} tabs={tabs} value={activeTab} />
}

class MockResizeObserver {
  public disconnect() {}
  public observe() {}
  public unobserve() {}
}

function setTabMetrics(tab: HTMLElement, metrics: { left: number; width: number }) {
  Object.defineProperties(tab, {
    offsetLeft: { configurable: true, get: () => metrics.left },
    offsetWidth: { configurable: true, get: () => metrics.width },
  })
}
