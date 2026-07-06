/**
 * ProfilePage tests.
 *
 * Verifies profile rendering goes through brand slot resolution.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/brands', () => ({
  useBrandSlot: () => {
    return function MockProfilePage() {
      return <div data-testid='brand-profile-page'>Brand Profile</div>
    }
  },
}))

describe('ProfilePage', () => {
  it('renders resolved brand profile slot', async () => {
    const { ProfilePage } = await import('../ProfilePage')
    render(<ProfilePage />)

    expect(screen.getByTestId('brand-profile-page')).toHaveTextContent('Brand Profile')
  })
})
