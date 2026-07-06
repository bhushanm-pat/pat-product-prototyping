/**
 * LobbyPage tests.
 *
 * Verifies lobby rendering goes through brand slot resolution.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/brands', () => ({
  useBrandSlot: () => {
    return function MockLobbyLayout() {
      return <div data-testid='brand-lobby-layout'>Brand Lobby</div>
    }
  },
}))

describe('LobbyPage', () => {
  it('renders resolved brand lobby slot', async () => {
    const { LobbyPage } = await import('../LobbyPage')
    render(<LobbyPage />)

    expect(screen.getByTestId('brand-lobby-layout')).toHaveTextContent('Brand Lobby')
  })
})
