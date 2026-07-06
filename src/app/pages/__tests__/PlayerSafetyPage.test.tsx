/**
 * PlayerSafetyPage tests.
 *
 * Verifies logged-in SC-mode player safety mock content.
 */

import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockBrand = vi.hoisted((): { current: { label: string; supportUrl: string } } => ({
  current: {
    label: 'MegaBonanza',
    supportUrl: 'https://www.megabonanza.com/support',
  },
}))

vi.mock('@/app/brands', () => ({
  useBrand: () => mockBrand.current,
  useBrandSlot: () => {
    return function MockPageShell({ children, title }: { children: ReactNode; title?: string }) {
      return (
        <section data-testid='brand-page-shell'>
          <h1>{title}</h1>
          {children}
        </section>
      )
    }
  },
}))

describe('PlayerSafetyPage', () => {
  beforeEach(() => {
    mockBrand.current = {
      label: 'MegaBonanza',
      supportUrl: 'https://www.megabonanza.com/support',
    }
  })

  it('renders responsible gaming and support content', async () => {
    const { PlayerSafetyPage } = await import('../PlayerSafetyPage')

    render(<PlayerSafetyPage />)

    expect(screen.getByText('Responsible Gaming')).toBeInTheDocument()
    expect(screen.getByText('$250.00')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Spend Limits' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Time Out' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Self Exclusion' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Visit Help Centre/ })).toHaveAttribute(
      'href',
      'https://www.megabonanza.com/support',
    )
  })

  it('uses active brand safety copy and support destination', async () => {
    mockBrand.current = {
      label: 'Ace',
      supportUrl: 'https://support.ace.com/hc/en-us/requests/new',
    }

    const { PlayerSafetyPage } = await import('../PlayerSafetyPage')

    render(<PlayerSafetyPage />)

    expect(screen.getByText(/Ace is designed for social casino entertainment/)).toBeInTheDocument()
    expect(screen.queryByText(/Mega Bonanza is designed/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Visit Help Centre/ })).toHaveAttribute(
      'href',
      'https://support.ace.com/hc/en-us/requests/new',
    )
  })
})
