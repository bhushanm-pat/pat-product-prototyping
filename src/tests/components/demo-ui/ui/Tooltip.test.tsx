import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Tooltip } from '@/demo-ui/components/ui/feedback/Tooltip'

describe('Tooltip', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('describes the real focusable trigger while visible', () => {
    vi.useFakeTimers()

    render(
      <Tooltip content='Shows saved state controls'>
        <button type='button'>Info</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Info' })
    fireEvent.focus(trigger)
    act(() => {
      vi.advanceTimersByTime(300)
    })

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Shows saved state controls')
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)
  })

  it('does not show after repeated trigger events are cancelled', () => {
    vi.useFakeTimers()

    render(
      <Tooltip content='Copy share URL'>
        <button type='button'>Copy</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Copy' })
    fireEvent.mouseEnter(trigger)
    fireEvent.mouseEnter(trigger)
    fireEvent.mouseLeave(trigger)

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('portals into the nearest demo-ui root so scoped tooltip styles apply', async () => {
    render(
      <div data-demo-ui data-testid='demo-root'>
        <Tooltip content='Shows saved state controls' delay={0}>
          <button type='button'>Info</button>
        </Tooltip>
      </div>,
    )

    fireEvent.focus(screen.getByRole('button', { name: 'Info' }))

    expect(screen.getByTestId('demo-root')).toContainElement(await screen.findByRole('tooltip'))
  })

  it('places top tooltips below top-edge triggers instead of overlapping them', async () => {
    vi.stubGlobal('innerWidth', 1280)
    vi.stubGlobal('innerHeight', 720)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute('role') === 'tooltip') return domRect({ x: 0, y: 0, width: 130, height: 28 })
      if (this.textContent === 'Panel') return domRect({ x: 24, y: 14, width: 36, height: 36 })
      return domRect({ x: 0, y: 0, width: 0, height: 0 })
    })

    render(
      <Tooltip content='Show controls panel' delay={0}>
        <button type='button'>Panel</button>
      </Tooltip>,
    )

    fireEvent.focus(screen.getByRole('button', { name: 'Panel' }))

    const tooltip = await screen.findByRole('tooltip')
    await waitFor(() => {
      expect(tooltip).toHaveStyle({ top: '58px' })
    })
  })
})

function domRect({ x, y, width, height }: { x: number; y: number; width: number; height: number }): DOMRect {
  return {
    bottom: y + height,
    height,
    left: x,
    right: x + width,
    top: y,
    width,
    x,
    y,
    toJSON: () => ({}),
  }
}
