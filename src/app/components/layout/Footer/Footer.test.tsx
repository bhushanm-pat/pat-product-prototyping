import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { renderWithProviders } from '@/tests/test-utils'
import { Footer } from './Footer'

describe('Footer brand data', () => {
  beforeEach(() => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  it.each([
    { brandId: 'ace' as const, brandName: 'Ace', aboutLabel: 'About Ace' },
    { brandId: 'spindoo' as const, brandName: 'Spindoo', aboutLabel: 'About Spindoo' },
    { brandId: 'jackpota' as const, brandName: 'Jackpota', aboutLabel: 'About Jackpota' },
  ])('uses $brandName copy instead of PlayFame fallback', ({ brandId, brandName, aboutLabel }) => {
    useBrandStore.setState({ activeBrandId: brandId })

    renderWithProviders(<Footer />)

    expect(screen.getByText(aboutLabel)).toBeInTheDocument()
    expect(screen.getAllByText(new RegExp(`${brandName} \\| All rights reserved\\.`))).toHaveLength(2)
    expect(screen.getByText(new RegExp(`At ${brandName} it is always free`))).toBeInTheDocument()
    expect(screen.queryByText('About PlayFame')).not.toBeInTheDocument()
  })
})
