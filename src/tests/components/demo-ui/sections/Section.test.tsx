import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Section } from '@/demo-ui/components/sections/Section'

function renderSection() {
  return render(
    <LazyMotion features={domAnimation}>
      <Section title='Demo Section' defaultOpen data-testid='demo-section'>
        <p>Panel content</p>
      </Section>
    </LazyMotion>,
  )
}

describe('Section', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('links the accordion header to its controlled panel', () => {
    renderSection()

    const header = screen.getByTestId('demo-section-header')
    const panel = screen.getByRole('region', { name: /demo section/i })
    const contentId = header.getAttribute('aria-controls')

    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(header).toHaveAttribute('data-state', 'open')
    expect(panel).toHaveAttribute('id', contentId)
    expect(panel).toHaveTextContent('Panel content')
  })

  it('updates expanded state when collapsed', () => {
    renderSection()

    const header = screen.getByTestId('demo-section-header')
    fireEvent.click(header)

    expect(header).toHaveAttribute('aria-expanded', 'false')
    expect(header).toHaveAttribute('data-state', 'closed')
  })

  it('supports header actions, reset, body class, and open-change callbacks', () => {
    const handleReset = vi.fn()
    const handleOpenChange = vi.fn()

    render(
      <LazyMotion features={domAnimation}>
        <Section
          title='Advanced Section'
          bodyClassName='custom-body'
          defaultOpen
          headerAction={<span data-testid='section-action'>Action</span>}
          onOpenChange={handleOpenChange}
          onReset={handleReset}
          data-testid='advanced-section'
        >
          <p>Advanced content</p>
        </Section>
      </LazyMotion>,
    )

    expect(screen.getByTestId('section-action')).toBeInTheDocument()
    expect(screen.getByTestId('advanced-section-body')).toHaveClass('custom-body')

    fireEvent.click(screen.getByTestId('advanced-section-reset'))
    expect(handleReset).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('advanced-section-toggle'))
    expect(handleOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('cancels pending scroll when a section is collapsed before the open scroll fires', () => {
    vi.useFakeTimers()
    const scrollIntoView = vi.fn()
    const originalScrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })

    try {
      render(
        <LazyMotion features={domAnimation}>
          <Section title='Quick Section' defaultOpen={false} data-testid='quick-section'>
            <p>Quick content</p>
          </Section>
        </LazyMotion>,
      )

      fireEvent.click(screen.getByTestId('quick-section-header'))
      fireEvent.click(screen.getByTestId('quick-section-header'))
      vi.advanceTimersByTime(100)

      expect(scrollIntoView).not.toHaveBeenCalled()
    } finally {
      if (originalScrollIntoViewDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoViewDescriptor)
      } else {
        delete HTMLElement.prototype.scrollIntoView
      }
    }
  })

  it('can open for default-open empty states despite stored collapsed state', () => {
    localStorage.setItem('section-state-quick-section', 'false')

    render(
      <LazyMotion features={domAnimation}>
        <Section title='Quick Section' defaultOpen openWhenDefaultOpen data-testid='quick-section'>
          <p>Quick content</p>
        </Section>
      </LazyMotion>,
    )

    const header = screen.getByTestId('quick-section-header')
    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Quick content')).toBeInTheDocument()

    fireEvent.click(header)

    expect(header).toHaveAttribute('aria-expanded', 'false')
  })
})
