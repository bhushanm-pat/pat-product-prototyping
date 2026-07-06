import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PrizeTable } from '@/demo-ui/components/sections/randomreward-simulator/PrizeTable'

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

describe('PrizeTable', () => {
  it('uses displayed fallback weights in the total', () => {
    render(
      <PrizeTable
        onGenerateNew={vi.fn()}
        prizes={[
          { type: 'GC', amount: 100, label: 'Gold' },
          { type: 'SC', amount: 1, label: 'Sweepstakes' },
        ]}
      />,
    )

    expect(screen.getByText('Prize Table (2 segments)')).toBeInTheDocument()
    expect(screen.getAllByText('10%')).toHaveLength(2)
    expect(screen.getByText('Total: 20%')).toBeInTheDocument()
  })

  it('renders duplicate prize segments without key collisions', () => {
    const originalConsoleError = console.error
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((message?: unknown, ...args: unknown[]) => {
      if (typeof message === 'string' && message.includes('Encountered two children with the same key')) {
        throw new Error(message)
      }
      originalConsoleError(message, ...args)
    })

    try {
      render(
        <PrizeTable
          onGenerateNew={vi.fn()}
          prizes={[
            { type: 'GC', amount: 1000, label: 'Same Prize', weight: 10 },
            { type: 'GC', amount: 1000, label: 'Same Prize', weight: 10 },
          ]}
        />,
      )

      expect(screen.getAllByText('Same Prize')).toHaveLength(2)
      expect(screen.getByText('Total: 20%')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
