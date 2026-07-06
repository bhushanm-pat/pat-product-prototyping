import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { QuestlineTimer } from './QuestlineTimer'

describe('QuestlineTimer', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('ticks down each second', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(<QuestlineTimer endTime={start + 2000} />)
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Ends in 00:00:02')

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Ends in 00:00:01')
  })

  it('fires countdown end once when timer expires', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    const onCountdownEnd = vi.fn()
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(<QuestlineTimer endTime={start + 1000} onCountdownEnd={onCountdownEnd} />)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Ends in 00:00:00')
    expect(onCountdownEnd).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onCountdownEnd).toHaveBeenCalledTimes(1)
  })

  it('freezes completed questlines without firing countdown end', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    const onCountdownEnd = vi.fn()
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(<QuestlineTimer endTime={start + 1000} allQuestsCompleted={true} onCountdownEnd={onCountdownEnd} />)

    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Ends in 00:00:00')

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onCountdownEnd).not.toHaveBeenCalled()
  })

  it('uses claim timer label when questline is in claim phase', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(<QuestlineTimer endTime={start + 2000} timerLabel='Claim by' />)

    const timer = screen.getByRole('timer')
    expect(timer).toHaveAttribute('aria-label', 'Claim by 00:00:02')
    expect(timer).toHaveClass('questline-timer--claim')
  })

  it('uses expired label and freezes expired timers', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    const onCountdownEnd = vi.fn()
    vi.useFakeTimers()
    vi.setSystemTime(start)

    render(<QuestlineTimer endTime={start + 1000} timerLabel='Expired' onCountdownEnd={onCountdownEnd} />)

    const timer = screen.getByRole('timer')
    expect(timer).toHaveAttribute('aria-label', 'Expired 00:00:00')
    expect(timer).toHaveClass('questline-timer--expired')

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onCountdownEnd).not.toHaveBeenCalled()
  })
})
