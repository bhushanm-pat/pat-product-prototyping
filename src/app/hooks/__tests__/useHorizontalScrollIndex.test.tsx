import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useHorizontalScrollIndex } from '@/app/hooks/useHorizontalScrollIndex'

function HorizontalIndexHarness({ getStep }: { getStep?: (container: HTMLDivElement) => number }) {
  const { ref, activeIndex, handleScroll } = useHorizontalScrollIndex<HTMLDivElement>({ getStep })

  return (
    <>
      <div ref={ref} data-testid='scroll-container' onScroll={handleScroll}>
        <div data-testid='scroll-card' />
      </div>
      <output data-testid='active-index'>{activeIndex}</output>
    </>
  )
}

describe('useHorizontalScrollIndex', () => {
  it('uses the container width as the default scroll step', () => {
    render(<HorizontalIndexHarness />)

    const container = screen.getByTestId('scroll-container')
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 200 })

    container.scrollLeft = 330
    fireEvent.scroll(container)

    expect(screen.getByTestId('active-index')).toHaveTextContent('2')
  })

  it('uses caller-provided step logic for card-width carousels', () => {
    render(<HorizontalIndexHarness getStep={() => 160} />)

    const container = screen.getByTestId('scroll-container')

    container.scrollLeft = 320
    fireEvent.scroll(container)

    expect(screen.getByTestId('active-index')).toHaveTextContent('2')
  })
})
