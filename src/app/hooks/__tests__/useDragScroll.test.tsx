import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/app/components/ui/Button/Button'
import { useDragScroll } from '../useDragScroll'

function ScrollHarness({
  enableWheelScroll = false,
  onChildClick,
}: {
  enableWheelScroll?: boolean
  onChildClick?: () => void
}) {
  const { ref } = useDragScroll({ enableWheelScroll })

  return (
    <div ref={ref} data-testid='scroll-container' style={{ width: '120px', overflowX: 'auto' }}>
      <Button
        type='button'
        data-testid='scroll-child'
        onClick={onChildClick}
        style={{ width: '600px', height: '24px' }}
      >
        Open
      </Button>
    </div>
  )
}

describe('useDragScroll', () => {
  it('updates scrollLeft when dragging with left mouse button', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.mouseDown(container, { button: 0, clientX: 200 })
    fireEvent.mouseMove(document, { clientX: 150 })
    fireEvent.mouseUp(document)

    expect(container.scrollLeft).toBe(150)
  })

  it('updates scrollLeft when dragging with pointer events', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.pointerDown(container, { button: 0, clientX: 200, isPrimary: true, pointerId: 1, pointerType: 'mouse' })
    fireEvent.pointerMove(document, { clientX: 150, isPrimary: true, pointerId: 1, pointerType: 'mouse' })
    fireEvent.pointerUp(document, { isPrimary: true, pointerId: 1, pointerType: 'mouse' })

    expect(container.scrollLeft).toBe(150)
  })

  it('updates scrollLeft when dragging with touch events', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.touchStart(container, { touches: [{ clientX: 200, identifier: 7 }] })
    fireEvent.touchMove(document, { touches: [{ clientX: 150, identifier: 7 }] })
    fireEvent.touchEnd(document, { touches: [] })

    expect(container.scrollLeft).toBe(150)
  })

  it('maps mouse wheel vertical movement to horizontal scroll when enabled', () => {
    render(<ScrollHarness enableWheelScroll />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 200

    const wheelEvent = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: -80,
    })

    container.dispatchEvent(wheelEvent)

    expect(wheelEvent.defaultPrevented).toBe(true)
    expect(container.scrollLeft).toBe(120)
  })

  it('does not hijack mouse wheel when wheel mapping is disabled', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 200

    const wheelEvent = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: -80,
    })

    container.dispatchEvent(wheelEvent)

    expect(wheelEvent.defaultPrevented).toBe(false)
    expect(container.scrollLeft).toBe(200)
  })

  it('does not initiate drag on right-click (button 2)', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.mouseDown(container, { button: 2, clientX: 200 })
    fireEvent.mouseMove(document, { clientX: 150 })
    fireEvent.mouseUp(document)

    // scrollLeft should remain unchanged
    expect(container.scrollLeft).toBe(100)
  })

  it('does not initiate drag on middle-click (button 1)', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.mouseDown(container, { button: 1, clientX: 200 })
    fireEvent.mouseMove(document, { clientX: 150 })
    fireEvent.mouseUp(document)

    expect(container.scrollLeft).toBe(100)
  })

  it('stops dragging after mouseUp (subsequent mouseMoves have no effect)', () => {
    render(<ScrollHarness />)

    const container = screen.getByTestId('scroll-container')
    container.scrollLeft = 100

    fireEvent.mouseDown(container, { button: 0, clientX: 200 })
    fireEvent.mouseMove(document, { clientX: 150 })
    fireEvent.mouseUp(document)

    expect(container.scrollLeft).toBe(150)

    // Further mouse moves should not change scroll
    fireEvent.mouseMove(document, { clientX: 100 })
    expect(container.scrollLeft).toBe(150)
  })

  it('suppresses the drag-generated click but allows the next real click', () => {
    vi.useFakeTimers()
    const onChildClick = vi.fn()

    try {
      render(<ScrollHarness onChildClick={onChildClick} />)

      const container = screen.getByTestId('scroll-container')
      const child = screen.getByTestId('scroll-child')
      container.scrollLeft = 100

      fireEvent.pointerDown(container, { button: 0, clientX: 200, isPrimary: true, pointerId: 1, pointerType: 'mouse' })
      fireEvent.pointerMove(document, { clientX: 150, isPrimary: true, pointerId: 1, pointerType: 'mouse' })
      fireEvent.pointerUp(document, { isPrimary: true, pointerId: 1, pointerType: 'mouse' })
      fireEvent.click(child)

      expect(onChildClick).not.toHaveBeenCalled()

      act(() => {
        vi.runOnlyPendingTimers()
      })
      fireEvent.click(child)

      expect(onChildClick).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
