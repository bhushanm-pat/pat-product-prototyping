import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { renderWithProviders } from '@/tests/test-utils'
import { ReferFriendBlock } from './index'

describe('ReferFriendBlock', () => {
  beforeEach(() => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  it.each([
    { brandId: 'ace' as const, referralUrl: 'https://ace.com/ref/ACE97531' },
    { brandId: 'spindoo' as const, referralUrl: 'https://spindoo.us/ref/SPIN13579' },
    { brandId: 'jackpota' as const, referralUrl: 'https://jackpota.com/ref/JP24680' },
  ])('uses a brand referral URL for $brandId', ({ brandId, referralUrl }) => {
    useBrandStore.setState({ activeBrandId: brandId })

    renderWithProviders(<ReferFriendBlock />)

    expect(screen.getByText(referralUrl)).toBeInTheDocument()
    expect(screen.queryByText('https://playfame.com/ref/ABC123')).not.toBeInTheDocument()
  })
})
