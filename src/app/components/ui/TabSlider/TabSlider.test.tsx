import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { useState } from 'react'
import { TabSlider, type TabSliderItem } from './TabSlider'

const MotionWrapper = ({ children }: { children: React.ReactNode }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
)

function TestHarness({
  tabs,
  initial = 'overview',
  onChange,
}: {
  tabs: ReadonlyArray<TabSliderItem<'overview' | 'prizes' | 'games'>>
  initial?: 'overview' | 'prizes' | 'games'
  onChange?: (tab: 'overview' | 'prizes' | 'games') => void
}) {
  const [active, setActive] = useState<'overview' | 'prizes' | 'games'>(initial)
  return (
    <MotionWrapper>
      <TabSlider
        tabs={tabs}
        activeTab={active}
        onTabChange={(tab) => {
          setActive(tab)
          onChange?.(tab)
        }}
        getPanelId={(tab) => `panel-${tab}`}
      />
      <div id={`panel-${active}`} role='tabpanel'>
        Panel
      </div>
    </MotionWrapper>
  )
}

describe('TabSlider', () => {
  const tabs: ReadonlyArray<TabSliderItem<'overview' | 'prizes' | 'games'>> = [
    { id: 'overview', label: 'Overview' },
    { id: 'prizes', label: 'Prizes' },
    { id: 'games', label: 'Games' },
  ]

  it('renders tablist and tabs with correct roles', () => {
    render(
      <MotionWrapper>
        <TabSlider tabs={tabs} activeTab='overview' onTabChange={vi.fn()} />
      </MotionWrapper>,
    )

    expect(screen.getByRole('tablist')).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('marks active tab selected and focusable (roving tabIndex)', () => {
    render(
      <MotionWrapper>
        <TabSlider tabs={tabs} activeTab='prizes' onTabChange={vi.fn()} />
      </MotionWrapper>,
    )

    const overview = screen.getByRole('tab', { name: 'Overview' })
    const prizes = screen.getByRole('tab', { name: 'Prizes' })
    const games = screen.getByRole('tab', { name: 'Games' })

    expect(prizes).toHaveAttribute('aria-selected', 'true')
    expect(prizes).toHaveAttribute('tabindex', '0')
    expect(overview).toHaveAttribute('tabindex', '-1')
    expect(games).toHaveAttribute('tabindex', '-1')
  })

  it('calls onTabChange on click', () => {
    const onChange = vi.fn()
    render(
      <MotionWrapper>
        <TabSlider tabs={tabs} activeTab='overview' onTabChange={onChange} />
      </MotionWrapper>,
    )

    fireEvent.click(screen.getByRole('tab', { name: 'Prizes' }))
    expect(onChange).toHaveBeenCalledWith('prizes')
  })

  it('supports ArrowRight/ArrowLeft keyboard navigation with wrap', () => {
    const onChange = vi.fn()
    render(<TestHarness tabs={tabs} onChange={onChange} initial='overview' />)

    const overview = screen.getByRole('tab', { name: 'Overview' })
    overview.focus()
    fireEvent.keyDown(overview, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('prizes')

    const prizes = screen.getByRole('tab', { name: 'Prizes' })
    prizes.focus()
    fireEvent.keyDown(prizes, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenCalledWith('overview')

    const first = screen.getByRole('tab', { name: 'Overview' })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenCalledWith('games')
  })

  it('supports Home and End keyboard keys', () => {
    const onChange = vi.fn()
    render(<TestHarness tabs={tabs} onChange={onChange} initial='prizes' />)

    const prizes = screen.getByRole('tab', { name: 'Prizes' })
    prizes.focus()

    fireEvent.keyDown(prizes, { key: 'Home' })
    expect(onChange).toHaveBeenCalledWith('overview')

    fireEvent.keyDown(prizes, { key: 'End' })
    expect(onChange).toHaveBeenCalledWith('games')
  })

  it('skips disabled tabs for click and keyboard navigation', () => {
    const tabsWithDisabled: ReadonlyArray<TabSliderItem<'overview' | 'prizes' | 'games'>> = [
      { id: 'overview', label: 'Overview' },
      { id: 'prizes', label: 'Prizes', disabled: true },
      { id: 'games', label: 'Games' },
    ]
    const onChange = vi.fn()

    render(<TestHarness tabs={tabsWithDisabled} onChange={onChange} initial='overview' />)

    fireEvent.click(screen.getByRole('tab', { name: 'Prizes' }))
    expect(onChange).not.toHaveBeenCalledWith('prizes')

    const overview = screen.getByRole('tab', { name: 'Overview' })
    overview.focus()
    fireEvent.keyDown(overview, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('games')
  })

  it('sets aria-controls using getPanelId', () => {
    render(
      <MotionWrapper>
        <TabSlider tabs={tabs} activeTab='overview' onTabChange={vi.fn()} getPanelId={(tab) => `panel-${tab}`} />
      </MotionWrapper>,
    )

    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-controls', 'panel-overview')
    expect(screen.getByRole('tab', { name: 'Prizes' })).toHaveAttribute('aria-controls', 'panel-prizes')
  })
})
